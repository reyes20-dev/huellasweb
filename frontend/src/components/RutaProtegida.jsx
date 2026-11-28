import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protege un grupo de rutas: si no hay sesión, redirige a /login
 * recordando la página a la que se quería entrar.
 */
export default function RutaProtegida() {
  const { estaAutenticado } = useAuth();
  const ubicacion = useLocation();
  return estaAutenticado
    ? <Outlet />
    : <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
}
