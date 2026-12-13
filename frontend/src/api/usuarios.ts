import type { NuevoUsuario, UsuarioListado } from '../types';
import { api } from './client';

export async function listarUsuarios(): Promise<UsuarioListado[]> {
  return (await api.get<UsuarioListado[]>('/usuarios')).data;
}

export async function crearUsuario(d: NuevoUsuario): Promise<UsuarioListado> {
  return (await api.post<UsuarioListado>('/usuarios', d)).data;
}

export async function cambiarPassword(id: string, password: string): Promise<void> {
  await api.patch(`/usuarios/${id}/password`, { password });
}
