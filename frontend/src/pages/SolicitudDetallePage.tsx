import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import HistoryIcon from '@mui/icons-material/History';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { actualizarSolicitud, eliminarSolicitud, obtenerSolicitud, reanalizar } from '../api/solicitudes';
import { AnalisisCard } from '../components/AnalisisCard';
import { EstadoChip, PrioridadChip } from '../components/Chips';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { HistorialDialog } from '../components/HistorialDialog';
import { NotificacionesPanel } from '../components/NotificacionesPanel';
import type { SolicitudDetalle } from '../types';

const fechaHora = (iso: string) => new Date(iso).toLocaleString('es-CO');

export function SolicitudDetallePage() {
  const { id } = useParams() as { id: string };
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'admin';
  const navigate = useNavigate();
  const [s, setS] = useState<SolicitudDetalle | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      setS(await obtenerSolicitud(id));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const accion = async (fn: () => Promise<unknown>) => {
    setOcupado(true);
    setAviso(null);
    try {
      await fn();
      await cargar();
    } catch (e) {
      setAviso(mensajeError(e));
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async () => {
    setEliminando(true);
    try {
      await eliminarSolicitud(id);
      navigate('/solicitudes', { replace: true });
    } catch (e) {
      setAviso(mensajeError(e));
      setEliminando(false);
      setConfirmar(false);
    }
  };

  if (cargando) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
        <CircularProgress aria-label="Cargando solicitud" />
      </Box>
    );
  }

  if (error || !s) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" component={RouterLink} to="/solicitudes">
            Volver
          </Button>
        }
      >
        {error ?? 'Solicitud no encontrada'}
      </Alert>
    );
  }

  return (
    <>
      <Button component={RouterLink} to="/solicitudes" startIcon={<ArrowBackIcon />} sx={{ mb: 1 }}>
        Volver al listado
      </Button>

      {aviso && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setAviso(null)}>
          {aviso}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' }, alignItems: 'start' }}>
        <Paper sx={{ p: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'baseline' }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>
              {s.codigo}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {s.area}
            </Typography>
          </Box>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 700, wordBreak: 'break-word', mb: 1 }}>
            {s.titulo}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <EstadoChip estado={s.estado} />
            <PrioridadChip prioridad={s.prioridad} />
          </Box>
          <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', mb: 2 }}>{s.descripcion}</Typography>
          <Typography variant="body2" color="text.secondary">
            Creada por {s.creadoPor?.nombre ?? '—'} el {fechaHora(s.createdAt)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Última actualización: {fechaHora(s.updatedAt)}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 2, flexWrap: 'wrap' }}>
            <Button component={RouterLink} to={`/solicitudes/${s.id}/editar`} variant="outlined" startIcon={<EditIcon />}>
              Editar
            </Button>
            <Button variant="outlined" startIcon={<HistoryIcon />} onClick={() => setVerHistorial(true)}>
              Historial
            </Button>
            {/* Solo admin puede eliminar (el servidor también lo exige con 403). */}
            {esAdmin && (
              <Button color="error" variant="outlined" startIcon={<DeleteIcon />} onClick={() => setConfirmar(true)}>
                Eliminar
              </Button>
            )}
          </Box>
        </Paper>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <AnalisisCard
            analisis={s.analisis}
            solicitud={s}
            ocupado={ocupado}
            onAplicar={() => void accion(() => actualizarSolicitud(s.id, { area: s.analisis!.area, prioridad: s.analisis!.prioridad }))}
            onReanalizar={() => void accion(() => reanalizar(s.id))}
          />
          <NotificacionesPanel solicitudId={s.id} historial={s.notificaciones} onEnviada={() => void cargar()} />
        </Box>
      </Box>

      <HistorialDialog solicitud={verHistorial ? { id: s.id, codigo: s.codigo } : null} onClose={() => setVerHistorial(false)} />
      <ConfirmDialog
        abierto={confirmar}
        titulo="¿Eliminar solicitud?"
        mensaje={`Se eliminará "${s.titulo}" (${s.codigo}) junto con su análisis e historial de notificaciones. Esta acción no se puede deshacer.`}
        confirmando={eliminando}
        onConfirmar={() => void eliminar()}
        onCancelar={() => setConfirmar(false)}
      />
    </>
  );
}
