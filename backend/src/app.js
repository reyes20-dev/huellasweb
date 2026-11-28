/**
 * Construye la aplicación Express de la API REST de HuellasWeb.
 * Se separa de server.js para poder probarla sin abrir un puerto.
 */
const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');
const { requiereAutenticacion } = require('./middleware/auth');

/**
 * @param {import('node:sqlite').DatabaseSync} db conexión a la base de datos
 * @returns {express.Express} aplicación configurada
 */
function crearApp(db) {
  const app = express();
  const especificacion = YAML.parse(fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8'));

  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
  app.use(express.json());

  app.get('/api/salud', (req, res) => res.json({ estado: 'OK', servicio: 'huellasweb-api' }));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(especificacion, { customSiteTitle: 'HuellasWeb API' }));
  app.get('/api/openapi.json', (req, res) => res.json(especificacion));

  app.use('/api/auth', require('./routes/auth')(db));
  app.use('/api/propietarios', requiereAutenticacion, require('./routes/propietarios')(db));
  app.use('/api/pacientes', requiereAutenticacion, require('./routes/pacientes')(db));
  app.use('/api/citas', requiereAutenticacion, require('./routes/citas')(db));
  app.use('/api/productos', requiereAutenticacion, require('./routes/productos')(db));
  app.use('/api', requiereAutenticacion, require('./routes/resumen')(db));

  app.use((req, res) => res.status(404).json({ mensaje: `Ruta no encontrada: ${req.method} ${req.path}` }));
  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ mensaje: 'Error interno del servidor' });
  });
  return app;
}

module.exports = { crearApp };
