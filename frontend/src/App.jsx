import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RutaProtegida from './components/RutaProtegida';
import Login from './pages/Login';
import Tablero from './pages/Tablero';
import Propietarios from './pages/Propietarios';
import Citas from './pages/Citas';
import Inventario from './pages/Inventario';

/**
 * Mapa de rutas de la aplicación. Las rutas internas quedan anidadas
 * dentro de RutaProtegida y comparten el Layout.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<Tablero />} />
          <Route path="propietarios" element={<Propietarios />} />
          <Route path="citas" element={<Citas />} />
          <Route path="inventario" element={<Inventario />} />
        </Route>
      </Route>
      <Route path="*" element={<div className="login"><div className="tarjeta"><h1>404</h1><p>Página no encontrada.</p><Link to="/">Volver al inicio</Link></div></div>} />
    </Routes>
  );
}
