// Incidencias de tráfico en los accesos a las estaciones, desde el Punto de Acceso Nacional (nap.dgt.es):
// - Aragón: fichero DATEX II de la DGT (solo tramos de la provincia de Huesca).
// - Cataluña: fichero DATEX II del Servei Català de Trànsit (SCT), que publica la DGT en el mismo portal.
// Se guarda 10 minutos en caché.
const FEED = 'https://nap.dgt.es/datex2/v3/dgt/SituationPublication/datex2_v37.xml';
const FEED_SCT = 'https://nap.dgt.es/datex2/sct/SituationPublication/all/content.xml';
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

/* Cataluña: carreteras de acceso y posición de cada estación; se cuentan las incidencias de esas carreteras
   a menos de 45 km de la estación, y cualquier incidencia a menos de 15 km */
export const ACCESOS_CAT = {
  baqueira: {lat: 42.699, lon: 0.947, vias: ['C-28', 'N-230', 'C-13']},
  boitaull: {lat: 42.478, lon: 0.871, vias: ['N-230', 'N-260', 'L-500']},
  espot: {lat: 42.551, lon: 1.081, vias: ['C-13', 'LV-5004', 'C-28']},
  portaine: {lat: 42.428, lon: 1.212, vias: ['C-13', 'LV-5106']},
  masella: {lat: 42.351, lon: 1.902, vias: ['C-16', 'N-260', 'N-152', 'GIV-4033']},
  lamolina: {lat: 42.344, lon: 1.956, vias: ['N-152', 'C-16', 'N-260', 'GIV-4033']},
  vallter: {lat: 42.427, lon: 2.265, vias: ['C-38', 'C-26', 'N-260', 'C-17', 'GIV-5264']},
  nuria: {lat: 42.398, lon: 2.156, vias: ['N-260', 'N-152', 'C-17', 'C-26']},
  portdelcomte: {lat: 42.173, lon: 1.562, vias: ['C-26', 'C-462', 'LV-4241', 'C-55']},
  /* Andorra: dentro del país no hay datos abiertos (Mobilitat); se mira el acceso desde España por La Seu d'Urgell */
  grandvalira: {lat: 42.578, lon: 1.668, vias: ['N-145', 'N-260', 'C-14']},
  palarinsal: {lat: 42.548, lon: 1.487, vias: ['N-145', 'N-260', 'C-14']},
  ordinoarcalis: {lat: 42.630, lon: 1.497, vias: ['N-145', 'N-260', 'C-14']}
};
const km = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * 6371; };
const TIPO_SCT = {MaintenanceWorks: 'Obras', ConstructionWorks: 'Obras', PoorEnvironmentConditions: 'Meteorología adversa', AbnormalTraffic: 'Tráfico denso',
  VehicleObstruction: 'Vehículo detenido', Accident: 'Accidente', WeatherRelatedRoadConditions: 'Estado de la calzada', NonWeatherRelatedRoadConditions: 'Estado de la calzada',
  NetworkManagement: 'Regulación del tráfico', RoadOrCarriagewayOrLaneManagement: 'Regulación del tráfico', WinterDrivingManagement: 'Vialidad invernal',
  RoadsideAssistance: 'Asistencia en carretera', EnvironmentalObstruction: 'Obstáculo natural', Obstruction: 'Obstáculo en la calzada', GeneralObstruction: 'Obstáculo en la calzada',
  InfrastructureDamageObstruction: 'Daños en la vía', Activities: 'Evento', DisturbanceActivity: 'Evento', PublicEvent: 'Evento'};
const titulo = t => t ? t.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(D|L)'/g, m => m.toLowerCase()).replace(/\b(De|Del|La|Les|Els|El|I)\b/g, m => m.toLowerCase()).replace(/^./, c => c.toUpperCase()) : null;

