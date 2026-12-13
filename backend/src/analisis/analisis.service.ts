import { Inject, Injectable } from '@nestjs/common';
import { AnalisisIa } from './analisis.entity';
import { AnalisisRepository } from './analisis.repository';
import { ANALISIS_PROVIDER } from './providers/analisis-provider';
import type { AnalisisProvider } from './providers/analisis-provider';
import { validarAnalisis } from './validar-analisis';

@Injectable()
export class AnalisisService {
  constructor(
    @Inject(ANALISIS_PROVIDER) private readonly provider: AnalisisProvider,
    private readonly repo: AnalisisRepository,
  ) {}

  /** Genera la sugerencia, la valida y la guarda. Nunca modifica la solicitud. */
  async generarYGuardar(solicitudId: string, titulo: string, descripcion: string): Promise<AnalisisIa> {
    const r = validarAnalisis(await this.provider.analizar(titulo, descripcion));
    return this.repo.crear({
      solicitudId,
      categoria: r.categoria,
      area: r.area,
      prioridad: r.prioridad,
      impacto: r.impacto,
      accionRecomendada: r.accion_recomendada,
      origen: this.provider.origen,
      modelo: this.provider.modelo,
    });
  }

  ultimoDe(solicitudId: string): Promise<AnalisisIa | null> {
    return this.repo.ultimoDe(solicitudId);
  }
}
