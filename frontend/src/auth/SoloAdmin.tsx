import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

/** Rutas solo para administradores (el servidor también lo exige con 403). */
export function SoloAdmin() {
  const { usuario } = useAuth();
  if (usuario?.rol !== 'admin') return <Navigate to="/solicitudes" replace />;
  return <Outlet />;
}
