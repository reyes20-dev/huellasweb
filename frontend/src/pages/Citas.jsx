import { useEffect, useReducer, useState } from 'react';
import cliente, { mensajeDeError } from '../api/cliente';
import useConsulta from '../hooks/useConsulta';
import Aviso from '../components/Aviso';
import { ACCIONES, citasReducer, estadoInicial } from '../reducers/citasReducer';

const SIGUIENTE = {
  PROGRAMADA: [['CONFIRMADA', 'Confirmar'], ['CANCELADA', 'Cancelar']],
  CONFIRMADA: [['ATENDIDA', 'Atendida'], ['CANCELADA', 'Cancelar']],
  ATENDIDA: [],
  CANCELADA: [],
};

/**
 * Agenda de citas. El estado de la pantalla se maneja con useReducer
 * y la carga de datos con useEffect cada vez que cambia la fecha.
 */
export default function Citas() {
  const [estado, despachar] = useReducer(citasReducer, estadoInicial);
  const pacientes = useConsulta('/pacientes');
  const catalogos = useConsulta('/catalogos');
  const [form, setForm] = useState({ paciente_id: '', servicio: 'Consulta general', profesional: '', hora: '08:00', notas: '' });

  useEffect(() => {
    const control = new AbortController();
    despachar({ type: ACCIONES.CARGA_INICIADA });
    cliente.get(`/citas?fecha=${estado.fecha}`, { signal: control.signal })
      .then(({ data }) => despachar({ type: ACCIONES.CARGA_EXITOSA, payload: data }))
      .catch((e) => {
        if (e.name !== 'CanceledError') {
          despachar({ type: ACCIONES.CARGA_FALLIDA, payload: mensajeDeError(e) });
        }
      });
    return () => control.abort();
  }, [estado.fecha]);

  async function agendar(e) {
    e.preventDefault();
    const profesional = form.profesional || catalogos.datos?.profesionales[0];
    try {
      const { data } = await cliente.post('/citas', { ...form, profesional, paciente_id: Number(form.paciente_id), fecha: estado.fecha });
      despachar({ type: ACCIONES.CITA_CREADA, payload: data });
      setForm({ ...form, paciente_id: '', notas: '' });
    } catch (err) {
      despachar({ type: ACCIONES.CARGA_FALLIDA, payload: mensajeDeError(err) });
    }
  }

  async function cambiarEstado(id, nuevo) {
    try {
      const { data } = await cliente.patch(`/citas/${id}/estado`, { estado: nuevo });
      despachar({ type: ACCIONES.CITA_ACTUALIZADA, payload: data });
    } catch (err) {
      despachar({ type: ACCIONES.CARGA_FALLIDA, payload: mensajeDeError(err) });
    }
  }

  return (
    <>
      <header className="encabezado">
        <div>
          <h1>Agenda de citas</h1>
          <p>Sin cruces de horario por profesional</p>
        </div>
        <label className="selector-fecha">Fecha
          <input type="date" value={estado.fecha} onChange={(e) => despachar({ type: ACCIONES.CAMBIAR_FECHA, payload: e.target.value })} />
        </label>
      </header>
      <Aviso tipo="exito">{estado.mensaje}</Aviso>
      <Aviso tipo="error">{estado.error}</Aviso>
      <div className="rejilla-citas">
        <form className="tarjeta" onSubmit={agendar}>
          <h2>Agendar cita</h2>
          <label>Paciente
            <select value={form.paciente_id} onChange={(e) => setForm({ ...form, paciente_id: e.target.value })} required>
              <option value="">Seleccione…</option>
              {pacientes.datos?.map((p) => <option key={p.id} value={p.id}>{p.nombre} ({p.especie}) · {p.propietario}</option>)}
            </select>
          </label>
          <label>Servicio
            <select value={form.servicio} onChange={(e) => setForm({ ...form, servicio: e.target.value })}>
              {catalogos.datos?.servicios.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Profesional
            <select value={form.profesional} onChange={(e) => setForm({ ...form, profesional: e.target.value })}>
              {catalogos.datos?.profesionales.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>Hora<input type="time" value={form.hora} onChange={(e) => setForm({ ...form, hora: e.target.value })} required /></label>
          <label>Notas<textarea rows="2" value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></label>
          <button className="btn btn-primario" type="submit">Agendar para el {estado.fecha}</button>
        </form>
        <section className="tarjeta">
          <h2>Citas del {estado.fecha}</h2>
          {estado.cargando && <p>Cargando…</p>}
          {!estado.cargando && estado.citas.length === 0 && <p className="vacio">No hay citas para esta fecha.</p>}
          <ul className="lista-citas">
            {estado.citas.map((c) => (
              <li key={c.id}>
                <div className="hora">{c.hora}</div>
                <div className="detalle">
                  <strong>{c.paciente}</strong> <small>{c.especie} · {c.propietario} · {c.telefono}</small>
                  <div>{c.servicio} con {c.profesional}</div>
                  {c.notas && <small className="nota">{c.notas}</small>}
                </div>
                <div className="acciones">
                  <span className={`chip chip-${c.estado.toLowerCase()}`}>{c.estado}</span>
                  {SIGUIENTE[c.estado].map(([valor, texto]) => (
                    <button key={valor} type="button" className="btn btn-claro btn-mini" onClick={() => cambiarEstado(c.id, valor)}>{texto}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
