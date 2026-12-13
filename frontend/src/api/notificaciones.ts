import type { NotificacionListado, Pagina, ResultadoNotificacion } from '../types';
import { api } from './client';

export async function listarNotificaciones(
  resultado: ResultadoNotificacion | undefined,
  pagina: number,
  porPagina: number,
): Promise<Pagina<NotificacionListado>> {
  return (await api.get<Pagina<NotificacionListado>>('/notificaciones', { params: { resultado, pagina, porPagina } })).data;
}

export async function obtenerIndicadoresNotificaciones(): Promise<{ total: number; enviadas: number; fallidas: number }> {
  return (await api.get<{ total: number; enviadas: number; fallidas: number }>('/notificaciones/indicadores')).data;
}
