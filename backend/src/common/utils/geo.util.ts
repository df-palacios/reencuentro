/**
 * Distancia en kilometros entre dos coordenadas usando la formula de Haversine.
 * Suficiente para el radio de busqueda del prototipo (no requiere extensiones
 * geoespaciales de MySQL).
 */
export function distanciaKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = gradARad(lat2 - lat1);
  const dLng = gradARad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(gradARad(lat1)) *
      Math.cos(gradARad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function gradARad(grados: number): number {
  return (grados * Math.PI) / 180;
}

/**
 * Similitud simple de texto por superposicion de palabras (0 a 1).
 * No pretende ser NLP: es un desempate util para ordenar sugerencias.
 */
export function similitudTexto(a?: string, b?: string): number {
  if (!a || !b) return 0;
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/\W+/)
      .filter((w) => w.length > 2);
  const setA = new Set(norm(a));
  const setB = new Set(norm(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let interseccion = 0;
  for (const w of setA) if (setB.has(w)) interseccion++;
  return interseccion / Math.max(setA.size, setB.size);
}
