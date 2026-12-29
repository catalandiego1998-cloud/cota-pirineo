// Revisa la previsión de las cinco estaciones y envía los avisos de paquetón nuevos.
// La llaman la propia web (como mucho una revisión cada hora) y la tarea programada de mantenimiento.
//   /api/avisos/revisar           -> revisa en segundo plano si toca y devuelve la última revisión
//   /api/avisos/revisar?ver=1     -> solo muestra la última revisión
//   /api/avisos/revisar?simular=1 -> calcula ahora sin enviar nada (para comprobar las reglas)
import { ESTACIONES, REGLAS, detectarTodas } from '../../../lib/paqueton.js';
import { kv, encolar, suscripciones, json } from '../../../lib/avisos.js';
const CADA = 60 * 60 * 1000;

async function revisar(env){
  const K = kv(env), res = [], enviados = [], cola = [], marcas = [];
  const det = await detectarTodas();
  let subs = null;
  for (let i = 0; i < ESTACIONES.length; i++){
    const s = ESTACIONES[i], d = det[i];
    if (d.status === 'rejected'){ res.push({id: s.id, error: String(d.reason?.message || d.reason)}); continue; }
    const r = d.value; res.push(r);
    if (!r.hay) continue;
    const base = `env:${s.id}:${r.fecha}`;
    if (await K.get(`${base}:${r.nivel}`)) continue;                 /* ya avisado */
    if (r.nivel === 'vista' && await K.get(`${base}:alerta`)) continue;
    subs ??= await suscripciones(env);
    const dest = subs.filter(x => x.estaciones?.includes(s.id));
    enviados.push({id: s.id, nivel: r.nivel, fecha: r.fecha, destinatarios: dest.length});
    if (dest.length) cola.push({id: s.id, nivel: r.nivel, fecha: r.fecha, texto: r.texto, faltan: dest.map(x => x.key)});
    marcas.push([`${base}:${r.nivel}`, JSON.stringify({en: new Date().toISOString(), alta: r.alta, base: r.base, destinatarios: dest.length})]);
  }
  /* primero a la cola y después la marca de «ya avisado»: si algo falla, se repite en la siguiente revisión en vez de perderse */
  if (cola.length) await encolar(env, cola);
  for (const [k, v] of marcas) await K.put(k, v, {expirationTtl: 10 * 86400});
  const out = {cuando: new Date().toISOString(), reglas: REGLAS, estaciones: res, enviados};
  await K.put('revision', JSON.stringify(out));
  return out;
}

export async function onRequestGet({ request, env, waitUntil }){
  const u = new URL(request.url);
  try {
    if (u.searchParams.has('simular')){
      /* la simulación pide 14 previsiones: se guarda 10 minutos para que no se pueda abusar de ella */
      const ck = new Request(new URL('/api/avisos/revisar?simular=1', request.url).toString()), hit = await caches.default.match(ck);
      if (hit) return hit;
      const det = await detectarTodas();
      const res = json({simulacion: true, reglas: REGLAS, estaciones: det.map((d, i) => d.status === 'fulfilled' ? d.value : {id: ESTACIONES[i].id, error: String(d.reason?.message || d.reason)})});
      const pub = new Response(res.clone().body, {status: 200, headers: {'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600', 'x-robots-tag': 'noindex'}});
      waitUntil(caches.default.put(ck, pub));
      return res;
    }
    const K = kv(env), ult = await K.get('revision', 'json');
    const toca = !u.searchParams.has('ver') && (!ult || Date.now() - Date.parse(ult.cuando) > CADA);
    if (toca){
      await K.put('revision', JSON.stringify({...(ult || {}), cuando: new Date().toISOString(), enCurso: true}));
      waitUntil(revisar(env).catch(e => K.put('revision', JSON.stringify({cuando: new Date().toISOString(), error: String(e.message || e)}))));
    }
    /* las visitas a la web solo ponen en marcha la revisión; el recuento de apuntados (lee todo el almacén) solo con ?ver=1 */
    if (!u.searchParams.has('ver')) return json({revisando: toca});
    const subs = await suscripciones(env);
    const porEstacion = Object.fromEntries(ESTACIONES.map(s => [s.id, subs.filter(x => x.estaciones?.includes(s.id)).length]));
    const envios = ((await K.get('cola', 'json')) || []).map(({faltan, texto, ...x}) => ({...x, faltan: faltan.length}));
    return json({revisando: toca, ultima: ult, envios, apuntados: {total: subs.length, porEstacion}});
  } catch (e) { return json({error: String(e.message || e)}, 503); }
}
