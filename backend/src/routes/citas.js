/**
 * Agenda de citas: consulta por fecha, creación sin cruces de horario y cambio de estado.
 */
const express = require('express');

const SERVICIOS = ['Consulta general', 'Vacunación', 'Desparasitación', 'Cirugía programada', 'Peluquería', 'Laboratorio'];
const ESTADOS = ['PROGRAMADA', 'CONFIRMADA', 'ATENDIDA', 'CANCELADA'];
const TRANSICIONES = {
  PROGRAMADA: ['CONFIRMADA', 'CANCELADA'],
  CONFIRMADA: ['ATENDIDA', 'CANCELADA'],
  ATENDIDA: [],
  CANCELADA: [],
};

const SELECT_CITA = `
  SELECT c.*, pa.nombre AS paciente, pa.especie, p.nombre AS propietario, p.telefono
  FROM citas c
  JOIN pacientes pa ON pa.id = c.paciente_id
  JOIN propietarios p ON p.id = pa.propietario_id`;

/**
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {express.Router}
 */
module.exports = function rutasCitas(db) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const filas = req.query.fecha
      ? db.prepare(`${SELECT_CITA} WHERE c.fecha = ? ORDER BY c.hora`).all(req.query.fecha)
      : db.prepare(`${SELECT_CITA} ORDER BY c.fecha DESC, c.hora`).all();
    res.json(filas);
  });

  router.post('/', (req, res) => {
    const cuerpo = req.body || {};
    const errores = [];
    if (!db.prepare('SELECT id FROM pacientes WHERE id = ?').get(cuerpo.paciente_id ?? -1)) {
      errores.push('El paciente no existe');
    }
    if (!SERVICIOS.includes(cuerpo.servicio)) {
      errores.push('Servicio no válido');
    }
    if (!cuerpo.profesional) {
      errores.push('Seleccione el profesional');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cuerpo.fecha || '')) {
      errores.push('La fecha debe tener formato AAAA-MM-DD');
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(cuerpo.hora || '')) {
      errores.push('La hora debe tener formato HH:MM');
    }
    const cruce = errores.length === 0
      ? db.prepare(`SELECT id FROM citas WHERE profesional = ? AND fecha = ? AND hora = ? AND estado <> 'CANCELADA'`)
        .get(cuerpo.profesional, cuerpo.fecha, cuerpo.hora)
      : undefined;
    if (errores.length > 0) {
      res.status(400).json({ mensaje: 'Datos inválidos', errores });
    } else if (cruce) {
      res.status(409).json({ mensaje: `${cuerpo.profesional} ya tiene una cita el ${cuerpo.fecha} a las ${cuerpo.hora}` });
    } else {
      const resultado = db.prepare(`INSERT INTO citas (paciente_id, servicio, profesional, fecha, hora, notas)
        VALUES (?, ?, ?, ?, ?, ?)`).run(cuerpo.paciente_id, cuerpo.servicio, cuerpo.profesional, cuerpo.fecha, cuerpo.hora, cuerpo.notas || null);
      res.status(201).json(db.prepare(`${SELECT_CITA} WHERE c.id = ?`).get(resultado.lastInsertRowid));
    }
  });

  router.patch('/:id/estado', (req, res) => {
    const cita = db.prepare('SELECT * FROM citas WHERE id = ?').get(req.params.id);
    const nuevo = (req.body || {}).estado;
    if (!cita) {
      res.status(404).json({ mensaje: 'Cita no encontrada' });
    } else if (!ESTADOS.includes(nuevo) || !TRANSICIONES[cita.estado].includes(nuevo)) {
      res.status(422).json({ mensaje: `No se puede pasar de ${cita.estado} a ${nuevo}` });
    } else {
      db.prepare('UPDATE citas SET estado = ? WHERE id = ?').run(nuevo, cita.id);
      res.json(db.prepare(`${SELECT_CITA} WHERE c.id = ?`).get(cita.id));
    }
  });

  return router;
};

module.exports.SERVICIOS = SERVICIOS;
