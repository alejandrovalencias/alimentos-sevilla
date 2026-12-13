import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialModule } from '../historial/historial.module';
import { SolicitudesModule } from '../solicitudes/solicitudes.module';
import { Notificacion } from './notificacion.entity';
import { NOTIFICACIONES_CLIENT, NotificacionesClient } from './notificaciones.client';
import { NotificacionesController } from './notificaciones.controller';
import { NotificacionesConsultaController } from './notificaciones-consulta.controller';
import { NotificacionesConsultaService } from './notificaciones-consulta.service';
import { NotificacionesRepository } from './notificaciones.repository';
import { NotificacionesService } from './notificaciones.service';

@Module({
  imports: [TypeOrmModule.forFeature([Notificacion]), SolicitudesModule, HistorialModule],
  controllers: [NotificacionesController, NotificacionesConsultaController],
  providers: [
    NotificacionesRepository,
    NotificacionesService,
    NotificacionesConsultaService,
    {
      provide: NOTIFICACIONES_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new NotificacionesClient(config.get<string>('NOTIFICACIONES_URL', 'http://127.0.0.1:4001')),
    },
  ],
})
export class NotificacionesModule {}
