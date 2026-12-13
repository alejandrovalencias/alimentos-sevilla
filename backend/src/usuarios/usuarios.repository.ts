import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity';

@Injectable()
export class UsuariosRepository {
  constructor(@InjectRepository(Usuario) private readonly repo: Repository<Usuario>) {}

  /** Incluye passwordHash (columna con select: false) solo para autenticar. */
  findByEmailConHash(email: string): Promise<Usuario | null> {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('LOWER(u.email) = LOWER(:email)', { email })
      .getOne();
  }

  findById(id: string): Promise<Usuario | null> {
    return this.repo.findOne({ where: { id } });
  }

  async existeEmail(email: string): Promise<boolean> {
    return (await this.repo.createQueryBuilder('u').where('LOWER(u.email) = LOWER(:email)', { email }).getCount()) > 0;
  }

  crear(datos: Pick<Usuario, 'email' | 'nombre' | 'passwordHash' | 'rol'>): Promise<Usuario> {
    return this.repo.save(this.repo.create(datos));
  }

  /** Reemplaza el hash de la contraseña. Devuelve false si el usuario no existe. */
  async actualizarPassword(id: string, passwordHash: string): Promise<boolean> {
    const r = await this.repo.update({ id }, { passwordHash });
    return (r.affected ?? 0) > 0;
  }

  /** Todos los usuarios (sin hash: la columna tiene select: false), por nombre. */
  listar(): Promise<Usuario[]> {
    return this.repo.find({ order: { nombre: 'ASC' } });
  }
}
