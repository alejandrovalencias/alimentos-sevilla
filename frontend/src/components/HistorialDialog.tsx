import CloseIcon from '@mui/icons-material/Close';
import { Alert, Box, CircularProgress, Dialog, DialogContent, DialogTitle, IconButton, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useEffect, useState } from 'react';
import { mensajeError } from '../api/client';
import { obtenerHistorial } from '../api/solicitudes';
import type { AccionHistorial, EntradaHistorial } from '../types';

const ACCIONES: Record<AccionHistorial, { texto: string; color: string }> = {
  creada: { texto: 'Creó la solicitud', color: '#174577' },
  actualizada: { texto: 'Editó la solicitud', color: '#1F6F8B' },
  eliminada: { texto: 'Eliminó la solicitud', color: '#B3261E' },
  analisis_regenerado: { texto: 'Regeneró el análisis', color: '#B26A00' },
  notificacion_enviada: { texto: 'Envió una notificación', color: '#2E7D32' },
  notificacion_fallida: { texto: 'Intentó enviar una notificación (falló)', color: '#B3261E' },
};

const CAMPOS: Record<string, string> = {
  titulo: 'Título',
  descripcion: 'Descripción',
  area: 'Área',
  prioridad: 'Prioridad',
  estado: 'Estado',
};

const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

const texto = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : String(v));

function Cambios({ entrada }: { entrada: EntradaHistorial }) {
  // Orden fijo de campos (jsonb no conserva el orden de inserción).
  const orden = Object.keys(CAMPOS);
  const pos = (c: string) => (orden.includes(c) ? orden.indexOf(c) : orden.length);
  const cambios = Object.entries(entrada.cambios ?? {}).sort(([a], [b]) => pos(a) - pos(b));
  if (cambios.length === 0) return null;
  const esCreacion = entrada.accion === 'creada';
  return (
    <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.5 }}>
      {cambios.map(([campo, c]) => (
        <Typography component="li" variant="body2" key={campo} sx={{ wordBreak: 'break-word' }}>
          <strong>{CAMPOS[campo] ?? campo}:</strong> {esCreacion ? texto(c.despues) : `${texto(c.antes)} → ${texto(c.despues)}`}
        </Typography>
      ))}
    </Box>
  );
}

interface Props {
  solicitud: { id: string; codigo: string } | null;
  onClose(): void;
}

/** Traza de auditoría de una solicitud: quién hizo qué y cuándo (solo lectura). */
export function HistorialDialog({ solicitud, onClose }: Props) {
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down('sm'));
  const [entradas, setEntradas] = useState<EntradaHistorial[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!solicitud) return;
    setEntradas(null);
    setError(null);
    obtenerHistorial(solicitud.id)
      .then(setEntradas)
      .catch((e) => setError(mensajeError(e)));
  }, [solicitud]);

  return (
    <Dialog open={!!solicitud} onClose={onClose} fullWidth maxWidth="sm" fullScreen={movil} aria-labelledby="titulo-historial">
      <DialogTitle id="titulo-historial" sx={{ pr: 6 }}>
        Historial de {solicitud?.codigo}
        <IconButton aria-label="Cerrar" onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : !entradas ? (
          <Box sx={{ display: 'grid', placeItems: 'center', py: 4 }}>
            <CircularProgress aria-label="Cargando historial" />
          </Box>
        ) : entradas.length === 0 ? (
          <Typography color="text.secondary">Esta solicitud aún no tiene cambios registrados.</Typography>
        ) : (
          <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {entradas.map((e, i) => {
              const a = ACCIONES[e.accion] ?? { texto: e.accion, color: '#566880' };
              return (
                <Box component="li" key={e.id} sx={{ display: 'flex', gap: 1.5 }}>
                  {/* Línea de tiempo */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 0.6 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: a.color, flexShrink: 0 }} />
                    {i < entradas.length - 1 && <Box sx={{ width: 2, flex: 1, bgcolor: 'divider', my: 0.5 }} />}
                  </Box>
                  <Box sx={{ pb: 2.5, minWidth: 0 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: a.color }}>
                      {a.texto}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {e.usuario?.nombre ?? 'Usuario desconocido'}, {fechaHora(e.createdAt)}
                    </Typography>
                    <Cambios entrada={e} />
                    {e.detalle && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, wordBreak: 'break-word' }}>
                        {e.detalle}
                      </Typography>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}
