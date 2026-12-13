export const AREAS = ['Tecnología', 'Finanzas', 'Recursos Humanos', 'Operaciones'] as const;
export const ESTADOS = ['Pendiente', 'En curso', 'Resuelta'] as const;
export const PRIORIDADES = ['Baja', 'Media', 'Alta'] as const;

export type Area = (typeof AREAS)[number];
export type Estado = (typeof ESTADOS)[number];
export type Prioridad = (typeof PRIORIDADES)[number];

export const ROLES = ['admin', 'usuario'] as const;
export type Rol = (typeof ROLES)[number];
export const NOMBRE_ROL: Record<Rol, string> = { admin: 'Administrador', usuario: 'Usuario' };

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
}

export interface UsuarioListado extends Usuario {
  createdAt: string;
}

export interface NuevoUsuario {
  email: string;
  nombre: string;
  password: string;
  rol: Rol;
}

export interface Analisis {
  id: string;
  categoria: string;
  area: Area;
  prioridad: Prioridad;
  impacto: string;
  accionRecomendada: string;
  origen: 'simulado' | 'openai';
  modelo: string | null;
  createdAt: string;
}

export interface Notificacion {
  id: string;
  resultado: 'enviada' | 'fallida';
  idExterno: string | null;
  detalleError: string | null;
  createdAt: string;
}

export interface Solicitud {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  area: Area;
  estado: Estado;
  prioridad: Prioridad;
  creadoPor: { id: string; nombre: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface SolicitudDetalle extends Solicitud {
  analisis: Analisis | null;
  notificaciones: Notificacion[];
}

export interface Pagina<T> {
  items: T[];
  total: number;
  pagina: number;
  porPagina: number;
}

export interface Filtros {
  estado?: Estado;
  prioridad?: Prioridad;
  area?: Area;
}

export interface DatosSolicitud {
  titulo: string;
  descripcion: string;
  area: Area;
  prioridad: Prioridad;
  estado?: Estado;
}

export type ResultadoNotificacion = 'enviada' | 'fallida';

/** Intento de notificación guardado, con los datos básicos de su solicitud. */
export interface NotificacionListado {
  id: string;
  resultado: ResultadoNotificacion;
  idExterno: string | null;
  detalleError: string | null;
  createdAt: string;
  solicitud: { id: string; codigo: string; titulo: string; prioridad: Prioridad; estado: Estado };
}

export type AccionHistorial =
  | 'creada'
  | 'actualizada'
  | 'eliminada'
  | 'analisis_regenerado'
  | 'notificacion_enviada'
  | 'notificacion_fallida';

export interface EntradaHistorial {
  id: string;
  accion: AccionHistorial;
  codigo: string;
  usuario: { id: string; nombre: string } | null;
  cambios: Record<string, { antes: unknown; despues: unknown }> | null;
  detalle: string | null;
  createdAt: string;
}
