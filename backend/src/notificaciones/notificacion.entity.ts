import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity';
import { Solicitud } from '../solicitudes/solicitud.entity';

export type ResultadoNotificacion = 'enviada' | 'fallida';

@Entity('notificaciones')
export class Notificacion extends BaseEntity {
  @Column({ name: 'solicitud_id', type: 'uuid' })
  solicitudId!: string;

  @ManyToOne(() => Solicitud, (s) => s.notificaciones, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'solicitud_id' })
  solicitud?: Solicitud;

  @Column({ type: 'varchar', length: 10 })
  resultado!: ResultadoNotificacion;

  @Column({ name: 'id_externo', type: 'varchar', length: 40, nullable: true })
  idExterno!: string | null;

  @Column({ name: 'detalle_error', type: 'varchar', length: 250, nullable: true })
  detalleError!: string | null;
}
