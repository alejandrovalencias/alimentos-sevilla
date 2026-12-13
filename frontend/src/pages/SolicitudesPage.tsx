import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { listarSolicitudes, obtenerIndicadores } from '../api/solicitudes';
import { FiltrosBar } from '../components/FiltrosBar';
import { Indicadores } from '../components/Indicadores';
import { SolicitudesLista } from '../components/SolicitudesLista';
import { AREAS, ESTADOS, PRIORIDADES } from '../types';
import type { Filtros, Solicitud } from '../types';

function leerFiltros(p: URLSearchParams): Filtros {
  const f: Filtros = {};
  const estado = p.get('estado');
  const prioridad = p.get('prioridad');
  const area = p.get('area');
  if (estado && (ESTADOS as readonly string[]).includes(estado)) f.estado = estado as Filtros['estado'];
  if (prioridad && (PRIORIDADES as readonly string[]).includes(prioridad)) f.prioridad = prioridad as Filtros['prioridad'];
  if (area && (AREAS as readonly string[]).includes(area)) f.area = area as Filtros['area'];
  return f;
}

export function SolicitudesPage() {
  const [params, setParams] = useSearchParams();
  const filtros = useMemo(() => leerFiltros(params), [params]);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [indicadores, setIndicadores] = useState<{ total: number; pendientes: number } | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [lista, ind] = await Promise.all([listarSolicitudes(filtros), obtenerIndicadores()]);
      setSolicitudes(lista);
      setIndicadores(ind);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [filtros]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const cambiarFiltros = (f: Filtros) => {
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
    setParams(p);
  };

  const hayFiltros = Object.keys(filtros).length > 0;

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 1 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          Solicitudes
        </Typography>
        <Button component={RouterLink} to="/solicitudes/nueva" variant="contained" startIcon={<AddIcon />}>
          Nueva solicitud
        </Button>
      </Box>

      <Indicadores total={indicadores?.total ?? null} pendientes={indicadores?.pendientes ?? null} />
      <FiltrosBar filtros={filtros} onChange={cambiarFiltros} />

      {cargando ? (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
          <CircularProgress aria-label="Cargando solicitudes" />
        </Box>
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void cargar()}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : solicitudes.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6">No hay solicitudes</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {hayFiltros ? 'Ninguna solicitud coincide con los filtros seleccionados.' : 'Crea la primera solicitud para empezar.'}
          </Typography>
          {hayFiltros ? (
            <Button onClick={() => cambiarFiltros({})}>Limpiar filtros</Button>
          ) : (
            <Button component={RouterLink} to="/solicitudes/nueva" variant="contained">
              Nueva solicitud
            </Button>
          )}
        </Paper>
      ) : (
        <SolicitudesLista solicitudes={solicitudes} />
      )}
    </>
  );
}
