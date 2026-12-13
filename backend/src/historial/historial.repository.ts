import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistorialSolicitud } from './historial.entity';

export type NuevaEntrada = Pick<HistorialSolicitud, 'solicitudId' | 'codigo' | 'accion' | 'usuarioId'> &
  Partial<Pick<HistorialSolicitud, 'cambios' | 'detalle'>>;

@Injectable()
export class HistorialRepository {
  constructor(@InjectRepository(HistorialSolicitud) private readonly repo: Repository<HistorialSolicitud>) {}

  registrar(e: NuevaEntrada): Promise<HistorialSolicitud> {
    return this.repo.save(this.repo.create({ cambios: null, detalle: null, ...e }));
  }

  /** Traza de una solicitud, más reciente primero, con el nombre del usuario. */
  listarDe(solicitudId: string): Promise<HistorialSolicitud[]> {
    return this.repo
      .createQueryBuilder('h')
      .leftJoinAndSelect('h.usuario', 'u')
      .where('h.solicitudId = :solicitudId', { solicitudId })
      .orderBy('h.createdAt', 'DESC')
      .addOrderBy('h.id', 'DESC')
      .getMany();
  }
}