/* un registro del fichero del SCT (DATEX II 1.0) */
export function parseSct(b){
  const road = tag(b, 'roadNumber');
  const lat = Number(tag(b, 'latitude')), lon = Number(tag(b, 'longitude'));
  if (!road || !isFinite(lat) || !isFinite(lon)) return null;
  const est = Object.entries(ACCESOS_CAT).filter(([, a]) => { const d = km(a.lat, a.lon, lat, lon); return d <= 15 || (d <= 45 && a.vias.includes(road)); }).map(([id]) => id);
  if (!est.length) return null;
  const tipo = (b.match(/xsi:type="[\w]+:(\w+)"/) || [])[1];
  const codes = ['effectOnRoadLayout', 'roadOrCarriagewayOrLaneManagementType', 'winterEquipmentManagementType', 'poorEnvironmentType', 'environmentalObstructionType',
    'weatherRelatedRoadConditionType', 'nonWeatherRelatedRoadConditionType', 'roadMaintenanceType', 'obstructionType', 'vehicleObstructionType']
    .flatMap(t => tags(b, t)).filter(c => c && c !== 'other');
  const cortada = tag(b, 'impactOnTraffic') === 'impossible';
  if (cortada) codes.unshift('roadClosed');
  const kms = tags(b, 'referencePointDistance').map(v => Number(v) / 1000).filter(isFinite).sort((x, y) => x - y);
  const f = k => k.toFixed(1).replace('.', ',');
  let det = [...new Set(codes.map(c => DETALLE[c]).filter(Boolean))];
  if (det.includes('carretera cortada')){
    const desvio = codes.includes('lanesDeviated');
    det = det.filter(d => !['carretera cortada', 'calzada cortada', 'carril cortado', 'desvío de carriles'].includes(d));
    det.unshift(desvio ? 'cortada, con desvío' : 'carretera cortada');
  }
  const pueblo = [...b.matchAll(/<[\w]+:value>([^<]*)<\/[\w]+:value>\s*<\/[\w]+:descriptor>\s*<[\w]+:tpegDescriptorType>townName</g)].map(m => m[1].trim())[0];
  return {
    via: road, tipo: TIPO_SCT[tipo] || 'Incidencia', detalle: det.join(', '),
    grave: codes.some(c => GRAVE.includes(c) || /snow|ice|chain|frost|avalanche/i.test(c)),
    pk: kms.length ? (kms.at(-1) - kms[0] > 0.05 ? `km ${f(kms[0])} a ${f(kms.at(-1))}` : `km ${f(kms[0])}`) : null,
    municipio: titulo(pueblo), desde: tag(b, 'overallStartTime'), est
  };
}
async function leerSct(){
  const r = await fetch(FEED_SCT, {headers: {'User-Agent': 'CotaPirineo/1.0 (+https://cotapirineo.com)'}, signal: AbortSignal.timeout(10000)});
  if (!r.ok) throw new Error('SCT HTTP ' + r.status);
  const t = await r.text();
  return t.split(/<[\w]+:situationRecord /).slice(1).map(x => parseSct(x.split(/<\/[\w]+:situationRecord>/)[0])).filter(Boolean);
}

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
  roadworks: 'obras', objectOnTheRoad: 'objeto en la calzada',
  denseFog: 'niebla densa', resurfacingWork: 'asfaltado', repairWork: 'reparaciones', clearingAction: 'limpieza de la calzada', brokenDownVehicle: 'vehículo averiado',
  blackIce: 'placas de hielo', snowDrifts: 'ventisqueros', freezingRain: 'lluvia helada', heavySnowfall: 'nevada intensa', laneClosed: 'carril cortado'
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
    desde: tag(b, 'overallStartTime'),
    est: Object.keys(ACCESOS).filter(id => ACCESOS[id].includes(road))
  };
}
export function parseBlock(b){
  return b.split('<sit:situationRecord ').slice(1).map(parseRecord).filter(Boolean);
}

export async function onRequestGet(ctx){
  const cache = caches.default, key = new Request(new URL('/api/carreteras', ctx.request.url).toString());
  const hit = await cache.match(key); if (hit) return hit;
  const out = {leido: new Date().toISOString(), fuente: 'DGT y Servei Català de Trànsit, Punto de Acceso Nacional (DATEX II)',
    accesos: {...ACCESOS, ...Object.fromEntries(Object.entries(ACCESOS_CAT).map(([id, a]) => [id, a.vias]))}, incidencias: [], error: null, errorCat: null};
  const cat = leerSct().catch(e => { out.errorCat = String(e.message || e); return []; });
  try {
    const r = await fetch(FEED, {headers: {'User-Agent': 'CotaPirineo/1.0 (+https://cotapirineo.com)'}, signal: AbortSignal.timeout(10000)});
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
  out.incidencias.push(...await cat);
  /* sin duplicados: misma vía, mismo punto y mismo detalle */
  const seen = new Set();
  out.incidencias = out.incidencias.filter(x => { const k = [x.via, x.pk, x.tipo, x.detalle, x.municipio].join('|'); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (b.grave - a.grave) || a.via.localeCompare(b.via));
  const res = new Response(JSON.stringify(out), {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=${TTL}`, 'Access-Control-Allow-Origin': '*'}});
  if (!out.error && !out.errorCat) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
