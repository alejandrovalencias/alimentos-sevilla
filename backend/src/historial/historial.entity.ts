import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity';
import { Usuario } from '../usuarios/usuario.entity';

export type AccionHistorial =
  | 'creada'
  | 'actualizada'
  | 'eliminada'
  | 'analisis_regenerado'
  | 'notificacion_enviada'
  | 'notificacion_fallida';

/** Cambio de un campo: valor anterior y nuevo (antes = null en la creación). */
export type CambiosHistorial = Record<string, { antes: unknown; despues: unknown }>;

/**
 * Traza de auditoría de las solicitudes: quién hizo qué y cuándo.
 * Sin FK a solicitudes a propósito: la traza se conserva aunque la solicitud se elimine.
 */
@Entity('historial_solicitudes')
@Index('IDX_historial_solicitud', ['solicitudId', 'createdAt'])
export class HistorialSolicitud extends BaseEntity {
  @Column({ name: 'solicitud_id', type: 'uuid' })
  solicitudId!: string;

  /** Copia del código (SOL-xxx) para identificarla aunque ya no exista. */
  @Column({ type: 'varchar', length: 20 })
  codigo!: string;

  @Column({ type: 'varchar', length: 30 })
  accion!: AccionHistorial;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuarioId!: string;

  @ManyToOne(() => Usuario, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'usuario_id' })
  usuario?: Usuario;

  @Column({ type: 'jsonb', nullable: true })
  cambios!: CambiosHistorial | null;

  @Column({ type: 'varchar', length: 250, nullable: true })
  detalle!: string | null;
}
