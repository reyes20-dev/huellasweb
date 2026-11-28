import { describe, expect, it } from 'vitest';
import { ACCIONES, citasReducer, estadoInicial } from '../reducers/citasReducer';

const cita = (id, hora, estado = 'PROGRAMADA') => ({ id, hora, estado, fecha: '2026-12-01', paciente: `P${id}` });

describe('citasReducer', () => {
  it('ordena por hora la cita creada en la fecha visible', () => {
    const inicio = { ...estadoInicial, fecha: '2026-12-01', citas: [cita(1, '10:00')] };
    const fin = citasReducer(inicio, { type: ACCIONES.CITA_CREADA, payload: cita(2, '08:30') });
    expect(fin.citas.map((c) => c.id)).toEqual([2, 1]);
    expect(fin.mensaje).toMatch(/08:30/);
  });

  it('no agrega a la lista una cita de otra fecha', () => {
    const inicio = { ...estadoInicial, fecha: '2026-12-02', citas: [] };
    const fin = citasReducer(inicio, { type: ACCIONES.CITA_CREADA, payload: cita(3, '09:00') });
    expect(fin.citas).toHaveLength(0);
  });

  it('reemplaza la cita actualizada sin mutar el estado anterior', () => {
    const inicio = { ...estadoInicial, citas: [cita(1, '10:00')] };
    const fin = citasReducer(inicio, { type: ACCIONES.CITA_ACTUALIZADA, payload: cita(1, '10:00', 'CONFIRMADA') });
    expect(fin.citas[0].estado).toBe('CONFIRMADA');
    expect(inicio.citas[0].estado).toBe('PROGRAMADA');
  });

  it('guarda el error y detiene la carga', () => {
    const fin = citasReducer({ ...estadoInicial, cargando: true }, { type: ACCIONES.CARGA_FALLIDA, payload: 'Sin conexión' });
    expect(fin).toMatchObject({ cargando: false, error: 'Sin conexión' });
  });
});
