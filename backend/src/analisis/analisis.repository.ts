import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalisisIa } from './analisis.entity';

@Injectable()
export class AnalisisRepository {
  constructor(@InjectRepository(AnalisisIa) private readonly repo: Repository<AnalisisIa>) {}

  crear(datos: Omit<AnalisisIa, 'id' | 'createdAt' | 'updatedAt' | 'solicitud'>): Promise<AnalisisIa> {
    return this.repo.save(this.repo.create(datos));
  }

  /** El análisis más reciente de una solicitud (se guarda historial). */
  ultimoDe(solicitudId: string): Promise<AnalisisIa | null> {
    return this.repo.findOne({ where: { solicitudId }, order: { createdAt: 'DESC' } });
  }
}
