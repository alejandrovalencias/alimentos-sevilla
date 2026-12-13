import { Inject, Injectable, Logger } from '@nestjs/common';
import { AnalisisIa } from './analisis.entity';
import { AnalisisRepository } from './analisis.repository';
import { ANALISIS_PROVIDER, ANALISIS_RESPALDO } from './providers/analisis-provider';
import type { AnalisisProvider, ResultadoAnalisis } from './providers/analisis-provider';
import { validarAnalisis } from './validar-analisis';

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
      r = validarAnalisis(await this.provider.analizar(titulo, descripcion));
    } catch (e) {
      if (this.provider === this.respaldo || this.provider.origen === this.respaldo.origen) throw e;
      this.logger.warn(`Análisis con ${this.provider.origen} falló (${e instanceof Error ? e.message : 'error'}); se usa el simulado`);
      usado = this.respaldo;
      r = validarAnalisis(await this.respaldo.analizar(titulo, descripcion));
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

  ultimoDe(solicitudId: string): Promise<AnalisisIa | null> {
    return this.repo.ultimoDe(solicitudId);
  }
}
