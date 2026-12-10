// Avisos de paquetón: claves, suscripciones y envío (Web Push). Todo se guarda en el KV "AVISOS".
//   vapid               -> par de claves del servidor (se crea solo la primera vez)
//   sub:<hash>          -> {sub, estaciones:[ids], creado, actualizado}  (sin datos personales)
//   env:<id>:<fecha>:<nivel> -> aviso ya enviado (caduca a los 10 días)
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
/* envía un aviso; devuelve 'ok', 'caducada' (hay que borrar la suscripción) o 'error' */
export async function enviar(env, sub, msg, ttl = 6 * 3600){
  try {
    const p = await buildPushPayload({data: msg, options: {ttl, urgency: 'high', topic: (msg.tag || 'aviso').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32)}}, sub, await vapid(env));
    const r = await fetch(sub.endpoint, {method: 'POST', headers: p.headers, body: p.body});
    if (r.status === 404 || r.status === 410) return 'caducada';
    return r.ok ? 'ok' : 'error ' + r.status;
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
export const json = (obj, status = 200) => new Response(JSON.stringify(obj, null, 1), {status, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex'}});
