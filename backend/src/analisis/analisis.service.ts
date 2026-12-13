import { Inject, Injectable, Logger } from '@nestjs/common';
import { AnalisisIa } from './analisis.entity';
import { AnalisisRepository } from './analisis.repository';
import { ANALISIS_PROVIDER, ANALISIS_RESPALDO } from './providers/analisis-provider';
import type { AnalisisProvider, ResultadoAnalisis } from './providers/analisis-provider';
import { MAX_ACCION, MAX_IMPACTO, recortarTexto } from './recortar-texto';
import { validarAnalisis } from './validar-analisis';

/** Ajusta los textos libres al máximo permitido antes de validar (un modelo real puede pasarse). */
function ajustarTextos(x: unknown): unknown {
  if (typeof x !== 'object' || x === null) return x;
  const o = { ...(x as Record<string, unknown>) };
  const limites: Record<string, number> = { impacto: MAX_IMPACTO, accion_recomendada: MAX_ACCION };
  for (const [campo, max] of Object.entries(limites)) {
    if (typeof o[campo] === 'string') o[campo] = recortarTexto(o[campo] as string, max);
  }
  return o;
}

@Injectable()
export class AnalisisService {
  private readonly logger = new Logger(AnalisisService.name);

  constructor(
    @Inject(ANALISIS_PROVIDER) private readonly provider: AnalisisProvider,
    private readonly repo: AnalisisRepository,
    /** Proveedor simulado: respaldo si el principal (modelo real) falla o devuelve algo inválido. */
    @Inject(ANALISIS_RESPALDO) private readonly respaldo: AnalisisProvider,
  ) {}

  /** Genera la sugerencia, la valida y la guarda. Nunca modifica la solicitud. */
  async generarYGuardar(solicitudId: string, titulo: string, descripcion: string): Promise<AnalisisIa> {
    let usado = this.provider;
    let r: ResultadoAnalisis;
    try {
      r = validarAnalisis(ajustarTextos(await this.provider.analizar(titulo, descripcion)));
    } catch (e) {
      if (this.provider === this.respaldo || this.provider.origen === this.respaldo.origen) throw e;
      this.logger.warn(`Análisis con ${this.provider.origen} falló (${e instanceof Error ? e.message : 'error'}); se usa el simulado`);
      usado = this.respaldo;
      r = validarAnalisis(ajustarTextos(await this.respaldo.analizar(titulo, descripcion)));
    }
    return this.repo.crear({
      solicitudId,
      categoria: r.categoria,
      area: r.area,
      prioridad: r.prioridad,
      impacto: r.impacto,
      accionRecomendada: r.accion_recomendada,
      origen: usado.origen,
      modelo: usado.modelo,
    });
  }

  /** Modo de análisis activo (para mostrarlo en la interfaz). Nunca incluye la clave. */
  modo(): { modo: 'openai' | 'simulado'; modelo: string | null } {
    return { modo: this.provider.origen, modelo: this.provider.modelo };
  }

  ultimoDe(solicitudId: string): Promise<AnalisisIa | null> {
    return this.repo.ultimoDe(solicitudId);
  }
}
