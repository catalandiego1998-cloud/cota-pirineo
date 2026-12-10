// Apuntarse o borrarse de los avisos de paquetón. Cuerpo: {sub: PushSubscription, estaciones: ['formigal', ...], prueba?: 'formigal'}
// Solo se guarda la dirección anónima del móvil y las estaciones elegidas.
import { kv, hash, enviar, json, IDS } from '../../../lib/avisos.js';
import { ESTACIONES } from '../../../lib/paqueton.js';
export async function onRequestPost({ request, env }){
  let b; try { b = await request.json(); } catch (_) { return json({error: 'JSON no válido'}, 400); }
  const sub = b?.sub;
  if (!sub?.endpoint || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth || sub.endpoint.length > 1000) return json({error: 'Suscripción no válida'}, 400);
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
