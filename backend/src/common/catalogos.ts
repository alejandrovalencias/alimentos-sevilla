export enum Area {
  Tecnologia = 'Tecnología',
  Finanzas = 'Finanzas',
  RecursosHumanos = 'Recursos Humanos',
  Operaciones = 'Operaciones',
}

export enum Estado {
  Pendiente = 'Pendiente',
  EnCurso = 'En curso',
  Resuelta = 'Resuelta',
}

export enum Prioridad {
  Baja = 'Baja',
  Media = 'Media',
  Alta = 'Alta',
}

export enum Categoria {
  IncidenteTecnologico = 'Incidente tecnológico',
  SolicitudFinanciera = 'Solicitud financiera',
  GestionPersonal = 'Gestión de personal',
  RequerimientoOperativo = 'Requerimiento operativo',
  ConsultaGeneral = 'Consulta general',
}

/** Roles de usuario: admin gestiona usuarios y puede eliminar solicitudes. */
export enum Rol {
  Admin = 'admin',
  Usuario = 'usuario',
}

export const AREAS = Object.values(Area);
export const ESTADOS = Object.values(Estado);
export const PRIORIDADES = Object.values(Prioridad);
export const CATEGORIAS = Object.values(Categoria);
export const ROLES = Object.values(Rol);
