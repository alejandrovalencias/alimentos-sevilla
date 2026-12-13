import { Alert, Box, Button, CircularProgress, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { LOGO_BLANCO, marca } from '../theme';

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
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '420px 1fr', lg: '460px 1fr' }, gridTemplateRows: { xs: 'auto 1fr', md: '1fr' }, bgcolor: 'background.default' }}>
      {/* Panel de marca */}
      <Box
        sx={{
          bgcolor: marca.azul,
          color: '#fff',
          px: { xs: 3, sm: 6, md: 6 },
          py: { xs: 3, md: 6 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: { xs: 3, md: 4 },
          borderBottom: { xs: `4px solid ${marca.azulClaro}`, md: 'none' },
          borderRight: { md: `6px solid ${marca.azulClaro}` },
        }}
      >
        <Box
          component="img"
          src={LOGO_BLANCO}
          alt="Alimentos Sevilla"
          sx={{ width: { xs: 160, sm: 190, md: 240 }, height: 'auto', display: 'block' }}
        />
        <Box sx={{ maxWidth: 340, display: { xs: 'none', md: 'block' }, pt: 3, borderTop: '1px solid rgba(255,255,255,0.25)' }}>
          <Typography sx={{ fontSize: '1.05rem', lineHeight: 1.55, opacity: 0.92 }}>
            Registra las solicitudes de tu área, revisa su análisis y avisa al equipo responsable desde un solo lugar.
          </Typography>
        </Box>
      </Box>

      {/* Formulario */}
      <Box sx={{ display: 'grid', placeItems: { xs: 'start center', md: 'center' }, p: { xs: 3, sm: 6 }, pt: { xs: 4, md: 6 } }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ width: '100%', maxWidth: 380 }}>
          <Typography variant="h5" component="h1" sx={{ mb: 0.5 }}>
            Inicia sesión
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Usa la cuenta de demostración para entrar al sistema de solicitudes.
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
          <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2, py: 1.3 }} disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Entrar'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
