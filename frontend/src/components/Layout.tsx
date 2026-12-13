import LogoutIcon from '@mui/icons-material/Logout';
import { AppBar, Box, Button, Container, IconButton, Toolbar, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { Link as RouterLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down('sm'));

  const salir = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" elevation={0} color="primary">
        <Toolbar sx={{ gap: 1 }}>
          <Typography
            component={RouterLink}
            to="/solicitudes"
            variant="h6"
            sx={{ flexGrow: 1, color: 'inherit', textDecoration: 'none', fontWeight: 700 }}
          >
            {movil ? 'Solicitudes' : 'Gestión de solicitudes'}
          </Typography>
          {!movil && <Typography variant="body2">{usuario?.nombre}</Typography>}
          {movil ? (
            <Tooltip title="Cerrar sesión">
              <IconButton color="inherit" onClick={salir} aria-label="Cerrar sesión">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          ) : (
            <Button color="inherit" startIcon={<LogoutIcon />} onClick={salir}>
              Cerrar sesión
            </Button>
          )}
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}
