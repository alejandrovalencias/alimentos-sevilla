import { Injectable } from '@nestjs/common';
import { Area, Categoria, Prioridad } from '../../common/catalogos';
import { AnalisisProvider, ResultadoAnalisis } from './analisis-provider';

interface ReglaArea {
  area: Area;
  categoria: Categoria;
  palabras: string[];
  impacto: string;
  accion: string;
}

/** Reglas por área. Las palabras van normalizadas (minúsculas, sin tildes). */
const REGLAS: ReglaArea[] = [
  {
    area: Area.Tecnologia,
    categoria: Categoria.IncidenteTecnologico,
    palabras: ['error', 'sistema', 'servidor', 'caido', 'facturacion', 'correo', 'acceso', 'red', 'aplicacion', 'contrasena', 'software', 'computador'],
    impacto: 'Operación comercial',
    accion: 'Revisar el servicio afectado',
  },
  {
    area: Area.Finanzas,
    categoria: Categoria.SolicitudFinanciera,
    palabras: ['pago', 'factura', 'presupuesto', 'reembolso', 'gasto', 'cobro', 'contabilidad', 'tesoreria'],
    impacto: 'Flujo de caja',
    accion: 'Validar la solicitud con el equipo financiero',
  },
  {
    area: Area.RecursosHumanos,
    categoria: Categoria.GestionPersonal,
    palabras: ['vacaciones', 'nomina', 'contrato', 'permiso', 'incapacidad', 'contratacion', 'empleado', 'capacitacion'],
    impacto: 'Gestión del personal',
    accion: 'Gestionar con Recursos Humanos',
  },
  {
    area: Area.Operaciones,
    categoria: Categoria.RequerimientoOperativo,
    palabras: ['inventario', 'envio', 'proveedor', 'logistica', 'bodega', 'entrega', 'despacho', 'compra'],
    impacto: 'Continuidad operativa',
    accion: 'Coordinar con el equipo de operaciones',
  },
];

const URGENTES = ['urgente', 'caido', 'bloqueado', 'no funciona', 'critico', 'inmediato'];

function normalizar(t: string): string {
  return t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

function contiene(texto: string, palabra: string): boolean {
  return new RegExp(`\\b${palabra}`).test(texto);
}

/**
 * Análisis SIMULADO y determinista por palabras clave.
 * No llama a ningún modelo; el texto del usuario solo se usa como datos.
 */
@Injectable()
export class SimuladoProvider implements AnalisisProvider {
  readonly origen = 'simulado' as const;
  readonly modelo = null;

  analizar(titulo: string, descripcion: string): Promise<ResultadoAnalisis> {
    const texto = normalizar(`${titulo} ${descripcion}`);

    let mejor: ReglaArea | null = null;
    let mejorPuntos = 0;
    for (const regla of REGLAS) {
      const puntos = regla.palabras.filter((p) => contiene(texto, p)).length;
      if (puntos > mejorPuntos) {
        mejor = regla;
        mejorPuntos = puntos;
      }
    }

    const urgente = URGENTES.some((p) => contiene(texto, p));
    const prioridad = urgente ? Prioridad.Alta : mejor ? Prioridad.Media : Prioridad.Baja;

    if (!mejor) {
      return Promise.resolve({
        categoria: Categoria.ConsultaGeneral,
        area: Area.Operaciones,
        prioridad,
        impacto: 'Bajo',
        accion_recomendada: 'Revisar la solicitud y asignar un responsable',
      });
    }

    const accion = `${mejor.accion}: "${titulo.trim()}"`;
    return Promise.resolve({
      categoria: mejor.categoria,
      area: mejor.area,
      prioridad,
      impacto: mejor.impacto,
      accion_recomendada: accion.length > 250 ? `${accion.slice(0, 247)}...` : accion,
    });
  }
}
