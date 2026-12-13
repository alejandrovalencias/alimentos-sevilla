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

/** Mismos límites que valida el backend (DTO) y la base de datos. */
const LIMITES = {
  titulo: { min: 3, max: 120, nombre: 'El título' },
  descripcion: { min: 10, max: 2000, nombre: 'La descripción' },
} as const;

const largo = ({ min, max, nombre }: { min: number; max: number; nombre: string }) => (v: string) => {
  const n = v.trim().length;
  return (n >= min && n <= max) || `${nombre} debe tener entre ${min} y ${max} caracteres`;
};

/** Ayuda bajo el campo: error (si hay) o el rango permitido, y el contador actual/máximo. */
function Ayuda({ error, valor, min, max }: { error?: string; valor: string; min: number; max: number }) {
  return (
    <Box component="span" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
      <span>{error ?? `Entre ${min} y ${max} caracteres`}</span>
      <span aria-label="Caracteres usados">{`${valor.length}/${max}`}</span>
    </Box>
  );
}

export function SolicitudFormPage() {
  const { id } = useParams();
  const editando = !!id;
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(editando);
  const [error, setError] = useState<string | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError: setErrorCampo,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ defaultValues: VACIO });
  const titulo = watch('titulo') ?? '';
  const descripcion = watch('descripcion') ?? '';

  useEffect(() => {
    if (!id) return;
    obtenerSolicitud(id)
      .then((s) => reset({ titulo: s.titulo, descripcion: s.descripcion, area: s.area, prioridad: s.prioridad, estado: s.estado }))
      .catch((e) => setErrorCarga(mensajeError(e)))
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

  // Si no se pudo cargar la solicitud a editar, no se muestra un formulario vacío editable.
  if (errorCarga) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" component={RouterLink} to="/solicitudes">
            Volver
          </Button>
        }
      >
        {errorCarga}
      </Alert>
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
        slotProps={{ htmlInput: { maxLength: LIMITES.titulo.max } }}
        error={!!errors.titulo}
        helperText={<Ayuda error={errors.titulo?.message} valor={titulo} {...LIMITES.titulo} />}
        {...register('titulo', { required: 'El título es obligatorio', validate: largo(LIMITES.titulo) })}
      />
      <TextField
        label="Descripción"
        fullWidth
        multiline
        minRows={4}
        margin="normal"
        slotProps={{ htmlInput: { maxLength: LIMITES.descripcion.max } }}
        error={!!errors.descripcion}
        helperText={<Ayuda error={errors.descripcion?.message} valor={descripcion} {...LIMITES.descripcion} />}
        {...register('descripcion', { required: 'La descripción es obligatoria', validate: largo(LIMITES.descripcion) })}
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
