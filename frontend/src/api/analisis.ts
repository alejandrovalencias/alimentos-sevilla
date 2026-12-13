import { api } from './client';

export interface ModoIA {
  modo: 'openai' | 'simulado';
  modelo: string | null;
}

export async function obtenerModoIA(): Promise<ModoIA> {
  return (await api.get<ModoIA>('/analisis/modo')).data;
}
