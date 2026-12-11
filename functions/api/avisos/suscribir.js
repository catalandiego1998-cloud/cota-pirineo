// Apuntarse o borrarse de los avisos de paquetón. Cuerpo: {sub: PushSubscription, estaciones: ['formigal', ...], prueba?: 'formigal'}
// Solo se guarda la dirección anónima del móvil y las estaciones elegidas.
import { kv, hash, enviar, json, IDS } from '../../../lib/avisos.js';
import { ESTACIONES } from '../../../lib/paqueton.js';
/* solo se aceptan direcciones de los servicios de notificaciones de los navegadores (Chrome, Firefox, Safari, Edge) */
const PUSH_HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)$/i;
const esPush = e => { try { const u = new URL(e); return u.protocol === 'https:' && PUSH_HOSTS.test(u.hostname); } catch (_) { return false; } };
export async function onRequestPost({ request, env }){
  /* solo desde la propia web */
  const origen = request.headers.get('origin');
  if (origen && new URL(origen).host !== new URL(request.url).host) return json({error: 'Origen no permitido'}, 403);
  const txt = await request.text();
  if (txt.length > 4000) return json({error: 'Petición demasiado grande'}, 413);
  let b; try { b = JSON.parse(txt); } catch (_) { return json({error: 'JSON no válido'}, 400); }
  const sub = b?.sub;
  if (!sub?.endpoint || typeof sub.endpoint !== 'string' || sub.endpoint.length > 1000 || !esPush(sub.endpoint)
      || typeof sub.keys?.p256dh !== 'string' || typeof sub.keys?.auth !== 'string' || sub.keys.p256dh.length > 200 || sub.keys.auth.length > 100) return json({error: 'Suscripción no válida'}, 400);
  if (!Array.isArray(b.estaciones || [])) return json({error: 'Estaciones no válidas'}, 400);
  const estaciones = [...new Set((b.estaciones || []).filter(id => IDS.includes(id)))];
  let K; try { K = kv(env); } catch (e) { return json({error: String(e.message)}, 503); }
  const key = 'sub:' + await hash(sub.endpoint);
  if (!estaciones.length){ await K.delete(key); return json({ok: true, estaciones: []}); }
  const prev = await K.get(key, 'json');
  const clean = {endpoint: sub.endpoint, expirationTime: null, keys: {p256dh: sub.keys.p256dh, auth: sub.keys.auth}};
  await K.put(key, JSON.stringify({sub: clean, estaciones, creado: prev?.creado || new Date().toISOString(), actualizado: new Date().toISOString()}));
  let prueba = null;
  if (b.prueba && IDS.includes(b.prueba)){
    const s = ESTACIONES.find(x => x.id === b.prueba);
    prueba = await enviar(env, clean, {title: `🔔 ¡Listo! Te avisaremos de los paquetones en ${s.n}`, body: 'Cuando se acerque una gran nevada, serás de los primeros en saberlo. ❄️🎿', url: '/' + s.id, tag: 'prueba-' + s.id}, 600);
  }
  return json({ok: true, estaciones, prueba});
}
