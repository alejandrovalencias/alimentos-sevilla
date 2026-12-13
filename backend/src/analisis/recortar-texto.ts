/** Máximo de caracteres del impacto del análisis. */
export const MAX_IMPACTO = 50;
/** Máximo de caracteres de la acción recomendada (frases completas, sin quedar cortada). */
export const MAX_ACCION = 400;

/**
 * Recorta un texto a `max` caracteres sin partir palabras: corta en la última palabra
 * completa, quita la puntuación colgante y añade "…". Si cabe, lo devuelve sin cambios.
 */
export function recortarTexto(texto: string, max: number): string {
  const t = texto.trim();
  if (t.length <= max) return t;
  let corte = t.slice(0, max - 1);
  const siguiente = t.charAt(max - 1);
  // Si la palabra no terminó justo en el límite, volver al último espacio.
  if (!/[\s,;:.]/.test(siguiente)) {
    const espacio = corte.lastIndexOf(' ');
    if (espacio > 0) corte = corte.slice(0, espacio);
  }
  corte = corte.replace(/[\s,;:.\-–]+$/, '');
  return `${corte || t.slice(0, max - 1)}…`;
}
