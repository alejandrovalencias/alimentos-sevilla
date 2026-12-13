import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { SoloAdmin } from './auth/SoloAdmin';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { NotificacionesPage } from './pages/NotificacionesPage';
import { SolicitudDetallePage } from './pages/SolicitudDetallePage';
import { SolicitudFormPage } from './pages/SolicitudFormPage';
import { SolicitudesPage } from './pages/SolicitudesPage';
import { UsuariosPage } from './pages/UsuariosPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/solicitudes" element={<SolicitudesPage />} />
          <Route path="/solicitudes/nueva" element={<SolicitudFormPage />} />
          <Route path="/solicitudes/:id" element={<SolicitudDetallePage />} />
          <Route path="/solicitudes/:id/editar" element={<SolicitudFormPage />} />
          <Route path="/notificaciones" element={<NotificacionesPage />} />
          <Route element={<SoloAdmin />}>
            <Route path="/usuarios" element={<UsuariosPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/solicitudes" replace />} />
    </Routes>
  );
}
