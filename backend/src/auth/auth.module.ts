import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Module({
  imports: [
    UsuariosModule,
    // Límite de intentos de login por IP (protección contra fuerza bruta). Solo se aplica en /auth/login.
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            name: 'login',
            limit: Number(config.get('LOGIN_MAX_INTENTOS', 5)),
            ttl: Number(config.get('LOGIN_VENTANA_SEG', 60)) * 1000,
          },
        ],
        errorMessage: 'Demasiados intentos de inicio de sesión. Espera un minuto e inténtalo de nuevo.',
      }),
    }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const secret = config.get<string>('JWT_SECRET');
        if (!secret) throw new Error('JWT_SECRET no está configurado');
        return {
          secret,
          signOptions: { expiresIn: config.get('JWT_EXPIRES_IN', '8h') },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AuthModule {}
