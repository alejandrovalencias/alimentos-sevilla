import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { detallesCampos, mensajeError } from '../api/client';
import { crearUsuario } from '../api/usuarios';
import { NOMBRE_ROL, ROLES } from '../types';
import type { NuevoUsuario } from '../types';

interface Props {
  abierto: boolean;
  onCerrar(): void;
  onCreado(email: string): void;
}

const VACIO: NuevoUsuario = { nombre: '', email: '', password: '', rol: 'usuario' };

export function NuevoUsuarioDialog({ abierto, onCerrar, onCreado }: Props) {
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError: setErrorCampo,
    formState: { errors, isSubmitting },
  } = useForm<NuevoUsuario>({ defaultValues: VACIO });

  const cerrar = () => {
    reset(VACIO);
    setError(null);
    onCerrar();
  };

  const onSubmit = async (d: NuevoUsuario) => {
    setError(null);
    try {
      const u = await crearUsuario({ ...d, nombre: d.nombre.trim(), email: d.email.trim() });
      reset(VACIO);
      onCreado(u.email);
    } catch (e) {
      detallesCampos(e).forEach((c) => setErrorCampo(c.campo as keyof NuevoUsuario, { message: c.mensajes.join('. ') }));
      setError(mensajeError(e));
    }
  };

  return (
    <Dialog open={abierto} onClose={isSubmitting ? undefined : cerrar} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <DialogTitle>Nuevo usuario</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {error}
            </Alert>
          )}
          <TextField
            label="Nombre"
            fullWidth
            margin="dense"
            error={!!errors.nombre}
            helperText={errors.nombre?.message}
            {...register('nombre', { validate: (v) => (v.trim().length >= 2 && v.trim().length <= 120) || 'El nombre debe tener entre 2 y 120 caracteres' })}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            margin="dense"
            autoComplete="off"
            error={!!errors.email}
            helperText={errors.email?.message}
            {...register('email', { required: 'El email es obligatorio', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'El email no es válido' } })}
          />
          <TextField
            label="Contraseña"
            type="password"
            fullWidth
            margin="dense"
            autoComplete="new-password"
            error={!!errors.password}
            helperText={errors.password?.message ?? 'Mínimo 8 caracteres, con al menos una letra y un número'}
            {...register('password', {
              validate: (v) =>
                (v.length >= 8 && v.length <= 100 && /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(v) && /\d/.test(v)) ||
                'Mínimo 8 caracteres, con al menos una letra y un número',
            })}
          />
          <Controller
            name="rol"
            control={control}
            render={({ field }) => (
              <TextField select label="Rol" fullWidth margin="dense" {...field} helperText="Solo el administrador gestiona usuarios y elimina solicitudes">
                {ROLES.map((r) => (
                  <MenuItem key={r} value={r}>
                    {NOMBRE_ROL[r]}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={cerrar} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Crear usuario'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
