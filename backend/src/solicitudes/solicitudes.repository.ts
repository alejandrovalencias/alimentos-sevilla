import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estado } from '../common/catalogos';
import { FiltrosSolicitudDto } from './dto/filtros-solicitud.dto';
import { Solicitud } from './solicitud.entity';

@Injectable()
export class SolicitudesRepository {
  constructor(@InjectRepository(Solicitud) private readonly repo: Repository<Solicitud>) {}

  /** Página de solicitudes filtradas (más recientes primero) y el total que cumple los filtros. */
  listar(filtros: FiltrosSolicitudDto): Promise<[Solicitud[], number]> {
    const q = this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.creadoPor', 'u')
      .orderBy('s.createdAt', 'DESC')
      .addOrderBy('s.codigo', 'DESC')
      .skip((filtros.pagina - 1) * filtros.porPagina)
      .take(filtros.porPagina);
    if (filtros.estado) q.andWhere('s.estado = :estado', { estado: filtros.estado });
    if (filtros.prioridad) q.andWhere('s.prioridad = :prioridad', { prioridad: filtros.prioridad });
    if (filtros.area) q.andWhere('s.area = :area', { area: filtros.area });
    return q.getManyAndCount();
  }

  async contarIndicadores(): Promise<{ total: number; pendientes: number }> {
    const [total, pendientes] = await Promise.all([
      this.repo.count(),
      this.repo.count({ where: { estado: Estado.Pendiente } }),
    ]);
    return { total, pendientes };
  }

  /** Solicitud con creador y notificaciones (más recientes primero). */
  buscarPorId(id: string): Promise<Solicitud | null> {
    return this.repo
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.creadoPor', 'u')
      .leftJoinAndSelect('s.notificaciones', 'n')
      .where('s.id = :id', { id })
      .orderBy('n.createdAt', 'DESC')
      .getOne();
  }

  crear(datos: Pick<Solicitud, 'titulo' | 'descripcion' | 'area' | 'prioridad' | 'creadoPorId'>): Promise<Solicitud> {
    return this.repo.save(this.repo.create(datos));
  }

  async actualizar(id: string, cambios: Partial<Pick<Solicitud, 'titulo' | 'descripcion' | 'area' | 'prioridad' | 'estado'>>): Promise<void> {
    await this.repo.update({ id }, cambios);
  }

  /** Devuelve true si eliminó la fila (análisis y notificaciones caen en cascada). */
  async eliminar(id: string): Promise<boolean> {
    const r = await this.repo.delete({ id });
    return (r.affected ?? 0) > 0;
  }
}
