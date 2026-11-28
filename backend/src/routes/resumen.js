/**
 * Indicadores del tablero principal y catálogos para formularios.
 */
const express = require('express');
const { fechaRelativa } = require('../db/database');
const { SERVICIOS } = require('./citas');
const { ESPECIES } = require('./pacientes');
const { conAlertas } = require('./productos');

/**
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {express.Router}
 */
module.exports = function rutasResumen(db) {
  const router = express.Router();

  router.get('/resumen', (req, res) => {
    const hoy = fechaRelativa(0);
    const alertas = db.prepare('SELECT * FROM productos').all().map(conAlertas).filter((p) => p.alertas.length > 0);
    res.json({
      fecha: hoy,
      citasHoy: db.prepare(`SELECT COUNT(*) AS n FROM citas WHERE fecha = ? AND estado <> 'CANCELADA'`).get(hoy).n,
      pacientes: db.prepare('SELECT COUNT(*) AS n FROM pacientes').get().n,
      propietarios: db.prepare('SELECT COUNT(*) AS n FROM propietarios').get().n,
      alertasInventario: alertas.length,
    });
  });

  router.get('/catalogos', (req, res) => {
    const profesionales = db.prepare(`SELECT nombre FROM usuarios WHERE rol = 'VETERINARIO' ORDER BY nombre`).all().map((u) => u.nombre);
    res.json({ servicios: SERVICIOS, especies: ESPECIES, profesionales });
  });

  return router;
};
