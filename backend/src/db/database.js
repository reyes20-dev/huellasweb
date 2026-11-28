/**
 * Conexión y esquema de la base de datos SQLite de HuellasWeb.
 * Usa el módulo nativo node:sqlite, por lo que no requiere instalar un motor aparte.
 */
const { DatabaseSync } = require('node:sqlite');
const bcrypt = require('bcryptjs');
const fs = require('node:fs');
const path = require('node:path');

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE,
  clave_hash TEXT NOT NULL,
  rol TEXT NOT NULL CHECK (rol IN ('ADMIN', 'RECEPCION', 'VETERINARIO'))
);
CREATE TABLE IF NOT EXISTS propietarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  telefono TEXT NOT NULL,
  correo TEXT,
  autoriza_datos INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS pacientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  especie TEXT NOT NULL,
  raza TEXT,
  fecha_nacimiento TEXT,
  peso REAL,
  propietario_id INTEGER NOT NULL REFERENCES propietarios(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS citas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
  servicio TEXT NOT NULL,
  profesional TEXT NOT NULL,
  fecha TEXT NOT NULL,
  hora TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'PROGRAMADA'
    CHECK (estado IN ('PROGRAMADA', 'CONFIRMADA', 'ATENDIDA', 'CANCELADA')),
  notas TEXT
);
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('MEDICAMENTO', 'VACUNA', 'ALIMENTO', 'INSUMO')),
  lote TEXT NOT NULL,
  fecha_vencimiento TEXT NOT NULL,
  existencia INTEGER NOT NULL DEFAULT 0,
  existencia_minima INTEGER NOT NULL DEFAULT 0
);
`;

/**
 * Devuelve una fecha desplazada n días desde hoy en formato AAAA-MM-DD.
 * @param {number} dias días a sumar (negativo para restar)
 * @returns {string} fecha ISO corta
 */
function fechaRelativa(dias) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/**
 * Carga datos de ejemplo si la base está vacía.
 * @param {DatabaseSync} db conexión abierta
 */
function sembrarDatos(db) {
  const total = db.prepare('SELECT COUNT(*) AS n FROM usuarios').get().n;
  if (total === 0) {
    const clave = bcrypt.hashSync('Huellas2026*', 10);
    const insUsuario = db.prepare('INSERT INTO usuarios (nombre, correo, clave_hash, rol) VALUES (?, ?, ?, ?)');
    insUsuario.run('Administradora Huellas', 'admin@huellas.co', clave, 'ADMIN');
    insUsuario.run('Laura Recepción', 'recepcion@huellas.co', clave, 'RECEPCION');
    insUsuario.run('Dra. Camila Rojas', 'camila.rojas@huellas.co', clave, 'VETERINARIO');
    insUsuario.run('Dr. Andrés Molina', 'andres.molina@huellas.co', clave, 'VETERINARIO');

    const insProp = db.prepare('INSERT INTO propietarios (documento, nombre, telefono, correo, autoriza_datos) VALUES (?, ?, ?, ?, ?)');
    insProp.run('1121900123', 'María Fernanda Gómez', '3104567890', 'mfgomez@correo.com', 1);
    insProp.run('86054321', 'Jorge Iván Pardo', '3209876543', 'jipardo@correo.com', 1);
    insProp.run('1122334455', 'Sandra Milena Ruiz', '3015551234', null, 1);

    const insPac = db.prepare('INSERT INTO pacientes (nombre, especie, raza, fecha_nacimiento, peso, propietario_id) VALUES (?, ?, ?, ?, ?, ?)');
    insPac.run('Toby', 'Canino', 'Criollo', '2021-03-14', 12.5, 1);
    insPac.run('Luna', 'Felino', 'Siamés', '2022-08-02', 4.1, 1);
    insPac.run('Rocky', 'Canino', 'Labrador', '2019-11-20', 31.0, 2);
    insPac.run('Kiwi', 'Ave', 'Periquito', '2024-01-10', 0.04, 3);

    const insCita = db.prepare('INSERT INTO citas (paciente_id, servicio, profesional, fecha, hora, estado, notas) VALUES (?, ?, ?, ?, ?, ?, ?)');
    insCita.run(1, 'Vacunación', 'Dra. Camila Rojas', fechaRelativa(0), '08:30', 'CONFIRMADA', 'Refuerzo antirrábica');
    insCita.run(3, 'Consulta general', 'Dr. Andrés Molina', fechaRelativa(0), '10:00', 'PROGRAMADA', 'Cojea de la pata trasera');
    insCita.run(2, 'Desparasitación', 'Dra. Camila Rojas', fechaRelativa(1), '09:00', 'PROGRAMADA', null);
    insCita.run(4, 'Consulta general', 'Dr. Andrés Molina', fechaRelativa(-2), '15:00', 'ATENDIDA', 'Control de plumaje');

    const insProd = db.prepare('INSERT INTO productos (nombre, tipo, lote, fecha_vencimiento, existencia, existencia_minima) VALUES (?, ?, ?, ?, ?, ?)');
    insProd.run('Vacuna antirrábica', 'VACUNA', 'AR-2611', fechaRelativa(20), 8, 10);
    insProd.run('Desparasitante interno 10 kg', 'MEDICAMENTO', 'DP-0925', fechaRelativa(240), 35, 15);
    insProd.run('Amoxicilina 250 mg', 'MEDICAMENTO', 'AM-1126', fechaRelativa(400), 4, 6);
    insProd.run('Concentrado cachorro 4 kg', 'ALIMENTO', 'CC-3310', fechaRelativa(180), 22, 5);
    insProd.run('Jeringas 3 ml', 'INSUMO', 'JR-0007', fechaRelativa(900), 150, 50);
  }
}

/**
 * Abre la base de datos, crea el esquema y siembra datos de ejemplo.
 * @param {string} [ruta] ruta del archivo o ':memory:' para pruebas
 * @returns {DatabaseSync} conexión lista para usar
 */
function abrirBaseDeDatos(ruta = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'huellasweb.db')) {
  if (ruta !== ':memory:') {
    fs.mkdirSync(path.dirname(ruta), { recursive: true });
  }
  const db = new DatabaseSync(ruta);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(ESQUEMA);
  sembrarDatos(db);
  return db;
}

module.exports = { abrirBaseDeDatos, fechaRelativa };
