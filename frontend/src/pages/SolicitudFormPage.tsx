import { Alert, Box, Button, CircularProgress, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { detallesCampos, mensajeError } from '../api/client';
import { actualizarSolicitud, crearSolicitud, obtenerSolicitud } from '../api/solicitudes';
import { AREAS, ESTADOS, PRIORIDADES } from '../types';
import type { DatosSolicitud } from '../types';

type Form = Omit<DatosSolicitud, 'area' | 'prioridad'> & { area: DatosSolicitud['area'] | ''; prioridad: DatosSolicitud['prioridad'] | '' };

const VACIO: Form = { titulo: '', descripcion: '', area: '', prioridad: '', estado: 'Pendiente' };

const largo = (min: number, max: number, nombre: string) => (v: string) => {
  const n = v.trim().length;
  return (n >= min && n <= max) || `${nombre} debe tener entre ${min} y ${max} caracteres`;
};

export function SolicitudFormPage() {
  const { id } = useParams();
  const editando = !!id;
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(editando);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError: setErrorCampo,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ defaultValues: VACIO });

  useEffect(() => {
    if (!id) return;
    obtenerSolicitud(id)
      .then((s) => reset({ titulo: s.titulo, descripcion: s.descripcion, area: s.area, prioridad: s.prioridad, estado: s.estado }))
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, [id, reset]);

  const onSubmit = async (f: Form) => {
    setError(null);
    const datos: DatosSolicitud = {
      titulo: f.titulo.trim(),
      descripcion: f.descripcion.trim(),
      area: f.area as DatosSolicitud['area'],
      prioridad: f.prioridad as DatosSolicitud['prioridad'],
    };
    try {
      if (editando) {
        await actualizarSolicitud(id!, { ...datos, estado: f.estado });
        navigate(`/solicitudes/${id}`);
      } else {
        const s = await crearSolicitud(datos);
        navigate(`/solicitudes/${s.id}`);
      }
    } catch (e) {
      const campos = detallesCampos(e);
      campos.forEach((c) => setErrorCampo(c.campo as keyof Form, { message: c.mensajes.join('. ') }));
      setError(mensajeError(e));
    }
  };

  if (cargando) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
        <CircularProgress aria-label="Cargando" />
      </Box>
    );
  }

  return (
    <Paper component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ p: { xs: 2, sm: 3 }, maxWidth: 720, mx: 'auto' }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 2 }}>
        {editando ? 'Editar solicitud' : 'Nueva solicitud'}
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <TextField
        label="Título"
        fullWidth
        margin="normal"
        slotProps={{ htmlInput: { maxLength: 120 } }}
        error={!!errors.titulo}
        helperText={errors.titulo?.message}
        {...register('titulo', { required: 'El título es obligatorio', validate: largo(3, 120, 'El título') })}
      />
      <TextField
        label="Descripción"
        fullWidth
        multiline
        minRows={4}
        margin="normal"
        slotProps={{ htmlInput: { maxLength: 2000 } }}
        error={!!errors.descripcion}
        helperText={errors.descripcion?.message}
        {...register('descripcion', { required: 'La descripción es obligatoria', validate: largo(10, 2000, 'La descripción') })}
      />
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: editando ? '1fr 1fr 1fr' : '1fr 1fr' }, mt: 1 }}>
        <Controller
          name="area"
          control={control}
          rules={{ required: 'Selecciona un área' }}
          render={({ field }) => (
            <TextField select label="Área" {...field} error={!!errors.area} helperText={errors.area?.message}>
              {AREAS.map((a) => (
                <MenuItem key={a} value={a}>
                  {a}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <Controller
          name="prioridad"
          control={control}
          rules={{ required: 'Selecciona una prioridad' }}
          render={({ field }) => (
            <TextField select label="Prioridad" {...field} error={!!errors.prioridad} helperText={errors.prioridad?.message}>
              {PRIORIDADES.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        {editando && (
          <Controller
            name="estado"
            control={control}
            render={({ field }) => (
              <TextField select label="Estado" {...field}>
                {ESTADOS.map((e) => (
                  <MenuItem key={e} value={e}>
                    {e}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        )}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 3 }}>
        <Button component={RouterLink} to={editando ? `/solicitudes/${id}` : '/solicitudes'} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={22} color="inherit" /> : editando ? 'Guardar cambios' : 'Crear solicitud'}
        </Button>
      </Box>
    </Paper>
  );
}
