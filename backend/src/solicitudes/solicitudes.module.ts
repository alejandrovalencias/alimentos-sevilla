import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalisisModule } from '../analisis/analisis.module';
import { HistorialModule } from '../historial/historial.module';
import { Solicitud } from './solicitud.entity';
import { SolicitudesController } from './solicitudes.controller';
import { SolicitudesRepository } from './solicitudes.repository';
import { SolicitudesService } from './solicitudes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Solicitud]), AnalisisModule, HistorialModule],
  controllers: [SolicitudesController],
  providers: [SolicitudesRepository, SolicitudesService],
  exports: [SolicitudesService],
})
export class SolicitudesModule {}
