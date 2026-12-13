import { Box, Paper, Skeleton, Typography } from '@mui/material';
import { marca } from '../theme';

interface Props {
  total: number | null;
  pendientes: number | null;
}

function Tarjeta({ titulo, valor, acento }: { titulo: string; valor: number | null; acento: string }) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 2.5 }, flex: 1, borderTop: `4px solid ${acento}` }}>
      <Typography variant="body2" color="text.secondary">
        {titulo}
      </Typography>
      <Typography
        component="p"
        sx={{ fontFamily: '"Bricolage Grotesque Variable", sans-serif', fontWeight: 700, fontSize: { xs: '2rem', sm: '2.5rem' }, lineHeight: 1.1 }}
      >
        {valor === null ? <Skeleton width={48} /> : valor}
      </Typography>
    </Paper>
  );
}

export function Indicadores({ total, pendientes }: Props) {
  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
      <Tarjeta titulo="Total de solicitudes" valor={total} acento={marca.oliva} />
      <Tarjeta titulo="Pendientes" valor={pendientes} acento={marca.trigo} />
    </Box>
  );
}
