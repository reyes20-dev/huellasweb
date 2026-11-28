/**
 * Rutas de autenticación: inicio de sesión y perfil del usuario actual.
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const { firmarToken, requiereAutenticacion } = require('../middleware/auth');

/**
 * @param {import('node:sqlite').DatabaseSync} db
 * @returns {express.Router}
 */
module.exports = function rutasAuth(db) {
  const router = express.Router();

  router.post('/login', (req, res) => {
    const { correo, clave } = req.body || {};
    const usuario = correo
      ? db.prepare('SELECT * FROM usuarios WHERE correo = ?').get(String(correo).toLowerCase())
      : undefined;
    if (usuario && clave && bcrypt.compareSync(String(clave), usuario.clave_hash)) {
      const datos = { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol };
      res.json({ token: firmarToken(datos), usuario: datos });
    } else {
      res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }
  });

  router.get('/perfil', requiereAutenticacion, (req, res) => {
    res.json({ id: req.usuario.sub, nombre: req.usuario.nombre, correo: req.usuario.correo, rol: req.usuario.rol });
  });

  return router;
};
