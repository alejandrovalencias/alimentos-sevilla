import { Area, Categoria, Prioridad } from '../../common/catalogos';
import { OrigenAnalisis } from '../analisis.entity';

/** Objeto que exige el enunciado (nombres de campo en snake_case). */
export interface ResultadoAnalisis {
  categoria: Categoria;
  area: Area;
  prioridad: Prioridad;
  impacto: string;
  accion_recomendada: string;
}

export const ANALISIS_PROVIDER = Symbol('ANALISIS_PROVIDER');
export const ANALISIS_RESPALDO = Symbol('ANALISIS_RESPALDO');

/** Punto de extensión: simulado (por defecto) u OpenAI (Parte 2). */
export interface AnalisisProvider {
  readonly origen: OrigenAnalisis;
  readonly modelo: string | null;
  analizar(titulo: string, descripcion: string): Promise<ResultadoAnalisis>;
}
