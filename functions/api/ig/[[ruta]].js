// Puente privado con la API oficial de Instagram (graph.instagram.com) para responder comentarios de @cotapirineo.
// Lo usan las tareas programadas de Claude, que no pueden llegar a Meta directamente.
// Secretos en Cloudflare Pages: IG_TOKEN (token de larga duración de Instagram) e IG_PUENTE_KEY (clave de este puente).
// El token se renueva solo cada ~30 días y la copia renovada se guarda en el almacén AVISOS (clave `ig:token`).
//   GET  /api/ig/estado                    -> cuenta, seguidores y días del token (nunca el token)
//   GET  /api/ig/comentarios?n=10          -> comentarios de las n últimas publicaciones, marcando los que no tienen respuesta de la cuenta
//   POST /api/ig/responder {comentario, texto}  -> responde a un comentario (una sola vez por comentario)
//   POST /api/ig/ocultar   {comentario}         -> oculta un comentario
// Todas piden la cabecera  x-clave: <IG_PUENTE_KEY>.
const API = 'https://graph.instagram.com';
const RENOVAR = 30 * 86400e3;
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

function igual(a, b) {                       // comparación en tiempo constante
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}

async function token(env) {
  const K = env.AVISOS;
  let g = K ? await K.get('ig:token', 'json') : null;
  if (!g || (env.IG_TOKEN && g.semilla !== env.IG_TOKEN.slice(-12))) g = { token: env.IG_TOKEN, renovado: null, semilla: env.IG_TOKEN.slice(-12) };
  const edad = g.renovado ? Date.now() - Date.parse(g.renovado) : Infinity;
  if (K && edad > RENOVAR) {
    const u = new URL(API + '/refresh_access_token'); u.searchParams.set('grant_type', 'ig_refresh_token'); u.searchParams.set('access_token', g.token);
    const r = await fetch(u); const d = await r.json().catch(() => ({}));
    if (d.access_token) { g = { token: d.access_token, renovado: new Date().toISOString(), caduca: d.expires_in ? new Date(Date.now() + d.expires_in * 1000).toISOString() : null, semilla: g.semilla }; await K.put('ig:token', JSON.stringify(g)); }
    else { g = { ...g, renovado: new Date(Date.now() - RENOVAR + 86400e3).toISOString() }; await K.put('ig:token', JSON.stringify(g)); }   // si no se puede renovar aún, se reintenta mañana
  }
  return g;
}

async function ig(env, ruta, params = {}, metodo = 'GET') {
  const g = await token(env);
  const u = new URL(API + ruta);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set('access_token', g.token);
  const r = await fetch(u, { method: metodo });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) { const e = new Error(d.error?.message || ('HTTP ' + r.status)); e.codigo = d.error?.code; throw e; }
  return d;
}

export async function onRequest({ request, env, params }) {
  if (!env.IG_TOKEN || !env.IG_PUENTE_KEY) return json({ error: 'El puente de Instagram no está configurado (faltan IG_TOKEN o IG_PUENTE_KEY en Cloudflare).' }, 503);
  if (!igual(request.headers.get('x-clave') || '', env.IG_PUENTE_KEY)) return json({ error: 'Falta la clave' }, 401);
  const ruta = (params.ruta || []).join('/'), u = new URL(request.url), m = request.method;
  try {
    if (m === 'GET' && ruta === 'estado') {
      const me = await ig(env, '/me', { fields: 'user_id,username,account_type,followers_count,media_count' });
      const g = await token(env);
      return json({ cuenta: me.username, tipo: me.account_type, seguidores: me.followers_count, publicaciones: me.media_count, tokenRenovado: g.renovado, tokenCaduca: g.caduca || null });
    }
    if (m === 'GET' && ruta === 'comentarios') {
      const n = Math.min(Math.max(parseInt(u.searchParams.get('n') || '10', 10) || 10, 1), 25);
      const me = await ig(env, '/me', { fields: 'username' });
      const media = await ig(env, '/me/media', { fields: 'id,caption,media_product_type,permalink,timestamp,comments_count', limit: String(n) });
      const out = [];
      for (const p of media.data || []) {
        if (!p.comments_count) { out.push({ ...p, comentarios: [] }); continue; }
        const c = await ig(env, `/${p.id}/comments`, { fields: 'id,text,username,timestamp,hidden,replies{id,text,username,timestamp}', limit: '50' });
        const lista = (c.data || []).filter(x => x.username !== me.username).map(x => {
          const resp = (x.replies?.data || []);
          return { id: x.id, usuario: x.username, texto: x.text, cuando: x.timestamp, oculto: !!x.hidden, respondido: resp.some(r => r.username === me.username), respuestas: resp.map(r => ({ usuario: r.username, texto: r.text })) };
        });
        out.push({ ...p, caption: (p.caption || '').slice(0, 300), comentarios: lista });
      }
      return json({ cuenta: me.username, publicaciones: out });
    }
    if (m === 'POST' && (ruta === 'responder' || ruta === 'ocultar')) {
      const b = await request.json().catch(() => ({}));
      if (!/^\d{5,30}$/.test(String(b.comentario || ''))) return json({ error: 'Falta el id del comentario' }, 400);
      if (ruta === 'ocultar') { await ig(env, `/${b.comentario}`, { hide: 'true' }, 'POST'); return json({ ok: true, ocultado: b.comentario }); }
      const texto = String(b.texto || '').trim();
      if (!texto || texto.length > 600) return json({ error: 'El texto tiene que tener entre 1 y 600 caracteres' }, 400);
      const K = env.AVISOS, marca = `ig:resp:${b.comentario}`;
      if (K && await K.get(marca)) return json({ error: 'Ese comentario ya tiene respuesta del puente' }, 409);
      const d = await ig(env, `/${b.comentario}/replies`, { message: texto }, 'POST');
      if (K) await K.put(marca, JSON.stringify({ en: new Date().toISOString(), respuesta: d.id }), { expirationTtl: 180 * 86400 });
      return json({ ok: true, respuesta: d.id });
    }
    return json({ error: 'No existe' }, 404);
  } catch (e) {
    return json({ error: String(e.message || e), codigo: e.codigo || null }, e.codigo === 190 ? 401 : 502);
  }
}
