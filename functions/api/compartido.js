// Contador anónimo del botón «Enviar a tu grupo» y de la guía para poner la web en el móvil. No guarda nada de quien comparte ni de quien llega: solo tipo, estación y día.
// POST {t: 'envia' | 'guarda' | 'llega', e: 'candanchu'}   ·   GET ?dias=7 → totales
// Cada suceso es una clave suelta en KV (sumar sobre una misma clave perdería sucesos simultáneos) y se borra sola a los 100 días.
import { kv, json, IDS } from '../../lib/avisos.js';
const TIPOS = ['envia', 'guarda', 'llega', 'guia', 'icono', 'instala', 'bienv'], TOPE = 100; /* por tipo, día y centro de datos: que un pico nunca gaste el cupo diario de KV */
const dia = (ms = Date.now()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date(ms));
const vacio = () => Object.fromEntries(TIPOS.map((t) => [t, 0]));

export async function onRequestPost({ request, env }) {
  const o = request.headers.get('origin');
  if (o && new URL(o).host !== new URL(request.url).host) return json({ error: 'Origen no permitido' }, 403);
  const txt = await request.text(); if (txt.length > 200) return json({ error: 'Demasiado grande' }, 413);
  let b; try { b = JSON.parse(txt); } catch (_) { return json({ error: 'JSON no válido' }, 400); }
  if (!TIPOS.includes(b?.t) || !(b?.e === '-' || IDS.includes(b?.e))) return json({ error: 'Datos no válidos' }, 400);
  const d = dia(), c = new Request(`${new URL(request.url).origin}/api/compartido?tope=${d}-${b.t}`), n = +(await (await caches.default.match(c))?.text() || 0);
  if (n >= TOPE) return json({ ok: true });
  await caches.default.put(c, new Response(String(n + 1), { headers: { 'cache-control': 'public, max-age=86400' } }));
  try { await kv(env).put(`comp:${d}:${b.t}:${b.e}:${crypto.randomUUID().slice(0, 8)}`, '', { expirationTtl: 100 * 86400 }); } catch (e) { return json({ error: 'No disponible' }, 503); }
  return json({ ok: true });
}

export async function resumen(env, dias) {
  const K = kv(env), D = Array.from({ length: dias }, (_, i) => dia(Date.now() - i * 864e5)).reverse();
  const porDia = Object.fromEntries(D.map((d) => [d, vacio()])), est = {}, total = vacio();
  let cursor; do {
    const r = await K.list({ prefix: 'comp:', cursor });
    for (const { name } of r.keys) { const [, d, t, e] = name.split(':'); if (!porDia[d]) continue; porDia[d][t]++; total[t]++; (est[e] ||= vacio())[t]++; }
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  return { total, porDia: D.map((fecha) => ({ fecha, ...porDia[fecha] })), porEstacion: Object.entries(est).map(([estacion, v]) => ({ estacion, ...v })).sort((a, b) => b.envia + b.guarda - a.envia - a.guarda),
    nota: 'envia = eligieron una app para mandarla; guarda = guardaron la imagen; llega = visitas que entraron por el enlace de un mensaje compartido. Se cuenta desde el 23/12/2026. Desde el 24/12/2026: guia = abrieron la guía para poner la web en el iPhone; icono = móviles que la abrieron ese día desde su icono; instala = instalaciones en Android; bienv = activaron avisos en la bienvenida.' };
}
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), dias = Math.min(31, Math.max(1, parseInt(u.searchParams.get('dias') || '7', 10) || 7)), k = new Request(`${u.origin}/api/compartido?dias=${dias}`);
  const hit = await caches.default.match(k); if (hit) return hit;
  try { const r = new Response(JSON.stringify(await resumen(env, dias), null, 1), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' } }); await caches.default.put(k, r.clone()); return r; }
  catch (e) { return json({ error: String(e.message || e) }, 503); }
}
