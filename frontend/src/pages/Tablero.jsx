import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useConsulta from '../hooks/useConsulta';
import { hoy } from '../reducers/citasReducer';

/**
 * Tablero con los indicadores del día y la agenda de hoy.
 */
export default function Tablero() {
  const { usuario } = useAuth();
  const resumen = useConsulta('/resumen');
  const citas = useConsulta(`/citas?fecha=${hoy()}`);
  const r = resumen.datos;

  const indicadores = [
    { titulo: 'Citas de hoy', valor: r?.citasHoy, enlace: '/citas' },
    { titulo: 'Pacientes', valor: r?.pacientes, enlace: '/propietarios' },
    { titulo: 'Propietarios', valor: r?.propietarios, enlace: '/propietarios' },
    { titulo: 'Alertas de inventario', valor: r?.alertasInventario, enlace: '/inventario', alerta: r?.alertasInventario > 0 },
  ];

  return (
    <>
      <header className="encabezado">
        <div>
          <h1>Hola, {usuario?.nombre?.split(' ')[0]}</h1>
          <p>Resumen del {r?.fecha ?? hoy()}</p>
        </div>
      </header>
      <section className="indicadores">
        {indicadores.map((i) => (
          <Link key={i.titulo} to={i.enlace} className={`tarjeta indicador${i.alerta ? ' alerta' : ''}`}>
            <span>{i.titulo}</span>
            <strong>{resumen.cargando ? '…' : i.valor}</strong>
          </Link>
        ))}
      </section>
      <section className="tarjeta">
        <h2>Agenda de hoy</h2>
        {citas.cargando && <p>Cargando…</p>}
        {citas.datos?.length === 0 && <p className="vacio">No hay citas para hoy.</p>}
        {citas.datos?.length > 0 && (
          <table className="tabla">
            <thead><tr><th>Hora</th><th>Paciente</th><th>Servicio</th><th>Profesional</th><th>Estado</th></tr></thead>
            <tbody>
              {citas.datos.map((c) => (
                <tr key={c.id}>
                  <td>{c.hora}</td><td>{c.paciente} <small>({c.especie})</small></td>
                  <td>{c.servicio}</td><td>{c.profesional}</td>
                  <td><span className={`chip chip-${c.estado.toLowerCase()}`}>{c.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
