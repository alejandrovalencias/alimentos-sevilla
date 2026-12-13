import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FiltrosNotificacionDto } from './dto/filtros-notificacion.dto';
import { Notificacion } from './notificacion.entity';

@Injectable()
export class NotificacionesRepository {
  constructor(@InjectRepository(Notificacion) private readonly repo: Repository<Notificacion>) {}

  registrar(datos: Pick<Notificacion, 'solicitudId' | 'resultado' | 'idExterno' | 'detalleError'>): Promise<Notificacion> {
    return this.repo.save(this.repo.create(datos));
  }

  /** Página de intentos guardados (más recientes primero) con su solicitud, y el total filtrado. */
  listar(filtros: FiltrosNotificacionDto): Promise<[Notificacion[], number]> {
    const q = this.repo
      .createQueryBuilder('n')
      .innerJoinAndSelect('n.solicitud', 's')
      .orderBy('n.createdAt', 'DESC')
      .addOrderBy('n.id', 'DESC')
      .skip((filtros.pagina - 1) * filtros.porPagina)
      .take(filtros.porPagina);
    if (filtros.resultado) q.andWhere('n.resultado = :resultado', { resultado: filtros.resultado });
    return q.getManyAndCount();
  }

  async contarIndicadores(): Promise<{ total: number; enviadas: number; fallidas: number }> {
    const [enviadas, fallidas] = await Promise.all([
      this.repo.count({ where: { resultado: 'enviada' } }),
      this.repo.count({ where: { resultado: 'fallida' } }),
    ]);
    return { total: enviadas + fallidas, enviadas, fallidas };
  }
}
