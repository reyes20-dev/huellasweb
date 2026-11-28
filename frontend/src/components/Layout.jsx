import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MENU = [
  { ruta: '/', texto: 'Tablero', icono: '◧' },
  { ruta: '/propietarios', texto: 'Propietarios y pacientes', icono: '☺' },
  { ruta: '/citas', texto: 'Agenda de citas', icono: '◷' },
  { ruta: '/inventario', texto: 'Inventario', icono: '▤' },
];

/**
 * Estructura común de las páginas internas: menú lateral, encabezado y contenido.
 * <Outlet /> renderiza la página hija que corresponde a la ruta actual.
 */
export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  function salir() {
    cerrarSesion();
    navegar('/login', { replace: true });
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="marca">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          <div>
            <strong>HuellasWeb</strong>
            <span>Huellas del Llano</span>
          </div>
        </div>
        <nav>
          {MENU.map((item) => (
            <NavLink key={item.ruta} to={item.ruta} end={item.ruta === '/'}
              className={({ isActive }) => (isActive ? 'enlace activo' : 'enlace')}>
              <span aria-hidden="true">{item.icono}</span> {item.texto}
            </NavLink>
          ))}
        </nav>
        <div className="usuario">
          <div>
            <strong>{usuario?.nombre}</strong>
            <span>{usuario?.rol}</span>
          </div>
          <button type="button" className="btn btn-claro" onClick={salir}>Salir</button>
        </div>
      </aside>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  );
}
