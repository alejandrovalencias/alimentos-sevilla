import KeyIcon from '@mui/icons-material/Key';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { mensajeError } from '../api/client';
import { listarUsuarios } from '../api/usuarios';
import { CambiarPasswordDialog } from '../components/CambiarPasswordDialog';
import { NuevoUsuarioDialog } from '../components/NuevoUsuarioDialog';
import { NOMBRE_ROL } from '../types';
import type { Rol, UsuarioListado } from '../types';
import { fechaHoraCorta } from '../utils/fecha';

function RolChip({ rol }: { rol: Rol }) {
  return <Chip size="small" label={NOMBRE_ROL[rol]} color={rol === 'admin' ? 'primary' : 'default'} variant={rol === 'admin' ? 'filled' : 'outlined'} />;
}

/** Gestión de usuarios (solo administradores). */
export function UsuariosPage() {
  const theme = useTheme();
  const movil = useMediaQuery(theme.breakpoints.down('md'));
  const [usuarios, setUsuarios] = useState<UsuarioListado[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const [clavePara, setClavePara] = useState<UsuarioListado | null>(null);
  const botonClave = (u: UsuarioListado) => (
    <Button size="small" startIcon={<KeyIcon />} onClick={() => setClavePara(u)} aria-label={`Cambiar contraseña de ${u.email}`}>
      Cambiar contraseña
    </Button>
  );

  const cargar = useCallback(async () => {
    setError(null);
    try {
      setUsuarios(await listarUsuarios());
    } catch (e) {
      setError(mensajeError(e));
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 1 }}>
        <Box>
          <Typography variant="h5" component="h1">
            Usuarios
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Los administradores gestionan usuarios y pueden eliminar solicitudes.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setNuevo(true)}>
          Nuevo usuario
        </Button>
      </Box>

      {aviso && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setAviso(null)}>
          {aviso}
        </Alert>
      )}

      {error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void cargar()}>
              Reintentar
            </Button>
          }
        >
          {error}
        </Alert>
      ) : !usuarios ? (
        <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
          <CircularProgress aria-label="Cargando usuarios" />
        </Box>
      ) : movil ? (
        <Stack spacing={1.5}>
          {usuarios.map((u) => (
            <Card key={u.id} variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {u.nombre}
                  </Typography>
                  <RolChip rol={u.rol} />
                </Box>
                <Typography variant="body2" sx={{ wordBreak: 'break-all' }}>
                  {u.email}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Creado {fechaHoraCorta(u.createdAt)}
                </Typography>
              </CardContent>
              <CardActions sx={{ pt: 0, px: 2, pb: 1.5 }}>{botonClave(u)}</CardActions>
            </Card>
          ))}
        </Stack>
      ) : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell>Creado</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {usuarios.map((u) => (
                <TableRow key={u.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{u.nombre}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <RolChip rol={u.rol} />
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{fechaHoraCorta(u.createdAt)}</TableCell>
                  <TableCell align="right" sx={{ py: 0.5 }}>
                    {botonClave(u)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <CambiarPasswordDialog
        usuario={clavePara}
        onCerrar={() => setClavePara(null)}
        onCambiada={(email) => {
          setClavePara(null);
          setAviso(`Contraseña de ${email} actualizada.`);
        }}
      />
      <NuevoUsuarioDialog
        abierto={nuevo}
        onCerrar={() => setNuevo(false)}
        onCreado={(email) => {
          setNuevo(false);
          setAviso(`Usuario ${email} creado.`);
          void cargar();
        }}
      />
    </>
  );
}
