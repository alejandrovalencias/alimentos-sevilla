import { Alert, Box, Button, CircularProgress, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { listarNotificaciones, obtenerIndicadoresNotificaciones } from '../api/notificaciones';
import { Indicadores } from '../components/Indicadores';
import { NotificacionesLista } from '../components/NotificacionesLista';
import { leerNumero, Paginador, TAMANOS_PAGINA } from '../components/Paginador';
import { marca } from '../theme';
import type { NotificacionListado, Pagina, ResultadoNotificacion } from '../types';

/** Consulta de solo lectura de las notificaciones guardadas (enviadas y fallidas). */
export function NotificacionesPage() {
  const [params, setParams] = useSearchParams();
  const r = params.get('resultado');
  const resultadoFiltro: ResultadoNotificacion | undefined = r === 'enviada' || r === 'fallida' ? r : undefined;
  const pagina = leerNumero(params, 'pagina', 1);
  const porPagina = leerNumero(params, 'porPagina', 10, TAMANOS_PAGINA);

  const [datos, setDatos] = useState<Pagina<NotificacionListado> | null>(null);
  const [indicadores, setIndicadores] = useState<{ total: number; enviadas: number; fallidas: number } | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function irA(c: { resultado?: ResultadoNotificacion | ''; pagina?: number; porPagina?: number }) {
    const res = c.resultado !== undefined ? c.resultado : resultadoFiltro;
    const p = new URLSearchParams();
    if (res) p.set('resultado', res);
    const nuevaPagina = c.resultado !== undefined || c.porPagina ? 1 : (c.pagina ?? pagina);
    const tam = c.porPagina ?? porPagina;
    if (nuevaPagina > 1) p.set('pagina', String(nuevaPagina));
    if (tam !== 10) p.set('porPagina', String(tam));
    setParams(p);
  }

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [lista, ind] = await Promise.all([listarNotificaciones(resultadoFiltro, pagina, porPagina), obtenerIndicadoresNotificaciones()]);
      setDatos(lista);
      setIndicadores(ind);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [resultadoFiltro, pagina, porPagina]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" component="h1">
          Notificaciones
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Historial de envíos al sistema de notificaciones. Para enviar una, abre la solicitud.
        </Typography>
      </Box>

      <Indicadores
        items={[
          { titulo: 'Envíos', valor: indicadores?.total ?? null, acento: marca.azul },
          { titulo: 'Enviadas', valor: indicadores?.enviadas ?? null, acento: '#2E7D32' },
          { titulo: 'Fallidas', valor: indicadores?.fallidas ?? null, acento: '#B3261E' },
        ]}
      />

      <Box sx={{ display: 'grid', gap: 1.5, mb: 2, gridTemplateColumns: { xs: '1fr', sm: '280px auto' }, alignItems: 'center', justifyContent: 'start' }}>
        <TextField select size="small" label="Resultado" value={resultadoFiltro ?? ''} onChange={(e) => irA({ resultado: e.target.value as ResultadoNotificacion | '' })}>
          <MenuItem value="">Todos</MenuItem>
          <MenuItem value="enviada">Enviadas</MenuItem>
          <MenuItem value="fallida">Fallidas</MenuItem>
        </TextField>
        <Button onClick={() => irA({ resultado: '' })} disabled={!resultadoFiltro}>
          Limpiar filtro
        </Button>
      </Box>

      {cargando ? (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
          <CircularProgress aria-label="Cargando notificaciones" />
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
      ) : !datos || datos.total === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6">No hay notificaciones</Typography>
          <Typography color="text.secondary">
            {resultadoFiltro
              ? 'Ningún envío coincide con el filtro seleccionado.'
              : 'Cuando envíes una notificación desde el detalle de una solicitud, aparecerá aquí.'}
          </Typography>
        </Paper>
      ) : (
        <>
          <NotificacionesLista notificaciones={datos.items} />
          <Paginador total={datos.total} pagina={pagina} porPagina={porPagina} onPagina={(p) => irA({ pagina: p })} onPorPagina={(n) => irA({ porPagina: n })} />
        </>
      )}
    </>
  );
}
