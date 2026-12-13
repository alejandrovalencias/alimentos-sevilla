import LogoutIcon from '@mui/icons-material/Logout';
import { AppBar, Box, Button, Container, IconButton, Toolbar, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { Link as RouterLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Marca } from './Marca';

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
      <AppBar position="sticky" elevation={0} color="primary" sx={{ borderBottom: '3px solid', borderBottomColor: 'secondary.main' }}>
        <Toolbar sx={{ gap: 1, minHeight: { xs: 60, sm: 68 } }}>
          <Box component={RouterLink} to="/solicitudes" aria-label="Ir al listado de solicitudes" sx={{ flexGrow: 1, textDecoration: 'none' }}>
            <Marca alto={movil ? 32 : 40} conSubtitulo />
          </Box>
          {!movil && (
            <Typography variant="body2" sx={{ opacity: 0.9, mr: 1 }}>
              {usuario?.nombre}
            </Typography>
          )}
          {movil ? (
            <Tooltip title="Cerrar sesión">
              <IconButton color="inherit" onClick={salir} aria-label="Cerrar sesión">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          ) : (
            <Button color="inherit" variant="outlined" size="small" startIcon={<LogoutIcon />} onClick={salir} sx={{ borderColor: 'rgba(255,255,255,0.45)' }}>
              Cerrar sesión
            </Button>
          )}
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, sm: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}
