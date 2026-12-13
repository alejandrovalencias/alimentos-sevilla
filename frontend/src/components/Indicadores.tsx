import { Box, Paper, Skeleton, Typography } from '@mui/material';

export interface Indicador {
  titulo: string;
  valor: number | null;
  acento: string;
}

function Tarjeta({ titulo, valor, acento }: Indicador) {
  return (
    <Paper sx={{ p: { xs: 2, sm: 2.5 }, flex: 1, minWidth: 0, borderTop: `4px solid ${acento}` }}>
      <Typography variant="body2" color="text.secondary" noWrap>
        {titulo}
      </Typography>
      <Typography component="p" sx={{ fontWeight: 700, fontSize: { xs: '2rem', sm: '2.5rem' }, lineHeight: 1.1 }}>
        {valor === null ? <Skeleton width={48} /> : valor}
      </Typography>
    </Paper>
  );
}

export function Indicadores({ items }: { items: Indicador[] }) {
  return (
    <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 2 }, mb: 3 }}>
      {items.map((i) => (
        <Tarjeta key={i.titulo} {...i} />
      ))}
    </Box>
  );
}
