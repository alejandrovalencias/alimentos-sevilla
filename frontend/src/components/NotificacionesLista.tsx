import { Box, Card, CardActionArea, CardContent, Chip, Link, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, useMediaQuery, useTheme } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import type { NotificacionListado } from '../types';

const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function ResultadoChip({ resultado }: { resultado: NotificacionListado['resultado'] }) {
  return <Chip size="small" label={resultado === 'enviada' ? 'Enviada' : 'Fallida'} color={resultado === 'enviada' ? 'success' : 'error'} variant="outlined" />;
}

/** Listado de solo lectura de los intentos de notificación. */
export function NotificacionesLista({ notificaciones }: { notificaciones: NotificacionListado[] }) {
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  if (movil) {
    return (
      <Stack spacing={1.5}>
        {notificaciones.map((n) => (
          <Card key={n.id} variant="outlined">
            <CardActionArea onClick={() => navigate(`/solicitudes/${n.solicitud.id}`)}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center' }}>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'primary.main' }}>
                    {n.solicitud.codigo}
                  </Typography>
                  <ResultadoChip resultado={n.resultado} />
                </Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, wordBreak: 'break-word', mt: 0.5 }}>
                  {n.solicitud.titulo}
                </Typography>
                <Typography variant="body2" color={n.resultado === 'enviada' ? 'text.primary' : 'error.main'} sx={{ wordBreak: 'break-word' }}>
                  {n.resultado === 'enviada' ? `Recibida como ${n.idExterno}` : n.detalleError}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {fechaHora(n.createdAt)}
                </Typography>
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
            <TableCell>Fecha y hora</TableCell>
            <TableCell>Solicitud</TableCell>
            <TableCell>Resultado</TableCell>
            <TableCell>ID en el sistema de notificaciones</TableCell>
            <TableCell>Detalle</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {notificaciones.map((n) => (
            <TableRow key={n.id} hover>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{fechaHora(n.createdAt)}</TableCell>
              <TableCell sx={{ maxWidth: 320 }}>
                <Link component={RouterLink} to={`/solicitudes/${n.solicitud.id}`} underline="hover" sx={{ fontWeight: 600 }}>
                  {n.solicitud.codigo}
                </Link>
                <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                  {n.solicitud.titulo}
                </Typography>
              </TableCell>
              <TableCell>
                <ResultadoChip resultado={n.resultado} />
              </TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{n.idExterno ?? '—'}</TableCell>
              <TableCell sx={{ maxWidth: 320, color: n.detalleError ? 'error.main' : 'text.secondary', wordBreak: 'break-word' }}>
                {n.detalleError ?? 'Recibida por el sistema de notificaciones'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
