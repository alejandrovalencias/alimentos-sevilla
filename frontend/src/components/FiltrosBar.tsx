import { Box, Button, MenuItem, TextField } from '@mui/material';
import { AREAS, ESTADOS, PRIORIDADES } from '../types';
import type { Filtros } from '../types';

interface Props {
  filtros: Filtros;
  onChange(f: Filtros): void;
}

const CAMPOS = [
  { clave: 'estado', label: 'Estado', opciones: ESTADOS },
  { clave: 'prioridad', label: 'Prioridad', opciones: PRIORIDADES },
  { clave: 'area', label: 'Área', opciones: AREAS },
] as const;

export function FiltrosBar({ filtros, onChange }: Props) {
  const activos = Object.values(filtros).some(Boolean);
  return (
    <Box sx={{ display: 'grid', gap: 1.5, mb: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr) auto' }, alignItems: 'center' }}>
      {CAMPOS.map(({ clave, label, opciones }) => (
        <TextField
          key={clave}
          select
          size="small"
          label={label}
          value={filtros[clave] ?? ''}
          onChange={(e) => onChange({ ...filtros, [clave]: e.target.value || undefined })}
        >
          <MenuItem value="">Todos</MenuItem>
          {opciones.map((o) => (
            <MenuItem key={o} value={o}>
              {o}
            </MenuItem>
          ))}
        </TextField>
      ))}
      <Button onClick={() => onChange({})} disabled={!activos}>
        Limpiar filtros
      </Button>
    </Box>
  );
}
