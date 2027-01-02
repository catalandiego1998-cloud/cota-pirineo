// Avisos de paquetón: claves, suscripciones y envío (Web Push). Todo se guarda en el KV "AVISOS".
//   vapid               -> par de claves del servidor (se crea solo la primera vez)
//   sub:<hash>          -> {sub, estaciones:[ids], creado, actualizado}  (sin datos personales)
//   env:<id>:<fecha>:<nivel> -> aviso ya enviado (caduca a los 10 días)
//   cola                -> avisos por enviar y resultado de los últimos (ver enviarCola)
//   revision            -> resultado de la última revisión (y cuándo fue)
import { buildPushPayload } from './webpush.js';
import { ESTACIONES } from './paqueton.js';

export const IDS = ESTACIONES.map(s => s.id);
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function kv(env){
  if (!env.AVISOS) throw new Error('Falta el almacén AVISOS (KV) en el proyecto de Cloudflare Pages');
  return env.AVISOS;
}
export async function vapid(env){
  const K = kv(env);
  let v = await K.get('vapid', 'json');
  if (!v){
    const kp = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']);
    const raw = await crypto.subtle.exportKey('raw', kp.publicKey), jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
    v = {publicKey: b64u(raw), privateKey: jwk.d, creado: new Date().toISOString()};
    await K.put('vapid', JSON.stringify(v));
  }
  return {subject: 'https://cotapirineo.pages.dev', publicKey: v.publicKey, privateKey: v.privateKey};
}
export async function hash(txt){
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return b64u(d).slice(0, 32);
}
/* El «topic» tiene que ser base64url válido y Apple rechaza (error 400) los de longitud 4n+1. Hasta el 2/1/2027 se usaba la etiqueta tal cual y fallaban
   los avisos de Astún y Candanchú (y habrían fallado Panticosa, Espot y Núria). El resumen de 32 caracteres vale para cualquier estación. */
/* envía un aviso; devuelve 'ok', 'caducada' (hay que borrar la suscripción) o 'error' */
export async function enviar(env, sub, msg, ttl = 6 * 3600){
  try {
    const p = await buildPushPayload({data: msg, options: {ttl, urgency: 'high', topic: await hash(msg.tag || 'aviso')}}, sub, await vapid(env));
    const r = await fetch(sub.endpoint, {method: 'POST', headers: p.headers, body: p.body});
    if (r.status === 404 || r.status === 410) return 'caducada';
    return r.ok ? 'ok' : `error ${r.status} ${(await r.text().catch(() => '')).slice(0, 90)}`.trim();
  } catch (e) { return 'error ' + (e.message || e); }
}
export async function suscripciones(env){
  const K = kv(env), out = [];
  let cursor;
  do {
    const l = await K.list({prefix: 'sub:', cursor});
    for (const k of l.keys){ const v = await K.get(k.name, 'json'); if (v) out.push({key: k.name, ...v}); }
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return out;
}
/* Los avisos se dejan en una cola y el reloj del servidor los manda por tandas. Cloudflare solo permite 50 conexiones externas por ejecución
   en el plan gratuito y la revisión gasta de 17 a 51 en leer la previsión: el 29/12/2026 diez de dieciséis móviles se quedaron sin aviso por enviarlo todo seguido. */
const TANDA = 20, INTENTOS = 4;
export async function encolar(env, nuevos){
  const K = kv(env), q = ((await K.get('cola', 'json')) || []).filter(x => x.faltan.length || Date.now() - Date.parse(x.en) < 3 * 864e5);
  await K.put('cola', JSON.stringify([...q, ...nuevos.map(x => ({...x, en: new Date().toISOString(), ok: 0, caducadas: 0, errores: 0, pasadas: 0}))]));
}
export async function enviarCola(env){
  const K = kv(env), q = (await K.get('cola', 'json')) || [];
  let n = TANDA;
  for (const x of q){
    if (!n) break;
    if (!x.faltan.length) continue;
    const tanda = x.faltan.slice(0, n), vuelven = []; n -= tanda.length;
    for (const key of tanda){
      const v = await K.get(key, 'json'); if (!v) continue;                 /* se ha dado de baja mientras tanto */
      const e = await enviar(env, v.sub, x.texto);
      if (e === 'ok') x.ok++; else if (e === 'caducada'){ x.caducadas++; await K.delete(key); } else { vuelven.push(key); x.ultimoError = String(e).slice(0, 120); }
    }
    x.faltan = [...x.faltan.slice(tanda.length), ...vuelven];
    if (vuelven.length && ++x.pasadas >= INTENTOS){ x.errores += vuelven.length; x.faltan = x.faltan.filter(k => !vuelven.includes(k)); x.pasadas = 0; }
  }
  const enviados = TANDA - n;
  if (enviados) await K.put('cola', JSON.stringify(q));
  return enviados;
}
export const json = (obj, status = 200) => new Response(JSON.stringify(obj, null, 1), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex'}});
