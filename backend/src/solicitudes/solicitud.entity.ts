import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../common/base.entity';
import { Area, Estado, Prioridad } from '../common/catalogos';
import { Usuario } from '../usuarios/usuario.entity';
import { AnalisisIa } from '../analisis/analisis.entity';
import { Notificacion } from '../notificaciones/notificacion.entity';

@Entity('solicitudes')
export class Solicitud extends BaseEntity {
  /** Código legible SOL-001, generado por la secuencia solicitud_codigo_seq. */
  @Column({
    type: 'varchar',
    length: 20,
    unique: true,
    insert: false,
    update: false,
    default: () =>
      "'SOL-' || lpad(nextval('solicitud_codigo_seq')::text, 3, '0')",
  })
  codigo!: string;

  @Column({ type: 'varchar', length: 120 })
  titulo!: string;

  @Column({ type: 'text' })
  descripcion!: string;

  @Column({ type: 'enum', enum: Area, enumName: 'area_enum' })
  area!: Area;

  @Column({
    type: 'enum',
    enum: Estado,
    enumName: 'estado_enum',
    default: Estado.Pendiente,
  })
  estado!: Estado;

  @Column({ type: 'enum', enum: Prioridad, enumName: 'prioridad_enum' })
  prioridad!: Prioridad;

  @Column({ name: 'creado_por_id', type: 'uuid' })
  creadoPorId!: string;

  @ManyToOne(() => Usuario, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'creado_por_id' })
  creadoPor?: Usuario;

  @OneToMany(() => AnalisisIa, (a) => a.solicitud)
  analisis?: AnalisisIa[];

  @OneToMany(() => Notificacion, (n) => n.solicitud)
  notificaciones?: Notificacion[];
}
