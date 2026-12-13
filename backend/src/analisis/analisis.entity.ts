import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../common/base.entity';
import { Area, Categoria, Prioridad } from '../common/catalogos';
import { Solicitud } from '../solicitudes/solicitud.entity';

export type OrigenAnalisis = 'simulado' | 'openai';

@Entity('analisis_ia')
export class AnalisisIa extends BaseEntity {
  @Column({ name: 'solicitud_id', type: 'uuid' })
  solicitudId!: string;

  @ManyToOne(() => Solicitud, (s) => s.analisis, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'solicitud_id' })
  solicitud?: Solicitud;

  @Column({ type: 'enum', enum: Categoria, enumName: 'categoria_enum' })
  categoria!: Categoria;

  @Column({ type: 'enum', enum: Area, enumName: 'area_enum' })
  area!: Area;

  @Column({ type: 'enum', enum: Prioridad, enumName: 'prioridad_enum' })
  prioridad!: Prioridad;

  @Column({ type: 'varchar', length: 120 })
  impacto!: string;

  @Column({ name: 'accion_recomendada', type: 'varchar', length: 400 })
  accionRecomendada!: string;

  @Column({ type: 'varchar', length: 20 })
  origen!: OrigenAnalisis;

  @Column({ type: 'varchar', length: 80, nullable: true })
  modelo!: string | null;
}
