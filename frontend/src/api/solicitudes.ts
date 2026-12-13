import type { Analisis, DatosSolicitud, EntradaHistorial, Filtros, Pagina, Solicitud, SolicitudDetalle } from '../types';
import { api } from './client';

export async function listarSolicitudes(filtros: Filtros, pagina: number, porPagina: number): Promise<Pagina<Solicitud>> {
  return (await api.get<Pagina<Solicitud>>('/solicitudes', { params: { ...filtros, pagina, porPagina } })).data;
}

export async function obtenerIndicadores(): Promise<{ total: number; pendientes: number }> {
  return (await api.get<{ total: number; pendientes: number }>('/solicitudes/indicadores')).data;
}

export async function obtenerSolicitud(id: string): Promise<SolicitudDetalle> {
  return (await api.get<SolicitudDetalle>(`/solicitudes/${id}`)).data;
}

export async function crearSolicitud(d: DatosSolicitud): Promise<SolicitudDetalle> {
  return (await api.post<SolicitudDetalle>('/solicitudes', d)).data;
}

export async function actualizarSolicitud(id: string, d: Partial<DatosSolicitud>): Promise<Solicitud> {
  return (await api.patch<Solicitud>(`/solicitudes/${id}`, d)).data;
}

export async function eliminarSolicitud(id: string): Promise<void> {
  await api.delete(`/solicitudes/${id}`);
}

export async function reanalizar(id: string): Promise<Analisis> {
  return (await api.post<Analisis>(`/solicitudes/${id}/analisis`)).data;
}

export async function enviarNotificacion(id: string): Promise<{ id_externo: string; estado: string }> {
  return (await api.post<{ id_externo: string; estado: string }>(`/solicitudes/${id}/notificaciones`)).data;
}

export async function obtenerHistorial(id: string): Promise<EntradaHistorial[]> {
  return (await api.get<EntradaHistorial[]>(`/solicitudes/${id}/historial`)).data;
}
