import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Rol } from '../common/catalogos';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { Usuario } from './usuario.entity';
import { UsuariosRepository } from './usuarios.repository';

export interface UsuarioRespuesta {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
  createdAt: Date;
}

const aRespuesta = (u: Usuario): UsuarioRespuesta => ({ id: u.id, email: u.email, nombre: u.nombre, rol: u.rol, createdAt: u.createdAt });

@Injectable()
export class UsuariosService {
  constructor(private readonly repo: UsuariosRepository) {}

  async listar(): Promise<UsuarioRespuesta[]> {
    return (await this.repo.listar()).map(aRespuesta);
  }

  /** Crea un usuario con la contraseña cifrada (bcrypt). Email único sin distinguir mayúsculas. */
  async crear(dto: CrearUsuarioDto): Promise<UsuarioRespuesta> {
    if (await this.repo.existeEmail(dto.email)) throw new ConflictException('Ya existe un usuario con ese email');
    const u = await this.repo.crear({
      email: dto.email,
      nombre: dto.nombre,
      rol: dto.rol,
      passwordHash: await bcrypt.hash(dto.password, 10),
    });
    return aRespuesta(u);
  }
}
