import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsuariosRepository } from '../usuarios/usuarios.repository';
import { UsuarioSesion } from './usuario-actual.decorator';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosRepository,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<{ usuario: UsuarioSesion; token: string }> {
    const u = await this.usuarios.findByEmailConHash(email);
    // Mismo mensaje para email inexistente y contraseña errónea.
    if (!u || !(await bcrypt.compare(password, u.passwordHash))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const usuario = { id: u.id, email: u.email, nombre: u.nombre, rol: u.rol };
    const token = await this.jwt.signAsync({ sub: u.id, email: u.email, nombre: u.nombre, rol: u.rol });
    return { usuario, token };
  }
}
