import type { Usuario } from '../types';
import { api } from './client';

export async function login(email: string, password: string): Promise<Usuario> {
  return (await api.post<{ usuario: Usuario }>('/auth/login', { email, password })).data.usuario;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function me(): Promise<Usuario> {
  return (await api.get<{ usuario: Usuario }>('/auth/me')).data.usuario;
}
