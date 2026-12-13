import { Box, Paper, Skeleton, Typography } from '@mui/material';

interface Props {
  total: number | null;
  pendientes: number | null;
}

function Tarjeta({ titulo, valor, color }: { titulo: string; valor: number | null; color: string }) {
  return (
    <Paper sx={{ p: 2, flex: 1, borderLeft: `4px solid ${color}` }}>
      <Typography variant="body2" color="text.secondary">
        {titulo}
      </Typography>
      <Typography variant="h4" component="p" sx={{ fontWeight: 700 }}>
        {valor === null ? <Skeleton width={48} /> : valor}
      </Typography>
    </Paper>
  );
}

export function Indicadores({ total, pendientes }: Props) {
  return (
    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
      <Tarjeta titulo="Total de solicitudes" valor={total} color="#1f4e79" />
      <Tarjeta titulo="Pendientes" valor={pendientes} color="#ed6c02" />
    </Box>
  );
}
