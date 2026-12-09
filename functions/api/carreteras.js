// Incidencias de tráfico en los accesos a las estaciones, desde el fichero público DATEX II de la DGT
// (Punto de Acceso Nacional, nap.dgt.es). Se lee en trozos y se guarda 10 minutos en caché.
const FEED = 'https://nap.dgt.es/datex2/v3/dgt/SituationPublication/datex2_v37.xml';
const TTL = 600;

/* carreteras de acceso de cada estación (solo tramos en la provincia de Huesca) */
export const ACCESOS = {
  astun: ['N-330', 'N-330a', 'A-23'],
  candanchu: ['N-330', 'N-330a', 'A-23'],
  formigal: ['A-136', 'N-260', 'A-23'],
  panticosa: ['A-136', 'A-2606', 'N-260', 'A-23'],
  cerler: ['A-139', 'N-260', 'N-123']
};
const ROADS = new Set(Object.values(ACCESOS).flat());

const CAUSA = {
  roadMaintenance: 'Obras', vehicleObstruction: 'Vehículo detenido', abnormalTraffic: 'Tráfico denso', obstruction: 'Obstáculo en la calzada',
  accident: 'Accidente', poorEnvironment: 'Meteorología adversa', environmentalObstruction: 'Obstáculo natural', infrastructureDamageObstruction: 'Daños en la vía',
  roadOrCarriagewayOrLaneManagement: 'Regulación del tráfico', winterDrivingManagement: 'Vialidad invernal'
};
const DETALLE = {
  roadClosed: 'carretera cortada', carriagewayClosures: 'calzada cortada', laneClosures: 'carril cortado', singleAlternateLineTraffic: 'paso alternativo',
  narrowLanes: 'carriles estrechos', intermittentShortTermClosures: 'cortes intermitentes', lanesDeviated: 'desvío de carriles', newRoadworksLayout: 'cambio de trazado por obras',
  useSnowChainsOrTyres: 'cadenas o neumáticos de invierno obligatorios', snowChainsMandatory: 'cadenas obligatorias', winterTyresMandatory: 'neumáticos de invierno obligatorios',
  fog: 'niebla', visibilityReduced: 'visibilidad reducida', frost: 'hielo', snowfall: 'nevando', rockfalls: 'desprendimientos', flooding: 'inundación',
  avalanches: 'aludes', iceOnRoad: 'hielo en la calzada', snowOnTheRoad: 'nieve en la calzada', looseSnowOnRoad: 'nieve en la calzada', strongWinds: 'viento fuerte',
  roadworks: 'obras', objectOnTheRoad: 'objeto en la calzada'
};
/* gravedad para ordenar: corte y cadenas primero */
const GRAVE = ['roadClosed', 'carriagewayClosures', 'snowChainsMandatory', 'useSnowChainsOrTyres', 'winterTyresMandatory', 'avalanches', 'snowfall', 'iceOnRoad', 'snowOnTheRoad'];

const tag = (b, t) => { const m = b.match(new RegExp('<[\\w]+:' + t + '>([^<]*)<')); return m ? m[1].trim() : null; };
const tags = (b, t) => [...b.matchAll(new RegExp('<[\\w]+:' + t + '>([^<]*)<', 'g'))].map(m => m[1].trim());

/* una situación puede tener varios registros en sitios distintos: se lee cada registro por separado */
export function parseRecord(b){
  const road = tag(b, 'roadName');
  if (!road || !ROADS.has(road) || tag(b, 'province') !== 'Huesca') return null;
  const codes = ['roadOrCarriagewayOrLaneManagementType', 'winterEquipmentManagementType', 'poorEnvironmentType', 'environmentalObstructionType',
    'weatherRelatedRoadConditionType', 'nonWeatherRelatedRoadConditionType', 'roadMaintenanceType', 'obstructionType']
    .flatMap(t => tags(b, t)).filter(c => c && c !== 'other');
  const causa = tag(b, 'causeType');
  const kms = tags(b, 'kilometerPoint').map(Number).filter(isFinite).sort((x, y) => x - y);
  const f = k => k.toFixed(1).replace('.', ',');
  const det = [...new Set(codes.map(c => DETALLE[c]).filter(Boolean))];
  return {
    via: road,
    tipo: CAUSA[causa] || 'Incidencia',
    detalle: det.join(', '),
    grave: codes.some(c => GRAVE.includes(c)),
    pk: kms.length ? (kms.at(-1) - kms[0] > 0.05 ? `km ${f(kms[0])} a ${f(kms.at(-1))}` : `km ${f(kms[0])}`) : null,
    municipio: tag(b, 'municipality'),
    desde: tag(b, 'overallStartTime')
  };
}
export function parseBlock(b){
  return b.split('<sit:situationRecord ').slice(1).map(parseRecord).filter(Boolean);
}

export async function onRequestGet(ctx){
  const cache = caches.default, key = new Request(new URL('/api/carreteras', ctx.request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  const out = {leido: new Date().toISOString(), fuente: 'DGT, Punto de Acceso Nacional (DATEX II)', accesos: ACCESOS, incidencias: [], error: null};
  try {
    const r = await fetch(FEED, {headers: {'User-Agent': 'CotaPirineo/1.0 (+https://cotapirineo.pages.dev)'}});
    if (!r.ok || !r.body) throw new Error('HTTP ' + r.status);
    const reader = r.body.getReader(), dec = new TextDecoder();
    const END = '</sit:situation>', START = '<sit:situation ';
    let buf = '';
    /* solo se recortan las situaciones que mencionan Huesca: así el trabajo es mínimo aunque el fichero pese varios MB */
    for (;;){
      const {done, value} = await reader.read();
      if (value) buf += dec.decode(value, {stream: !done});
      let pos = 0;
      for (;;){
        const h = buf.indexOf('Huesca', pos); if (h < 0) break;
        const e = buf.indexOf(END, h); if (e < 0) break;
        const s0 = buf.lastIndexOf(START, h);
        out.incidencias.push(...parseBlock(buf.slice(s0 < 0 ? pos : s0, e)));
        pos = e + END.length;
      }
      const last = buf.lastIndexOf(END);
      buf = buf.slice(Math.max(pos, last < 0 ? 0 : last + END.length));
      if (done) break;
    }
  } catch (e) { out.error = String(e.message || e); }
  /* sin duplicados: misma vía, mismo punto y mismo detalle */
  const seen = new Set();
  out.incidencias = out.incidencias.filter(x => { const k = [x.via, x.pk, x.tipo, x.detalle].join('|'); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (b.grave - a.grave) || a.via.localeCompare(b.via));
  const res = new Response(JSON.stringify(out), {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${TTL}`, 'Access-Control-Allow-Origin': '*'}});
  if (!out.error) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
