import { Box, Typography } from '@mui/material';
import { marca } from '../theme';

/** Símbolo: una espiga de trigo estilizada. */
export function Espiga({ size = 28, color = marca.trigo }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="5 0 22 32" aria-hidden="true" focusable="false">
      <path d="M16 30V9" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="16" cy="6" rx="3" ry="4.6" fill={color} />
      {[11, 17, 23].map((y) => (
        <g key={y} fill={color}>
          <ellipse cx="11.6" cy={y} rx="2.6" ry="4.4" transform={`rotate(-35 11.6 ${y})`} />
          <ellipse cx="20.4" cy={y} rx="2.6" ry="4.4" transform={`rotate(35 20.4 ${y})`} />
        </g>
      ))}
    </svg>
  );
}

interface Props {
  /** Tamaño del nombre de la empresa. */
  tamano?: 'barra' | 'grande';
  claro?: boolean;
}

export function Marca({ tamano = 'barra', claro = true }: Props) {
  const grande = tamano === 'grande';
  const color = claro ? '#FFFFFF' : marca.tinta;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: grande ? 1.5 : 1 }}>
      <Espiga size={grande ? 48 : 26} />
      <Box sx={{ lineHeight: 1 }}>
        <Typography
          component="span"
          sx={{
            display: 'block',
            fontFamily: '"Bricolage Grotesque Variable", sans-serif',
            fontWeight: 750,
            letterSpacing: '-0.02em',
            fontSize: grande ? { xs: '2rem', md: '2.75rem' } : '1.15rem',
            lineHeight: 1.05,
            color,
          }}
        >
          Alimentos Sevilla
        </Typography>
        {!grande && (
          <Typography component="span" sx={{ display: 'block', fontSize: '0.75rem', color: claro ? 'rgba(255,255,255,0.75)' : marca.apagado }}>
            Solicitudes internas
          </Typography>
        )}
      </Box>
    </Box>
  );
}
