import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notificacion } from './notificacion.entity';

@Injectable()
export class NotificacionesRepository {
  constructor(@InjectRepository(Notificacion) private readonly repo: Repository<Notificacion>) {}

  registrar(datos: Pick<Notificacion, 'solicitudId' | 'resultado' | 'idExterno' | 'detalleError'>): Promise<Notificacion> {
    return this.repo.save(this.repo.create(datos));
  }
}
