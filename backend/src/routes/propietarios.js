/**
 * CRUD de propietarios y consulta de sus pacientes.
 */
const express = require('express');
const { permiteRoles } = require('../middleware/auth');

/**
 * Valida los campos obligatorios de un propietario.
 * @param {object} cuerpo datos recibidos
 * @returns {string[]} lista de errores (vacía si es válido)
 */
function validarPropietario(cuerpo) {
  const errores = [];
  if (!cuerpo.documento || !/^\d{5,12}$/.test(String(cuerpo.documento))) {
    errores.push('El documento debe tener entre 5 y 12 dígitos');
  }
  if (!cuerpo.nombre || String(cuerpo.nombre).trim().length < 3) {
    errores.push('El nombre debe tener al menos 3 caracteres');
  }
  if (!cuerpo.telefono || !/^\d{7,10}$/.test(String(cuerpo.telefono))) {
    errores.push('El teléfono debe tener entre 7 y 10 dígitos');
  }
  if (cuerpo.autoriza_datos !== true) {
    errores.push('Se requiere la autorización de tratamiento de datos (Ley 1581 de 2012)');
  }
  return errores;
}

/**
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {express.Router}
 */
module.exports = function rutasPropietarios(db) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const filtro = `%${req.query.q || ''}%`;
    const filas = db.prepare(`
      SELECT p.*, COUNT(pa.id) AS total_pacientes
      FROM propietarios p LEFT JOIN pacientes pa ON pa.propietario_id = p.id
      WHERE p.nombre LIKE ? OR p.documento LIKE ?
      GROUP BY p.id ORDER BY p.nombre`).all(filtro, filtro);
    res.json(filas.map((f) => ({ ...f, autoriza_datos: f.autoriza_datos === 1 })));
  });

  router.get('/:id', (req, res) => {
    const propietario = db.prepare('SELECT * FROM propietarios WHERE id = ?').get(req.params.id);
    if (propietario) {
      const pacientes = db.prepare('SELECT * FROM pacientes WHERE propietario_id = ? ORDER BY nombre').all(propietario.id);
      res.json({ ...propietario, autoriza_datos: propietario.autoriza_datos === 1, pacientes });
    } else {
      res.status(404).json({ mensaje: 'Propietario no encontrado' });
    }
  });

  router.post('/', (req, res) => {
    const cuerpo = req.body || {};
    const errores = validarPropietario(cuerpo);
    const existe = cuerpo.documento
      ? db.prepare('SELECT id FROM propietarios WHERE documento = ?').get(String(cuerpo.documento))
      : undefined;
    if (errores.length > 0) {
      res.status(400).json({ mensaje: 'Datos inválidos', errores });
    } else if (existe) {
      res.status(409).json({ mensaje: 'Ya existe un propietario con ese documento' });
    } else {
      const resultado = db.prepare(`INSERT INTO propietarios (documento, nombre, telefono, correo, autoriza_datos)
        VALUES (?, ?, ?, ?, 1)`).run(String(cuerpo.documento), cuerpo.nombre.trim(), String(cuerpo.telefono), cuerpo.correo || null);
      const creado = db.prepare('SELECT * FROM propietarios WHERE id = ?').get(resultado.lastInsertRowid);
      res.status(201).json({ ...creado, autoriza_datos: true });
    }
  });

  router.delete('/:id', permiteRoles('ADMIN'), (req, res) => {
    const resultado = db.prepare('DELETE FROM propietarios WHERE id = ?').run(req.params.id);
    if (resultado.changes > 0) {
      res.status(204).end();
    } else {
      res.status(404).json({ mensaje: 'Propietario no encontrado' });
    }
  });

  return router;
};
