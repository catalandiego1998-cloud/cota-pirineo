// Clave pública del servidor para que el móvil pueda suscribirse a los avisos.
import { vapid, json } from '../../../lib/avisos.js';
export async function onRequestGet({ env }){
  try { return json({publicKey: (await vapid(env)).publicKey}); }
  catch (e) { return json({error: String(e.message || e)}, 503); }
}
