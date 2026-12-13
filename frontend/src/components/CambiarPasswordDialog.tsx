import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { detallesCampos, mensajeError } from '../api/client';
import { cambiarPassword } from '../api/usuarios';

interface Props {
  usuario: { id: string; nombre: string; email: string } | null;
  onCerrar(): void;
  onCambiada(email: string): void;
}

interface Form {
  password: string;
  confirmacion: string;
}

const regla = (v: string) =>
  (v.length >= 8 && v.length <= 100 && /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(v) && /\d/.test(v)) ||
  'Mínimo 8 caracteres, con al menos una letra y un número';

/** Un administrador asigna una contraseña nueva a otro usuario. */
export function CambiarPasswordDialog({ usuario, onCerrar, onCambiada }: Props) {
  const [error, setError] = useState<string | null>(null);
  // Conserva el último usuario mostrado para que el texto no quede vacío durante la animación de cierre.
  const [mostrado, setMostrado] = useState(usuario);
  useEffect(() => {
    if (usuario) setMostrado(usuario);
  }, [usuario]);
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setError: setErrorCampo,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ defaultValues: { password: '', confirmacion: '' } });

  const cerrar = () => {
    reset();
    setError(null);
    onCerrar();
  };

  const onSubmit = async (f: Form) => {
    if (!usuario) return;
    setError(null);
    try {
      await cambiarPassword(usuario.id, f.password);
      reset();
      onCambiada(usuario.email);
    } catch (e) {
      detallesCampos(e).forEach((c) => c.campo === 'password' && setErrorCampo('password', { message: c.mensajes.join('. ') }));
      setError(mensajeError(e));
    }
  };

  return (
    <Dialog open={!!usuario} onClose={isSubmitting ? undefined : cerrar} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>Cambiar contraseña</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 1 }}>
            Nueva contraseña para <strong>{mostrado?.nombre}</strong> ({mostrado?.email}). La anterior dejará de funcionar.
          </DialogContentText>
          {error && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {error}
            </Alert>
          )}
          <TextField
            label="Nueva contraseña"
            type="password"
            fullWidth
            margin="dense"
            autoComplete="new-password"
            error={!!errors.password}
            helperText={errors.password?.message ?? 'Mínimo 8 caracteres, con al menos una letra y un número'}
            {...register('password', { validate: regla })}
          />
          <TextField
            label="Confirmar contraseña"
            type="password"
            fullWidth
            margin="dense"
            autoComplete="new-password"
            error={!!errors.confirmacion}
            helperText={errors.confirmacion?.message}
            {...register('confirmacion', { validate: (v) => v === getValues('password') || 'Las contraseñas no coinciden' })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrar} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Guardar contraseña'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
