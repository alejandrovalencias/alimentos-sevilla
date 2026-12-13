import { AREAS, CATEGORIAS, PRIORIDADES } from '../common/catalogos';
import { ResultadoAnalisis } from './providers/analisis-provider';
import { MAX_TEXTO_ANALISIS } from './recortar-texto';

export class AnalisisInvalidoError extends Error {
  constructor(motivo: string) {
    super(`Análisis inválido: ${motivo}`);
    this.name = 'AnalisisInvalidoError';
  }
}

function texto(o: Record<string, unknown>, campo: string, max: number): string {
  const v = o[campo];
  if (typeof v !== 'string' || v.trim().length === 0) {
    throw new AnalisisInvalidoError(`${campo} debe ser texto no vacío`);
  }
  if (v.trim().length > max) throw new AnalisisInvalidoError(`${campo} supera ${max} caracteres`);
  return v.trim();
}

function enCatalogo<T extends string>(o: Record<string, unknown>, campo: string, valores: readonly T[]): T {
  const v = o[campo];
  if (!valores.includes(v as T)) throw new AnalisisInvalidoError(`${campo} fuera de catálogo`);
  return v as T;
}

/**
 * Valida estructura y valores de un análisis (simulado o de un modelo real)
 * antes de guardarlo. Devuelve solo las 5 claves esperadas.
 */
export function validarAnalisis(x: unknown): ResultadoAnalisis {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) {
    throw new AnalisisInvalidoError('no es un objeto');
  }
  const o = x as Record<string, unknown>;
  return {
    categoria: enCatalogo(o, 'categoria', CATEGORIAS),
    area: enCatalogo(o, 'area', AREAS),
    prioridad: enCatalogo(o, 'prioridad', PRIORIDADES),
    impacto: texto(o, 'impacto', MAX_TEXTO_ANALISIS),
    accion_recomendada: texto(o, 'accion_recomendada', MAX_TEXTO_ANALISIS),
  };
}
