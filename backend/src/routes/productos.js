/**
 * Inventario de medicamentos, vacunas, alimentos e insumos con alertas.
 */
const express = require('express');
const { fechaRelativa } = require('../db/database');

const DIAS_ALERTA_VENCIMIENTO = 30;

/**
 * Calcula las alertas de un producto.
 * @param {object} producto fila de la tabla productos
 * @returns {object} producto con la lista de alertas
 */
function conAlertas(producto) {
  const alertas = [];
  if (producto.existencia <= producto.existencia_minima) {
    alertas.push('EXISTENCIA_BAJA');
  }
  if (producto.fecha_vencimiento <= fechaRelativa(DIAS_ALERTA_VENCIMIENTO)) {
    alertas.push('PROXIMO_A_VENCER');
  }
  return { ...producto, alertas };
}

/**
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {express.Router}
 */
module.exports = function rutasProductos(db) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const productos = db.prepare('SELECT * FROM productos ORDER BY nombre').all().map(conAlertas);
    res.json(req.query.soloAlertas === 'true' ? productos.filter((p) => p.alertas.length > 0) : productos);
  });

  router.patch('/:id/movimiento', (req, res) => {
    const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id);
    const cantidad = Number((req.body || {}).cantidad);
    if (!producto) {
      res.status(404).json({ mensaje: 'Producto no encontrado' });
    } else if (!Number.isInteger(cantidad) || cantidad === 0) {
      res.status(400).json({ mensaje: 'La cantidad debe ser un entero distinto de cero' });
    } else if (producto.existencia + cantidad < 0) {
      res.status(422).json({ mensaje: `Existencia insuficiente: hay ${producto.existencia} unidades` });
    } else {
      db.prepare('UPDATE productos SET existencia = existencia + ? WHERE id = ?').run(cantidad, producto.id);
      res.json(conAlertas(db.prepare('SELECT * FROM productos WHERE id = ?').get(producto.id)));
    }
  });

  return router;
};

module.exports.conAlertas = conAlertas;
