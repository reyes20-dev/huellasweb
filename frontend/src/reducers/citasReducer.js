/**
 * Reducer de la agenda de citas. Centraliza en una función pura todas las
 * transiciones de estado de la pantalla, lo que la hace fácil de probar.
 */

/**
 * Devuelve la fecha de hoy en formato AAAA-MM-DD (hora local).
 * @returns {string}
 */
export function hoy() {
  const f = new Date();
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

export const estadoInicial = {
  fecha: hoy(),
  citas: [],
  cargando: false,
  error: '',
  mensaje: '',
};

export const ACCIONES = {
  CAMBIAR_FECHA: 'CAMBIAR_FECHA',
  CARGA_INICIADA: 'CARGA_INICIADA',
  CARGA_EXITOSA: 'CARGA_EXITOSA',
  CARGA_FALLIDA: 'CARGA_FALLIDA',
  CITA_CREADA: 'CITA_CREADA',
  CITA_ACTUALIZADA: 'CITA_ACTUALIZADA',
  LIMPIAR_MENSAJES: 'LIMPIAR_MENSAJES',
};

/**
 * @param {typeof estadoInicial} estado estado actual
 * @param {{type: string, payload?: any}} accion acción despachada
 * @returns {typeof estadoInicial} nuevo estado
 */
export function citasReducer(estado, accion) {
  let nuevo = estado;
  switch (accion.type) {
    case ACCIONES.CAMBIAR_FECHA:
      nuevo = { ...estado, fecha: accion.payload, mensaje: '', error: '' };
      break;
    case ACCIONES.CARGA_INICIADA:
      nuevo = { ...estado, cargando: true, error: '' };
      break;
    case ACCIONES.CARGA_EXITOSA:
      nuevo = { ...estado, cargando: false, citas: accion.payload };
      break;
    case ACCIONES.CARGA_FALLIDA:
      nuevo = { ...estado, cargando: false, error: accion.payload };
      break;
    case ACCIONES.CITA_CREADA: {
      // Solo se agrega a la lista si es de la fecha que se está viendo.
      const cita = accion.payload;
      const citas = cita.fecha === estado.fecha
        ? [...estado.citas, cita].sort((a, b) => a.hora.localeCompare(b.hora))
        : estado.citas;
      nuevo = { ...estado, citas, error: '', mensaje: `Cita agendada para ${cita.paciente} el ${cita.fecha} a las ${cita.hora}` };
      break;
    }
    case ACCIONES.CITA_ACTUALIZADA:
      nuevo = {
        ...estado,
        citas: estado.citas.map((c) => (c.id === accion.payload.id ? accion.payload : c)),
        mensaje: `La cita de ${accion.payload.paciente} quedó ${accion.payload.estado.toLowerCase()}`,
      };
      break;
    case ACCIONES.LIMPIAR_MENSAJES:
      nuevo = { ...estado, mensaje: '', error: '' };
      break;
    default:
      nuevo = estado;
  }
  return nuevo;
}
