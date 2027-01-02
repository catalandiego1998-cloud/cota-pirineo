// Puente privado con la API oficial de Meta (Graph API, cuenta de Instagram profesional) para responder comentarios de @cotapirineo.
// Lo usan las tareas programadas de Claude, que no pueden llegar a Meta directamente.
// Secretos en Cloudflare Pages: IG_TOKEN (token de usuario del sistema del porfolio Cota Pirineo · Nieve, no caduca)
// e IG_PUENTE_KEY (clave de este puente). Opcional: IG_USER_ID (por defecto, el de @cotapirineo).
//   GET  /api/ig/estado                    -> cuenta, seguidores y días del token (nunca el token)
//   GET  /api/ig/comentarios?n=10          -> comentarios de las n últimas publicaciones, marcando los que no tienen respuesta de la cuenta
//   GET  /api/ig/cuenta?u=usuario&n=30    -> datos públicos de otra cuenta profesional (seguidores y sus últimas publicaciones), para comparar qué funciona
//   POST /api/ig/responder {comentario, texto}  -> responde a un comentario (una sola vez por comentario)
//                                             con {comentario, a, texto}: contesta dentro de la conversación al mensaje `a` (el id de `pendiente`)
//   POST /api/ig/ocultar   {comentario}         -> oculta un comentario
//   POST /api/ig/rehacer   {comentario, texto}  -> borra la respuesta que dio el puente a ese comentario y responde de nuevo
// Todas piden la cabecera  x-clave: <IG_PUENTE_KEY>.
const API = 'https://graph.facebook.com/v21.0';
const IG_ID = '17841413600287462';            // @cotapirineo (identificador público de la cuenta, no es secreto)
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

function igual(a, b) {                       // comparación en tiempo constante
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}

async function ig(env, ruta, params = {}, metodo = 'GET') {
  const u = new URL(API + ruta.replace('/me', '/' + (env.IG_USER_ID || IG_ID)));
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set('access_token', env.IG_TOKEN);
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
      const me = await ig(env, '/me', { fields: 'id,username,followers_count,media_count' });
      return json({ cuenta: me.username, seguidores: me.followers_count, publicaciones: me.media_count });
    }
    if (m === 'GET' && ruta === 'cuenta') {
      const usr = (u.searchParams.get('u') || '').replace(/^@/, '').toLowerCase(), n = Math.min(Math.max(parseInt(u.searchParams.get('n') || '30', 10) || 30, 1), 50);
      if (!/^[a-z0-9._]{1,30}$/.test(usr)) return json({ error: 'Usuario no válido' }, 400);
      const d = await ig(env, '/me', { fields: `business_discovery.username(${usr}){username,name,followers_count,media_count,media.limit(${n}){caption,media_type,media_product_type,like_count,comments_count,view_count,timestamp,permalink}}` });
      const b = d.business_discovery || {};
      return json({ cuenta: b.username, nombre: b.name, seguidores: b.followers_count, publicaciones: b.media_count, ultimas: (b.media?.data || []).map(x => ({ tipo: x.media_product_type || x.media_type, cuando: x.timestamp, visualizaciones: x.view_count ?? null, megusta: x.like_count ?? null, comentarios: x.comments_count ?? null, enlace: x.permalink, texto: (x.caption || '').slice(0, 400) })) });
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
          const resp = (x.replies?.data || []).sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
          /* conversación: si el último mensaje es de otra persona y llegó después de una respuesta nuestra, está pendiente */
          const ult = resp[resp.length - 1], nuestras = resp.filter(r => r.username === me.username).length;
          const pendiente = nuestras && ult.username !== me.username ? { id: ult.id, usuario: ult.username, texto: ult.text, cuando: ult.timestamp, nuestras } : null;
          return { id: x.id, usuario: x.username, texto: x.text, cuando: x.timestamp, oculto: !!x.hidden, respondido: nuestras > 0, pendiente, respuestas: resp.map(r => ({ usuario: r.username, texto: r.text })) };
        });
        out.push({ ...p, caption: (p.caption || '').slice(0, 300), comentarios: lista });
      }
      return json({ cuenta: me.username, publicaciones: out });
    }
    if (m === 'POST' && (ruta === 'responder' || ruta === 'ocultar' || ruta === 'rehacer')) {
      const b = await request.json().catch(() => ({}));
      if (!/^\d{5,30}$/.test(String(b.comentario || ''))) return json({ error: 'Falta el id del comentario' }, 400);
      if (ruta === 'ocultar') { await ig(env, `/${b.comentario}`, { hide: 'true' }, 'POST'); return json({ ok: true, ocultado: b.comentario }); }
      const texto = String(b.texto || '').trim();
      if (!texto || texto.length > 600) return json({ error: 'El texto tiene que tener entre 1 y 600 caracteres' }, 400);
      const a = b.a == null ? null : String(b.a);
      if (a && !/^\d{5,30}$/.test(a)) return json({ error: 'El id del mensaje de la conversación no es válido' }, 400);
      const K = env.AVISOS, marca = `ig:resp:${a || b.comentario}`;
      if (ruta === 'rehacer') {
        const prev = K && JSON.parse(await K.get(marca) || 'null');
        if (!prev?.respuesta) return json({ error: 'Ese comentario no tiene una respuesta del puente que se pueda cambiar' }, 404);
        /* si Diego ya la ha borrado a mano en Instagram, Meta contesta con el error 100: se sigue solo si de verdad ya no está */
        try { await ig(env, `/${prev.respuesta}`, {}, 'DELETE'); }
        catch (e) {
          const r = e.codigo === 100 ? await ig(env, `/${b.comentario}/replies`, { fields: 'id', limit: '50' }) : null;
          if (!r || (r.data || []).some(x => x.id === prev.respuesta)) throw e;
        }
        await K.delete(marca);
      } else if (K && await K.get(marca)) return json({ error: 'Ese comentario ya tiene respuesta del puente' }, 409);
      if (a && ruta === 'responder') {
        /* el mensaje tiene que ser de esa conversación, de otra persona, y no haber contestado ya la cuenta (Diego responde a veces a mano) */
        const me = await ig(env, '/me', { fields: 'username' }), h = (await ig(env, `/${b.comentario}/replies`, { fields: 'id,username,timestamp', limit: '50' })).data || [];
        const x = h.find(q => q.id === a);
        if (!x || x.username === me.username) return json({ error: 'Ese mensaje no está en la conversación' }, 404);
        if (h.some(q => q.username === me.username && Date.parse(q.timestamp) > Date.parse(x.timestamp))) return json({ error: 'La cuenta ya ha contestado después de ese mensaje' }, 409);
      }
      const d = await ig(env, `/${b.comentario}/replies`, { message: texto }, 'POST');
      if (K) await K.put(marca, JSON.stringify({ en: new Date().toISOString(), respuesta: d.id }), { expirationTtl: 180 * 86400 });
      return json({ ok: true, respuesta: d.id });
    }
    return json({ error: 'No existe' }, 404);
  } catch (e) {
    return json({ error: String(e.message || e), codigo: e.codigo || null }, e.codigo === 190 ? 401 : 502);
  }
}
