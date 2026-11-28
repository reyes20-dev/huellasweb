/**
 * Registro y consulta de pacientes (mascotas).
 */
const express = require('express');

const ESPECIES = ['Canino', 'Felino', 'Ave', 'Roedor', 'Reptil', 'Otro'];

/**
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {express.Router}
 */
module.exports = function rutasPacientes(db) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const filas = db.prepare(`
      SELECT pa.*, p.nombre AS propietario
      FROM pacientes pa JOIN propietarios p ON p.id = pa.propietario_id
      ORDER BY pa.nombre`).all();
    res.json(filas);
  });

  router.post('/', (req, res) => {
    const cuerpo = req.body || {};
    const errores = [];
    if (!cuerpo.nombre || String(cuerpo.nombre).trim().length < 2) {
      errores.push('El nombre del paciente es obligatorio');
    }
    if (!ESPECIES.includes(cuerpo.especie)) {
      errores.push(`La especie debe ser una de: ${ESPECIES.join(', ')}`);
    }
    const propietario = db.prepare('SELECT id FROM propietarios WHERE id = ?').get(cuerpo.propietario_id ?? -1);
    if (!propietario) {
      errores.push('El propietario no existe');
    }
    if (errores.length > 0) {
      res.status(400).json({ mensaje: 'Datos inválidos', errores });
    } else {
      const resultado = db.prepare(`INSERT INTO pacientes (nombre, especie, raza, fecha_nacimiento, peso, propietario_id)
        VALUES (?, ?, ?, ?, ?, ?)`).run(
        cuerpo.nombre.trim(), cuerpo.especie, cuerpo.raza || null,
        cuerpo.fecha_nacimiento || null, cuerpo.peso ?? null, cuerpo.propietario_id
      );
      res.status(201).json(db.prepare('SELECT * FROM pacientes WHERE id = ?').get(resultado.lastInsertRowid));
    }
  });

  return router;
};

module.exports.ESPECIES = ESPECIES;
