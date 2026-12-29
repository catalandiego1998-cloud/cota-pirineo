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
//   GET  /api/publicar/musica?q=…                  -> canciones de la biblioteca de Instagram (sin q, las que son tendencia); su id va en «audio» al programar o preparar un reel
//        audio: {id, volumen (0-100), volumen_video (0-100)}
//   GET  /api/publicar/ultimas?n=5                  -> últimas publicaciones (id, tipo, fecha, enlace, principio del texto)
// Cola (publicar a una hora; necesita el KV «PUBLICAR» enlazado):
//   POST /api/publicar/programar {tipo, medios[], texto, portada_ms, cuando, ref}  cuando: ISO con zona («2026-12-22T19:30:00+01:00»)
//        -> {id}. No acepta dos piezas con la misma ref.
//   GET  /api/publicar/cola?dias=3                   -> piezas de la cola (pendiente, preparando, procesando, publicado, error, cancelado)
//   POST /api/publicar/cancelar {id}                 -> cancela una pieza que aún no se ha publicado
//   POST /api/publicar/pausa {activa: true|false}    -> PARADA DE EMERGENCIA: con la pausa activa el reloj no publica nada
//        (lo pendiente espera; al quitarla, sale lo que no haya pasado de 6 horas)
//   GET  /api/publicar/tic                           -> SIN clave: lo llama cada minuto el Worker «cota-reloj». Publica lo que toca.
//        Solo puede publicar lo que ya está en la cola (que solo se llena con la clave).
import { calienta } from '../prevision.js';
import { onRequestGet as revisarAvisos } from '../avisos/revisar.js';
import { ESTACIONES } from '../../../lib/paqueton.js';
import { enviarCola } from '../../../lib/avisos.js';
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
  try { const u = new URL(m); return u.protocol === 'https:' && HOSTS.includes(u.hostname) && (u.pathname.startsWith('/social/') || u.pathname.startsWith('/medios/')) && /\.(jpe?g|mp4)$/i.test(u.pathname); }
  catch { return false; }
}
const esVideo = m => /\.mp4$/i.test(new URL(m).pathname);
const limpio = t => String(t || '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 120);

// ---- cola ----
const K_ITEM = 'pub:item:', K_IND = 'pub:indice';
// Índice con {id, estado, cuando} de cada pieza: así el reloj de cada minuto hace una sola lectura y no usa «list»
// (el plan gratuito de KV solo da 1.000 «list» al día; lecturas, 100.000).
const FINAL = ['publicado', 'error', 'cancelado'];
const leerIndice = async env => (await env.PUBLICAR.get(K_IND, 'json')) || [];
async function guardar(env, it) {
  await env.PUBLICAR.put(K_ITEM + it.id, JSON.stringify(it), { expirationTtl: 30 * 86400 });
  const lim = Date.now() - 30 * 86400e3;
  const ind = (await leerIndice(env)).filter(x => x.id !== it.id && Date.parse(x.cuando) > lim);
  ind.push({ id: it.id, estado: it.estado, cuando: it.cuando });
  await env.PUBLICAR.put(K_IND, JSON.stringify(ind));
}
async function leerCola(env, soloActivas = false) {
  const out = [];
  for (const x of await leerIndice(env)) {
    if (soloActivas && FINAL.includes(x.estado)) continue;
    const v = await env.PUBLICAR.get(K_ITEM + x.id, 'json'); if (v) out.push(v);
  }
  return out.sort((a, b) => a.cuando < b.cuando ? -1 : 1);
}

function validar(b) {
  const tipo = String(b.tipo || ''), medios = Array.isArray(b.medios) ? b.medios.map(String) : [], texto = String(b.texto || '');
  if (!['imagen', 'carrusel', 'reel', 'historia'].includes(tipo)) return 'tipo tiene que ser imagen, carrusel, reel o historia';
  if (!medios.length || !medios.every(medioValido)) return 'Los medios tienen que ser JPEG o MP4 de la propia web (/medios/ o /social/)';
  if (tipo === 'carrusel' && (medios.length < 2 || medios.length > 10)) return 'Un carrusel lleva de 2 a 10 medios';
  if (tipo !== 'carrusel' && medios.length !== 1) return 'Este tipo lleva un solo medio';
  if (tipo === 'reel' && !esVideo(medios[0])) return 'Un reel tiene que ser un MP4';
  if (tipo === 'imagen' && esVideo(medios[0])) return 'Para un vídeo, usa reel';
  if (b.audio && (tipo !== 'reel' || !/^\d{5,30}$/.test(String(b.audio.id || '')))) return 'audio solo vale en reels y necesita un id de canción';
  if (texto.length > 2200) return 'El texto pasa de 2.200 caracteres';
  if ((texto.match(/#/g) || []).length > 30) return 'Más de 30 etiquetas';
  return null;
}

const volumen = (v, d) => v == null || !Number.isFinite(+v) ? d : Math.min(100, Math.max(0, Math.round(+v)));
async function crearContenedor(env, b) {
  const tipo = String(b.tipo), medios = b.medios.map(String), texto = String(b.texto || '');
  let p;
  if (tipo === 'carrusel') {
    const hijos = [];
    for (const x of medios) hijos.push((await ig(env, '/me/media', esVideo(x) ? { media_type: 'VIDEO', video_url: x, is_carousel_item: 'true' } : { image_url: x, is_carousel_item: 'true' }, 'POST')).id);
    p = { media_type: 'CAROUSEL', children: hijos.join(','), caption: texto };
  } else {
    const x = medios[0], v = esVideo(x);
    if (tipo === 'reel') { p = { media_type: 'REELS', video_url: x, caption: texto, share_to_feed: 'true' }; if (b.portada_ms != null && Number.isFinite(+b.portada_ms) && +b.portada_ms >= 0) p.thumb_offset = String(Math.round(+b.portada_ms));
      if (b.audio && b.audio.id) p.audio_configuration = JSON.stringify({ audio_id: String(b.audio.id), audio_volume: volumen(b.audio.volumen, 100), video_volume: volumen(b.audio.volumen_video, 0) }); }
    else if (tipo === 'historia') p = v ? { media_type: 'STORIES', video_url: x } : { media_type: 'STORIES', image_url: x };
    else p = { image_url: x, caption: texto };
  }
  return (await ig(env, '/me/media', p, 'POST')).id;
}

// avanza cada pieza un paso: pendiente → (preparar) procesando → (Meta listo) publicado
async function tic(env) {
  const ahora = Date.now(), hechos = [];
  if (await env.PUBLICAR.get('pub:pausa')) return hechos;   // parada de emergencia
  const activas = (await leerIndice(env)).filter(x => !FINAL.includes(x.estado));
  if (!activas.length) return hechos;                  // lo normal: una sola lectura y nada más
  for (const it of await leerCola(env, true)) {
    try {
      if (it.estado === 'pendiente' && Date.parse(it.cuando) <= ahora) {
        if (ahora - Date.parse(it.cuando) > 6 * 3600e3) { it.estado = 'error'; it.error = 'Se pasó más de 6 horas de su hora sin publicarse'; await guardar(env, it); hechos.push(it.id); continue; }
        it.estado = 'preparando'; it.intento = new Date().toISOString(); await guardar(env, it);
        it.contenedor = await crearContenedor(env, it); it.estado = 'procesando'; await guardar(env, it); hechos.push(it.id);
      } else if (it.estado === 'preparando' && ahora - Date.parse(it.intento) > 10 * 60e3) {
        it.estado = 'error'; it.error = 'Se cortó al preparar el contenedor en Meta (no se ha publicado)'; await guardar(env, it); hechos.push(it.id);
      } else if (it.estado === 'procesando') {
        const c = await ig(env, '/' + it.contenedor, { fields: 'status_code,status' });
        if (c.status_code === 'FINISHED') {
          if (!it.forzar && it.texto) {
            const d = await ig(env, '/me/media', { fields: 'caption,permalink', limit: '10' });
            const rep = (d.data || []).find(x => limpio(x.caption) === limpio(it.texto));
            if (rep) { it.estado = 'publicado'; it.enlace = rep.permalink; it.nota = 'Ya estaba publicada'; await guardar(env, it); hechos.push(it.id); continue; }
          }
          const r = await ig(env, '/me/media_publish', { creation_id: it.contenedor }, 'POST');
          it.estado = 'publicado'; it.publicacion = r.id; it.publicado = new Date().toISOString();
          try { it.enlace = (await ig(env, '/' + r.id, { fields: 'permalink' })).permalink; } catch {}
          await guardar(env, it); hechos.push(it.id);
        } else if (c.status_code === 'PUBLISHED') { it.estado = 'publicado'; await guardar(env, it); }
        else if (c.status_code === 'ERROR' || c.status_code === 'EXPIRED' || ahora - Date.parse(it.intento) > 30 * 60e3) {
          it.estado = 'error'; it.error = `Meta no ha podido procesar el archivo (${c.status_code}${c.status ? ': ' + c.status : ''})`; await guardar(env, it); hechos.push(it.id);
        }
      }
    } catch (e) {
      it.fallos = (it.fallos || 0) + 1; it.ultimoFallo = String(e.message || e);
      if (it.estado === 'preparando') it.estado = 'pendiente';      // no llegó a crearse: se reintenta en el siguiente tic
      if (it.fallos >= 5) { it.estado = 'error'; it.error = it.ultimoFallo; }
      await guardar(env, it); hechos.push(it.id);
    }
  }
  return hechos;
}

/* El reloj hace también el mantenimiento que antes hacía cada visita (23/12/2026), para que un pico de gente no agote el cupo de Cloudflare:
   cada minuto mira una estación y renueva su previsión guardada si tiene más de 2 horas; una vez a la hora, de 7 a 23, busca paquetones.
   Va aparte y después de publicar: si falla, la publicación no se entera. */
async function mantenimiento(env, origen, waitUntil) {
  const ahora = new Date(), hora = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hourCycle: 'h23' }).format(ahora);
  if (ahora.getUTCMinutes() === 4 && hora >= 7 && hora < 23) return revisarAvisos({ request: new Request(origen + '/api/avisos/revisar'), env, waitUntil });
  /* cada dos minutos, para que KV ya devuelva la cola al día y no se repitan envíos */
  if (ahora.getUTCMinutes() % 2 === 0 && await enviarCola(env)) return;
  await calienta(env, origen, ESTACIONES[Math.floor(ahora / 60000) % ESTACIONES.length].id);
}

export async function onRequest({ request, env, params, waitUntil }) {
  if (!env.IG_TOKEN_PUBLICAR || !env.IG_PUBLICAR_KEY) return json({ error: 'El publicador no está configurado (faltan IG_TOKEN_PUBLICAR o IG_PUBLICAR_KEY en Cloudflare).' }, 503);
  const ruta = (params.ruta || []).join('/'), u = new URL(request.url), m = request.method;
  if (ruta === 'tic') {
    if (!env.PUBLICAR) return json({ error: 'Falta el KV PUBLICAR' }, 503);
    try { const movidas = await tic(env); if (!movidas.length) waitUntil(mantenimiento(env, u.origin, waitUntil).catch(() => {})); return json({ ok: true, movidas }); } catch (e) { return json({ error: String(e.message || e) }, 502); }
  }
  if (!igual(request.headers.get('x-clave') || '', env.IG_PUBLICAR_KEY)) return json({ error: 'Falta la clave' }, 401);
  try {
    if (['programar', 'cola', 'cancelar', 'pausa'].includes(ruta) && !env.PUBLICAR) return json({ error: 'Falta el KV PUBLICAR' }, 503);
    if (m === 'POST' && ruta === 'programar') {
      const b = await request.json().catch(() => ({}));
      const err = validar(b); if (err) return json({ error: err }, 400);
      const cuando = Date.parse(String(b.cuando || ''));
      if (!Number.isFinite(cuando) || !/[zZ]|[+-]\d\d:?\d\d$/.test(String(b.cuando))) return json({ error: 'cuando tiene que ser una fecha ISO con zona horaria' }, 400);
      if (cuando > Date.now() + 14 * 86400e3) return json({ error: 'Como mucho, 14 días por delante' }, 400);
      const ref = String(b.ref || '').slice(0, 80);
      const cola = await leerCola(env);
      if (ref && cola.some(x => x.ref === ref && x.estado !== 'cancelado' && x.estado !== 'error')) return json({ error: 'Ya hay una pieza con esa ref en la cola', ref }, 409);
      const it = { id: crypto.randomUUID().slice(0, 8), ref, tipo: b.tipo, medios: b.medios.map(String), texto: String(b.texto || ''), portada_ms: b.portada_ms ?? null, audio: b.audio || null,
        cuando: new Date(cuando).toISOString(), estado: 'pendiente', creado: new Date().toISOString(), forzar: !!b.forzar };
      await guardar(env, it);
      return json({ ok: true, id: it.id, cuando: it.cuando });
    }
    if (m === 'POST' && ruta === 'pausa') {
      const b = await request.json().catch(() => ({}));
      if (b.activa) await env.PUBLICAR.put('pub:pausa', new Date().toISOString()); else await env.PUBLICAR.delete('pub:pausa');
      return json({ ok: true, pausa: !!b.activa });
    }
    if (m === 'GET' && ruta === 'cola') {
      const dias = Math.min(Math.max(parseInt(u.searchParams.get('dias') || '3', 10) || 3, 1), 30), desde = Date.now() - dias * 86400e3;
      return json({ pausa: !!(await env.PUBLICAR.get('pub:pausa')), cola: (await leerCola(env)).filter(x => Date.parse(x.cuando) >= desde || !['publicado', 'cancelado'].includes(x.estado))
        .map(x => ({ id: x.id, ref: x.ref, tipo: x.tipo, cuando: x.cuando, estado: x.estado, enlace: x.enlace || null, error: x.error || null, ultimoFallo: x.ultimoFallo || null, texto: limpio(x.texto).slice(0, 60) })) });
    }
    if (m === 'POST' && ruta === 'cancelar') {
      const b = await request.json().catch(() => ({}));
      const it = await env.PUBLICAR.get(K_ITEM + String(b.id || ''), 'json');
      if (!it) return json({ error: 'No existe' }, 404);
      if (!['pendiente', 'error'].includes(it.estado)) return json({ error: `No se puede cancelar: está ${it.estado}` }, 409);
      it.estado = 'cancelado'; await guardar(env, it); return json({ ok: true, id: it.id });
    }
    if (m === 'GET' && ruta === 'estado') {
      const me = await ig(env, '/me', { fields: 'username,followers_count,media_count' });
      let cupo = null, puede = false, motivo = null;
      try { const l = await ig(env, '/me/content_publishing_limit', { fields: 'quota_usage,config' }); cupo = { usadas: l.data?.[0]?.quota_usage ?? null, maximo: l.data?.[0]?.config?.quota_total ?? null }; puede = true; }
      catch (e) { motivo = String(e.message || e); }
      return json({ cuenta: me.username, seguidores: me.followers_count, publicaciones: me.media_count, puede_publicar: puede, cupo_24h: cupo, motivo });
    }

    if (m === 'GET' && ruta === 'musica') {
      const q = String(u.searchParams.get('q') || '').slice(0, 80);
      const d = await ig(env, '/ig_audio', { audio_type: 'music', user_id: IG_ID, ...(q ? { search_query: q } : {}) });
      return json({ canciones: (d.data || d.audio || []).map(x => ({ id: x.audio_id || x.id, titulo: x.title, artista: x.display_artist, dura: Math.round((x.duration_in_ms || 0) / 1000), muestra: x.download_url || x.on_platform_audio_preview_link || null })), vacio: !(d.data || d.audio) ? Object.keys(d) : undefined });
    }

    if (m === 'GET' && ruta === 'ultimas') {
      const n = Math.min(Math.max(parseInt(u.searchParams.get('n') || '5', 10) || 5, 1), 25);
      const d = await ig(env, '/me/media', { fields: 'id,media_product_type,media_type,timestamp,permalink,caption', limit: String(n) });
      return json({ ultimas: (d.data || []).map(p => ({ id: p.id, tipo: p.media_product_type === 'REELS' ? 'reel' : p.media_type === 'CAROUSEL_ALBUM' ? 'carrusel' : 'imagen', fecha: p.timestamp, enlace: p.permalink, texto: limpio(p.caption) })) });
    }

    if (m === 'POST' && ruta === 'preparar') {
      const b = await request.json().catch(() => ({}));
      const err = validar(b); if (err) return json({ error: err }, 400);
      return json({ ok: true, contenedor: await crearContenedor(env, b), tipo: b.tipo });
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
