import SendIcon from '@mui/icons-material/Send';
import { Alert, Box, Button, CircularProgress, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';
import { useState } from 'react';
import { mensajeError } from '../api/client';
import { enviarNotificacion } from '../api/solicitudes';
import type { Notificacion } from '../types';

interface Props {
  solicitudId: string;
  historial: Notificacion[];
  onEnviada(): void;
}

type Resultado = { tipo: 'ok'; texto: string } | { tipo: 'error'; texto: string } | null;

export function NotificacionesPanel({ solicitudId, historial, onEnviada }: Props) {
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<Resultado>(null);

  const enviar = async () => {
    if (enviando) return;
    setEnviando(true);
    setResultado(null);
    try {
      const r = await enviarNotificacion(solicitudId);
      setResultado({ tipo: 'ok', texto: `Notificación ${r.id_externo} recibida por el sistema de notificaciones.` });
    } catch (e) {
      setResultado({ tipo: 'error', texto: mensajeError(e) });
    } finally {
      setEnviando(false);
      onEnviada();
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 1 }}>
        Notificaciones
      </Typography>
      <Button
        variant="contained"
        startIcon={enviando ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
        onClick={() => void enviar()}
        disabled={enviando}
      >
        {enviando ? 'Enviando…' : 'Enviar notificación'}
      </Button>

      {resultado && (
        <Alert
          severity={resultado.tipo === 'ok' ? 'success' : 'error'}
          sx={{ mt: 2 }}
          action={
            resultado.tipo === 'error' ? (
              <Button color="inherit" size="small" onClick={() => void enviar()} disabled={enviando}>
                Reintentar
              </Button>
            ) : undefined
          }
        >
          {resultado.texto}
        </Alert>
      )}

      {historial.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2">Historial de envíos</Typography>
          <List dense disablePadding>
            {historial.map((n) => (
              <ListItem key={n.id} disableGutters>
                <ListItemText
                  primary={n.resultado === 'enviada' ? `Enviada · ${n.idExterno}` : 'Fallida'}
                  secondary={`${new Date(n.createdAt).toLocaleString('es-CO')}${n.detalleError ? ` · ${n.detalleError}` : ''}`}
                  slotProps={{
                    primary: { sx: { color: n.resultado === 'enviada' ? 'success.main' : 'error.main', fontWeight: 600 } },
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}
    </Paper>
  );
}
