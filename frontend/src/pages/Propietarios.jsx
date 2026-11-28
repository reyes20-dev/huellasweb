import { useState } from 'react';
import cliente, { mensajeDeError } from '../api/cliente';
import useConsulta from '../hooks/useConsulta';
import Aviso from '../components/Aviso';

const PROPIETARIO_VACIO = { documento: '', nombre: '', telefono: '', correo: '', autoriza_datos: false };
const PACIENTE_VACIO = { nombre: '', especie: 'Canino', raza: '', fecha_nacimiento: '', peso: '', propietario_id: '' };

/**
 * Registro y búsqueda de propietarios y de sus pacientes.
 */
export default function Propietarios() {
  const [busqueda, setBusqueda] = useState('');
  const propietarios = useConsulta(`/propietarios?q=${encodeURIComponent(busqueda)}`);
  const pacientes = useConsulta('/pacientes');
  const catalogos = useConsulta('/catalogos');
  const [prop, setProp] = useState(PROPIETARIO_VACIO);
  const [pac, setPac] = useState(PACIENTE_VACIO);
  const [aviso, setAviso] = useState({ tipo: 'exito', texto: '' });

  async function guardarPropietario(e) {
    e.preventDefault();
    try {
      const { data } = await cliente.post('/propietarios', prop);
      setAviso({ tipo: 'exito', texto: `Propietario ${data.nombre} registrado` });
      setProp(PROPIETARIO_VACIO);
      propietarios.recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  async function guardarPaciente(e) {
    e.preventDefault();
    try {
      const cuerpo = { ...pac, propietario_id: Number(pac.propietario_id), peso: pac.peso ? Number(pac.peso) : null };
      const { data } = await cliente.post('/pacientes', cuerpo);
      setAviso({ tipo: 'exito', texto: `Paciente ${data.nombre} registrado` });
      setPac(PACIENTE_VACIO);
      pacientes.recargar();
      propietarios.recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  return (
    <>
      <header className="encabezado">
        <div>
          <h1>Propietarios y pacientes</h1>
          <p>Registro con autorización de tratamiento de datos (Ley 1581 de 2012)</p>
        </div>
      </header>
      <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
      <div className="rejilla-2">
        <form className="tarjeta" onSubmit={guardarPropietario}>
          <h2>Nuevo propietario</h2>
          <div className="campos">
            <label>Documento<input value={prop.documento} onChange={(e) => setProp({ ...prop, documento: e.target.value })} /></label>
            <label>Nombre completo<input value={prop.nombre} onChange={(e) => setProp({ ...prop, nombre: e.target.value })} /></label>
            <label>Teléfono<input value={prop.telefono} onChange={(e) => setProp({ ...prop, telefono: e.target.value })} /></label>
            <label>Correo<input type="email" value={prop.correo} onChange={(e) => setProp({ ...prop, correo: e.target.value })} /></label>
          </div>
          <label className="check">
            <input type="checkbox" checked={prop.autoriza_datos} onChange={(e) => setProp({ ...prop, autoriza_datos: e.target.checked })} />
            El propietario autoriza el tratamiento de sus datos personales
          </label>
          <button className="btn btn-primario" type="submit">Guardar propietario</button>
        </form>
        <form className="tarjeta" onSubmit={guardarPaciente}>
          <h2>Nuevo paciente</h2>
          <div className="campos">
            <label>Nombre<input value={pac.nombre} onChange={(e) => setPac({ ...pac, nombre: e.target.value })} /></label>
            <label>Especie
              <select value={pac.especie} onChange={(e) => setPac({ ...pac, especie: e.target.value })}>
                {catalogos.datos?.especies.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Raza<input value={pac.raza} onChange={(e) => setPac({ ...pac, raza: e.target.value })} /></label>
            <label>Peso (kg)<input type="number" step="0.1" value={pac.peso} onChange={(e) => setPac({ ...pac, peso: e.target.value })} /></label>
            <label>Fecha de nacimiento<input type="date" value={pac.fecha_nacimiento} onChange={(e) => setPac({ ...pac, fecha_nacimiento: e.target.value })} /></label>
            <label>Propietario
              <select value={pac.propietario_id} onChange={(e) => setPac({ ...pac, propietario_id: e.target.value })}>
                <option value="">Seleccione…</option>
                {propietarios.datos?.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </label>
          </div>
          <button className="btn btn-primario" type="submit">Guardar paciente</button>
        </form>
      </div>
      <section className="tarjeta">
        <div className="fila-titulo">
          <h2>Propietarios registrados</h2>
          <input className="buscador" placeholder="Buscar por nombre o documento…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        <table className="tabla">
          <thead><tr><th>Documento</th><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Mascotas</th></tr></thead>
          <tbody>
            {propietarios.datos?.map((p) => (
              <tr key={p.id}><td>{p.documento}</td><td>{p.nombre}</td><td>{p.telefono}</td><td>{p.correo || '—'}</td><td>{p.total_pacientes}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="tarjeta">
        <h2>Pacientes</h2>
        <table className="tabla">
          <thead><tr><th>Nombre</th><th>Especie</th><th>Raza</th><th>Peso</th><th>Propietario</th></tr></thead>
          <tbody>
            {pacientes.datos?.map((p) => (
              <tr key={p.id}><td>{p.nombre}</td><td>{p.especie}</td><td>{p.raza || '—'}</td><td>{p.peso ?? '—'} kg</td><td>{p.propietario}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
