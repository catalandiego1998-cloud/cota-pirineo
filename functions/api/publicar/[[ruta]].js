// Publicador propio de @cotapirineo (sustituye a Metricool). Va contra la API oficial de Meta (Instagram Graph API).
// Lo usan las tareas programadas de Claude (no pueden llegar a Meta directamente) y social/auto/publicar.py.
// Secretos en Cloudflare Pages:
//   IG_TOKEN_PUBLICAR  token del usuario del sistema con permiso instagram_content_publish (separado del de comentarios)
//   IG_PUBLICAR_KEY    clave de este puente (cabecera x-clave)
// Los archivos tienen que estar ya publicados en la propia web (https://cotapirineo.com/social/… o cotapirineo.pages.dev/social/…):
// Meta los descarga de ahí. Imágenes en JPEG; vídeos en MP4 (H.264 + AAC), vertical 9:16 para reels e historias.
//
//   GET  /api/publicar/estado                       -> cuenta, cupo de publicaciones de las últimas 24 h y si el token puede publicar
//   POST /api/publicar/preparar {tipo, medios[], texto, portada_ms}
//        tipo: imagen | carrusel | reel | historia      medios: URLs (carrusel: 2 a 10, imágenes o vídeos)
//        -> {contenedor}: Meta lo procesa (los vídeos tardan de 30 s a unos minutos)
//   GET  /api/publicar/contenedor?id=…              -> {estado: IN_PROGRESS | FINISHED | ERROR | EXPIRED | PUBLISHED, detalle}
//   POST /api/publicar/publicar {contenedor, forzar} -> {publicacion, enlace}. No publica dos veces el mismo contenedor
//        ni un texto igual a una de las 10 últimas publicaciones (salvo forzar: true).
//   GET  /api/publicar/ultimas?n=5                  -> últimas publicaciones (id, tipo, fecha, enlace, principio del texto)
const API = 'https://graph.facebook.com/v21.0';
const IG_ID = '17841413600287462';            // @cotapirineo (identificador público, no es secreto)
const HOSTS = ['cotapirineo.com', 'www.cotapirineo.com', 'cotapirineo.pages.dev'];
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });

function igual(a, b) {                       // comparación en tiempo constante
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}

async function ig(env, ruta, params = {}, metodo = 'GET') {
  const u = new URL(API + ruta.replace('/me', '/' + IG_ID));
  const body = new URLSearchParams({ ...params, access_token: env.IG_TOKEN_PUBLICAR });
  let r;
  if (metodo === 'GET') { for (const [k, v] of body) u.searchParams.set(k, v); r = await fetch(u); }
  else r = await fetch(u, { method: metodo, body });   // el texto va en el cuerpo, no en la URL
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) { const e = new Error(d.error?.error_user_msg || d.error?.message || ('HTTP ' + r.status)); e.codigo = d.error?.code; throw e; }
  return d;
}

// solo se publican archivos de la propia web, dentro de /social/
function medioValido(m) {
  try { const u = new URL(m); return u.protocol === 'https:' && HOSTS.includes(u.hostname) && u.pathname.startsWith('/social/') && /\.(jpe?g|mp4)$/i.test(u.pathname); }
  catch { return false; }
}
const esVideo = m => /\.mp4$/i.test(new URL(m).pathname);
const limpio = t => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120);

