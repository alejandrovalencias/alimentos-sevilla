import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, CircularProgress, Paper, TablePagination, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { listarSolicitudes, obtenerIndicadores } from '../api/solicitudes';
import { FiltrosBar } from '../components/FiltrosBar';
import { Indicadores } from '../components/Indicadores';
import { SolicitudesLista } from '../components/SolicitudesLista';
import { AREAS, ESTADOS, PRIORIDADES } from '../types';
import type { Filtros, Pagina, Solicitud } from '../types';

const TAMANOS = [5, 10, 25];

function leerNumero(p: URLSearchParams, clave: string, porDefecto: number, permitidos?: number[]): number {
  const n = Number(p.get(clave));
  if (!Number.isInteger(n) || n < 1) return porDefecto;
  return permitidos && !permitidos.includes(n) ? porDefecto : n;
}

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
  const pagina = leerNumero(params, 'pagina', 1);
  const porPagina = leerNumero(params, 'porPagina', 10, TAMANOS);
  const [resultado, setResultado] = useState<Pagina<Solicitud> | null>(null);
  const [indicadores, setIndicadores] = useState<{ total: number; pendientes: number } | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [lista, ind] = await Promise.all([listarSolicitudes(filtros, pagina, porPagina), obtenerIndicadores()]);
      // Si la página quedó vacía (p. ej. tras eliminar la última solicitud de ella), ir a la anterior.
      if (lista.items.length === 0 && lista.total > 0 && pagina > 1) {
        irA({ pagina: Math.ceil(lista.total / porPagina) });
        return;
      }
      setResultado(lista);
      setIndicadores(ind);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros, pagina, porPagina]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  /** Actualiza la URL (filtros, página y tamaño). Cambiar filtros vuelve a la página 1. */
  function irA(cambios: { filtros?: Filtros; pagina?: number; porPagina?: number }) {
    const f = cambios.filtros ?? filtros;
    const p = new URLSearchParams();
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
    const nuevaPagina = cambios.filtros || cambios.porPagina ? 1 : (cambios.pagina ?? pagina);
    const nuevoTamano = cambios.porPagina ?? porPagina;
    if (nuevaPagina > 1) p.set('pagina', String(nuevaPagina));
    if (nuevoTamano !== 10) p.set('porPagina', String(nuevoTamano));
    setParams(p);
  }

  const cambiarFiltros = (f: Filtros) => irA({ filtros: f });
  const solicitudes = resultado?.items ?? [];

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
      ) : !resultado || resultado.total === 0 ? (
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
        <>
          <SolicitudesLista solicitudes={solicitudes} />
          <TablePagination
            component="div"
            count={resultado.total}
            page={pagina - 1}
            rowsPerPage={porPagina}
            rowsPerPageOptions={TAMANOS}
            onPageChange={(_e, p) => irA({ pagina: p + 1 })}
            onRowsPerPageChange={(e) => irA({ porPagina: Number(e.target.value) })}
            labelRowsPerPage="Por página"
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
            getItemAriaLabel={(tipo) => (tipo === 'next' ? 'Página siguiente' : tipo === 'previous' ? 'Página anterior' : tipo === 'first' ? 'Primera página' : 'Última página')}
            sx={{ mt: 1, '.MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'flex-end' } }}
          />
        </>
      )}
    </>
  );
}
