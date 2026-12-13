import axios, { AxiosError } from 'axios';

export const api = axios.create({ baseURL: '/api', withCredentials: true });

// Si la sesión expira en cualquier pantalla, volver al login.
api.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => {
    const url = error.config?.url ?? '';
    const esAuth = url.startsWith('/auth/');
    if (error.response?.status === 401 && !esAuth && window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export interface DetalleCampo {
  campo: string;
  mensajes: string[];
}

/** Mensaje legible a partir de un error de la API. */
export function mensajeError(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const msg = (e.response?.data as { message?: unknown } | undefined)?.message;
    if (typeof msg === 'string' && msg) return msg;
    if (!e.response) return 'No se pudo conectar con el servidor';
  }
  return 'Ocurrió un error inesperado';
}

/** Errores por campo que devuelve la validación del backend. */
export function detallesCampos(e: unknown): DetalleCampo[] {
  if (axios.isAxiosError(e)) {
    const d = (e.response?.data as { detalles?: unknown } | undefined)?.detalles;
    if (Array.isArray(d)) return d as DetalleCampo[];
  }
  return [];
}
