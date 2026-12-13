import { Alert, Box, Button, CircularProgress, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { mensajeError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Espiga } from '../components/Marca';
import { marca } from '../theme';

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
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '5fr 4fr' }, gridTemplateRows: { xs: 'auto 1fr', md: '1fr' }, bgcolor: 'background.default' }}>
      {/* Panel de marca */}
      <Box
        sx={{
          bgcolor: marca.oliva,
          color: '#fff',
          px: { xs: 3, sm: 6, md: 8 },
          py: { xs: 3.5, md: 8 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: { xs: 'flex-start', md: 'space-between' },
          gap: 3,
          borderBottom: { xs: `4px solid ${marca.trigo}`, md: 'none' },
          borderRight: { md: `6px solid ${marca.trigo}` },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: { xs: 'center', md: 'flex-start' }, flexDirection: { xs: 'row', md: 'column' }, gap: { xs: 1.5, md: 3 } }}>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Espiga size={96} />
          </Box>
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Espiga size={52} />
          </Box>
          <Typography
            component="p"
            sx={{
              fontFamily: '"Bricolage Grotesque Variable", sans-serif',
              fontWeight: 750,
              letterSpacing: '-0.03em',
              lineHeight: 0.95,
              fontSize: { xs: '2.2rem', sm: '2.8rem', md: '5rem', lg: '5.75rem' },
            }}
          >
            Alimentos
            <br />
            Sevilla
          </Typography>
        </Box>
        <Box sx={{ maxWidth: 420, display: { xs: 'none', md: 'block' } }}>
          <Typography sx={{ fontSize: '1.15rem', lineHeight: 1.5, opacity: 0.92 }}>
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
