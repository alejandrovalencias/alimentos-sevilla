import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { resolve } from 'path';
import { dbOptions } from './config/db-options';
import { AuthModule } from './auth/auth.module';
import { SolicitudesModule } from './solicitudes/solicitudes.module';
import { NotificacionesModule } from './notificaciones/notificaciones.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [resolve(__dirname, '../../.env'), resolve(__dirname, '../.env')],
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({ ...dbOptions(), migrations: [] }),
    }),
    AuthModule,
    SolicitudesModule,
    NotificacionesModule,
  ],
})
export class AppModule {}
