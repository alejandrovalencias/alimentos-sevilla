import { Alert, Box, Button, CircularProgress, Paper, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { useAuth } from '../auth/AuthContext';

interface Form {
  email: string;
  password: string;
}

export function LoginPage() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ defaultValues: { email: '', password: '' } });

  if (usuario) return <Navigate to="/solicitudes" replace />;

  const onSubmit = async (d: Form) => {
    setError(null);
    try {
      await login(d.email.trim(), d.password);
      const desde = (location.state as { desde?: string } | null)?.desde;
      navigate(desde && desde !== '/login' ? desde : '/solicitudes', { replace: true });
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, bgcolor: 'background.default' }}>
      <Paper component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ p: { xs: 3, sm: 4 }, width: '100%', maxWidth: 400 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 0.5 }}>
          Gestión de solicitudes
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Inicia sesión con el usuario de demostración.
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <TextField
          label="Email"
          type="email"
          autoComplete="username"
          fullWidth
          margin="normal"
          error={!!errors.email}
          helperText={errors.email?.message}
          {...register('email', { required: 'El email es obligatorio' })}
        />
        <TextField
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          fullWidth
          margin="normal"
          error={!!errors.password}
          helperText={errors.password?.message}
          {...register('password', { required: 'La contraseña es obligatoria' })}
        />
        <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2 }} disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Entrar'}
        </Button>
      </Paper>
    </Box>
  );
}
