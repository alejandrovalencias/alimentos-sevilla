import { Injectable, Logger } from '@nestjs/common';
import { CambiosHistorial } from './historial.entity';
import { HistorialRepository, NuevaEntrada } from './historial.repository';

export interface EntradaHistorialRespuesta {
  id: string;
  accion: string;
  codigo: string;
  usuario: { id: string; nombre: string } | null;
  cambios: CambiosHistorial | null;
  detalle: string | null;
  createdAt: Date;
}

/** Compara antes/después y devuelve solo los campos que cambiaron. */
export function diferencias(antes: Record<string, unknown>, despues: Record<string, unknown>): CambiosHistorial {
  const cambios: CambiosHistorial = {};
  for (const [campo, nuevo] of Object.entries(despues)) {
    if (nuevo !== undefined && antes[campo] !== nuevo) cambios[campo] = { antes: antes[campo] ?? null, despues: nuevo };
  }
  return cambios;
}

@Injectable()
export class HistorialService {
  private readonly logger = new Logger(HistorialService.name);

  constructor(private readonly repo: HistorialRepository) {}

  /** Registra una entrada de auditoría. Un fallo aquí se registra en el log y no rompe la operación principal. */
  async registrar(e: NuevaEntrada): Promise<void> {
    try {
      await this.repo.registrar(e);
    } catch (err) {
      this.logger.error(`No se pudo registrar el historial (${e.accion} ${e.codigo}): ${err instanceof Error ? err.message : 'error'}`);
    }
  }

  async listarDe(solicitudId: string): Promise<EntradaHistorialRespuesta[]> {
    return (await this.repo.listarDe(solicitudId)).map((h) => ({
      id: h.id,
      accion: h.accion,
      codigo: h.codigo,
      usuario: h.usuario ? { id: h.usuario.id, nombre: h.usuario.nombre } : null,
      cambios: h.cambios,
      detalle: h.detalle,
      createdAt: h.createdAt,
    }));
  }
}
