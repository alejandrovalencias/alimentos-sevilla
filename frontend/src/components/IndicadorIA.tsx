import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RuleIcon from '@mui/icons-material/Rule';
import { Chip, Tooltip } from '@mui/material';
import { useEffect, useState } from 'react';
import { obtenerModoIA } from '../api/analisis';
import type { ModoIA } from '../api/analisis';

/** Muestra en la barra si el análisis de IA activo es un modelo real o la simulación local. */
export function IndicadorIA({ compacto = false }: { compacto?: boolean }) {
  const [modo, setModo] = useState<ModoIA | null>(null);

  useEffect(() => {
    obtenerModoIA()
      .then(setModo)
      .catch(() => setModo(null));
  }, []);

  if (!modo) return null;
  const real = modo.modo === 'openai';
  const texto = real ? (compacto ? 'IA real' : `IA real · ${modo.modelo}`) : 'IA simulada';
  const ayuda = real
    ? `Los análisis nuevos los genera el modelo ${modo.modelo} de OpenAI (si falla, se usa la simulación local).`
    : 'Los análisis los generan reglas locales deterministas (sin modelo ni claves).';

  return (
    <Tooltip title={ayuda}>
      <Chip
        icon={real ? <AutoAwesomeIcon /> : <RuleIcon />}
        label={texto}
        size="small"
        aria-label={`Modo de análisis: ${real ? `IA real, modelo ${modo.modelo}` : 'IA simulada'}`}
        sx={{
          fontWeight: 700,
          color: '#fff',
          bgcolor: real ? '#2E7D32' : '#B26A00',
          border: '1px solid rgba(255,255,255,0.45)',
          '.MuiChip-icon': { color: '#fff' },
        }}
      />
    </Tooltip>
  );
}
