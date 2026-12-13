import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../common/base.entity';
import { Rol } from '../common/catalogos';

@Entity('usuarios')
export class Usuario extends BaseEntity {
  @Column({ type: 'varchar', length: 160, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 120 })
  nombre!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 100, select: false })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 20, default: Rol.Usuario })
  rol!: Rol;
}
