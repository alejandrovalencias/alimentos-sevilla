import LogoutIcon from '@mui/icons-material/Logout';
import { AppBar, Box, Button, Container, IconButton, Tab, Tabs, Toolbar, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { marca } from '../theme';
import { NOMBRE_ROL } from '../types';
import { useAuth } from '../auth/AuthContext';
import { Marca } from './Marca';

export function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down('sm'));
  const { pathname } = useLocation();
  const seccion = pathname.startsWith('/notificaciones') ? '/notificaciones' : pathname.startsWith('/usuarios') ? '/usuarios' : '/solicitudes';
  const esAdmin = usuario?.rol === 'admin';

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
            <Box sx={{ textAlign: 'right', mr: 1, lineHeight: 1.2 }}>
              <Typography variant="body2" sx={{ opacity: 0.95 }}>
                {usuario?.nombre}
              </Typography>
              {usuario?.rol && (
                <Typography variant="caption" sx={{ opacity: 0.75 }}>
                  {NOMBRE_ROL[usuario.rol]}
                </Typography>
              )}
            </Box>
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
      {/* Menú principal */}
      <Box component="nav" aria-label="Menú principal" sx={{ bgcolor: '#fff', borderBottom: `1px solid ${marca.borde}` }}>
        <Container maxWidth="lg">
          <Tabs value={seccion} variant={movil ? 'fullWidth' : 'standard'} sx={{ minHeight: 48, '.MuiTab-root': { minHeight: 48, fontWeight: 600, textTransform: 'none', fontSize: '0.95rem' } }}>
            <Tab label="Solicitudes" value="/solicitudes" component={RouterLink} to="/solicitudes" />
            <Tab label="Notificaciones" value="/notificaciones" component={RouterLink} to="/notificaciones" />
            {esAdmin && <Tab label="Usuarios" value="/usuarios" component={RouterLink} to="/usuarios" />}
          </Tabs>
        </Container>
      </Box>
      <Container maxWidth="lg" sx={{ py: { xs: 2.5, sm: 4 } }}>
        <Outlet />
      </Container>
    </Box>
  );
}