export async function onRequest({ request, env, params }) {
  if (!env.IG_TOKEN_PUBLICAR || !env.IG_PUBLICAR_KEY) return json({ error: 'El publicador no está configurado (faltan IG_TOKEN_PUBLICAR o IG_PUBLICAR_KEY en Cloudflare).' }, 503);
  if (!igual(request.headers.get('x-clave') || '', env.IG_PUBLICAR_KEY)) return json({ error: 'Falta la clave' }, 401);
  const ruta = (params.ruta || []).join('/'), u = new URL(request.url), m = request.method;
  try {
    if (m === 'GET' && ruta === 'estado') {
      const me = await ig(env, '/me', { fields: 'username,followers_count,media_count' });
      let cupo = null, puede = false, motivo = null;
      try { const l = await ig(env, '/me/content_publishing_limit', { fields: 'quota_usage,config' }); cupo = { usadas: l.data?.[0]?.quota_usage ?? null, maximo: l.data?.[0]?.config?.quota_total ?? null }; puede = true; }
      catch (e) { motivo = String(e.message || e); }
      return json({ cuenta: me.username, seguidores: me.followers_count, publicaciones: me.media_count, puede_publicar: puede, cupo_24h: cupo, motivo });
    }

    if (m === 'GET' && ruta === 'ultimas') {
      const n = Math.min(Math.max(parseInt(u.searchParams.get('n') || '5', 10) || 5, 1), 25);
      const d = await ig(env, '/me/media', { fields: 'id,media_product_type,media_type,timestamp,permalink,caption', limit: String(n) });
      return json({ ultimas: (d.data || []).map(p => ({ id: p.id, tipo: p.media_product_type === 'REELS' ? 'reel' : p.media_type === 'CAROUSEL_ALBUM' ? 'carrusel' : 'imagen', fecha: p.timestamp, enlace: p.permalink, texto: limpio(p.caption) })) });
    }

    if (m === 'POST' && ruta === 'preparar') {
      const b = await request.json().catch(() => ({}));
      const tipo = String(b.tipo || ''), medios = Array.isArray(b.medios) ? b.medios.map(String) : [], texto = String(b.texto || '');
      if (!['imagen', 'carrusel', 'reel', 'historia'].includes(tipo)) return json({ error: 'tipo tiene que ser imagen, carrusel, reel o historia' }, 400);
      if (!medios.length || !medios.every(medioValido)) return json({ error: 'Los medios tienen que ser JPEG o MP4 publicados en la web, dentro de /social/' }, 400);
      if (texto.length > 2200) return json({ error: 'El texto pasa de 2.200 caracteres' }, 400);
      if ((texto.match(/#/g) || []).length > 30) return json({ error: 'Más de 30 etiquetas' }, 400);
      let p;
      if (tipo === 'carrusel') {
        if (medios.length < 2 || medios.length > 10) return json({ error: 'Un carrusel lleva de 2 a 10 medios' }, 400);
        const hijos = [];
        for (const x of medios) hijos.push((await ig(env, '/me/media', esVideo(x) ? { media_type: 'VIDEO', video_url: x, is_carousel_item: 'true' } : { image_url: x, is_carousel_item: 'true' }, 'POST')).id);
        p = { media_type: 'CAROUSEL', children: hijos.join(','), caption: texto };
      } else {
        if (medios.length !== 1) return json({ error: 'Este tipo lleva un solo medio' }, 400);
        const x = medios[0], v = esVideo(x);
        if (tipo === 'reel' && !v) return json({ error: 'Un reel tiene que ser un MP4' }, 400);
        if (tipo === 'imagen' && v) return json({ error: 'Para un vídeo, usa reel' }, 400);
        if (tipo === 'reel') { p = { media_type: 'REELS', video_url: x, caption: texto, share_to_feed: 'true' }; if (Number.isFinite(+b.portada_ms) && +b.portada_ms >= 0) p.thumb_offset = String(Math.round(+b.portada_ms)); }
        else if (tipo === 'historia') p = v ? { media_type: 'STORIES', video_url: x } : { media_type: 'STORIES', image_url: x };
        else p = { image_url: x, caption: texto };
      }
      const c = await ig(env, '/me/media', p, 'POST');
      return json({ ok: true, contenedor: c.id, tipo });
    }

    if (m === 'GET' && ruta === 'contenedor') {
      const id = u.searchParams.get('id') || '';
      if (!/^\d{5,30}$/.test(id)) return json({ error: 'Falta el id del contenedor' }, 400);
      const c = await ig(env, '/' + id, { fields: 'status_code,status' });
      return json({ contenedor: id, estado: c.status_code, detalle: c.status || null });
    }

    if (m === 'POST' && ruta === 'publicar') {
      const b = await request.json().catch(() => ({}));
      const id = String(b.contenedor || '');
      if (!/^\d{5,30}$/.test(id)) return json({ error: 'Falta el id del contenedor' }, 400);
      const c = await ig(env, '/' + id, { fields: 'status_code,status' });
      if (c.status_code === 'PUBLISHED') return json({ error: 'Ese contenedor ya está publicado', ya_publicado: true }, 409);
      if (c.status_code !== 'FINISHED') return json({ error: `El contenedor no está listo (${c.status_code}${c.status ? ': ' + c.status : ''})`, estado: c.status_code }, 409);
      if (!b.forzar) {   // red de seguridad: no repetir el mismo texto que una publicación reciente
        const t = limpio(b.texto);
        if (t) {
          const d = await ig(env, '/me/media', { fields: 'caption,permalink', limit: '10' });
          const rep = (d.data || []).find(x => limpio(x.caption) === t);
          if (rep) return json({ error: 'Ya hay una publicación reciente con ese mismo texto', enlace: rep.permalink, ya_publicado: true }, 409);
        }
      }
      const r = await ig(env, '/me/media_publish', { creation_id: id }, 'POST');
      let enlace = null; try { enlace = (await ig(env, '/' + r.id, { fields: 'permalink' })).permalink; } catch {}
      return json({ ok: true, publicacion: r.id, enlace });
    }
    return json({ error: 'No existe' }, 404);
  } catch (e) {
    return json({ error: String(e.message || e), codigo: e.codigo || null }, e.codigo === 190 ? 401 : 502);
  }
}
