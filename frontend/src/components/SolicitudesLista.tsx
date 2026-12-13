import { Box, Card, CardActionArea, CardContent, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import type { Solicitud } from '../types';
import { EstadoChip, PrioridadChip } from './Chips';

const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });

export function SolicitudesLista({ solicitudes }: { solicitudes: Solicitud[] }) {
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const abrir = (id: string) => navigate(`/solicitudes/${id}`);

  if (movil) {
    return (
      <Stack spacing={1.5}>
        {solicitudes.map((s) => (
          <Card key={s.id} variant="outlined">
            <CardActionArea onClick={() => abrir(s.id)}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {s.codigo}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {s.area}
                  </Typography>
                </Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                  {s.titulo}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                  <EstadoChip estado={s.estado} />
                  <PrioridadChip prioridad={s.prioridad} />
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', alignSelf: 'center' }}>
                    {fecha(s.createdAt)}
                  </Typography>
                </Box>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Código</TableCell>
            <TableCell>Título</TableCell>
            <TableCell>Área</TableCell>
            <TableCell>Estado</TableCell>
            <TableCell>Prioridad</TableCell>
            <TableCell>Creada</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {solicitudes.map((s) => (
            <TableRow key={s.id} hover onClick={() => abrir(s.id)} sx={{ cursor: 'pointer' }}>
              <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600, color: 'primary.main' }}>{s.codigo}</TableCell>
              <TableCell sx={{ maxWidth: 360, wordBreak: 'break-word' }}>{s.titulo}</TableCell>
              <TableCell>{s.area}</TableCell>
              <TableCell>
                <EstadoChip estado={s.estado} />
              </TableCell>
              <TableCell>
                <PrioridadChip prioridad={s.prioridad} />
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{fecha(s.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
