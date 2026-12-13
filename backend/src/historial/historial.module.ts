import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialSolicitud } from './historial.entity';
import { HistorialRepository } from './historial.repository';
import { HistorialService } from './historial.service';

@Module({
  imports: [TypeOrmModule.forFeature([HistorialSolicitud])],
  providers: [HistorialRepository, HistorialService],
  exports: [HistorialService],
})
export class HistorialModule {}
