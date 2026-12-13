import { Chip } from '@mui/material';
import type { Estado, Prioridad } from '../types';

const COLOR_ESTADO: Record<Estado, 'warning' | 'info' | 'success'> = {
  Pendiente: 'warning',
  'En curso': 'info',
  Resuelta: 'success',
};

const COLOR_PRIORIDAD: Record<Prioridad, 'default' | 'primary' | 'error'> = {
  Baja: 'default',
  Media: 'primary',
  Alta: 'error',
};

export function EstadoChip({ estado }: { estado: Estado }) {
  return <Chip size="small" label={estado} color={COLOR_ESTADO[estado]} variant="outlined" />;
}

export function PrioridadChip({ prioridad }: { prioridad: Prioridad }) {
  return <Chip size="small" label={prioridad} color={COLOR_PRIORIDAD[prioridad]} />;
}
