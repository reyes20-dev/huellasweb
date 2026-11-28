/**
 * Punto de entrada: abre la base de datos y levanta el servidor HTTP.
 */
const { abrirBaseDeDatos } = require('./db/database');
const { crearApp } = require('./app');

const PUERTO = Number(process.env.PORT) || 3000;
const app = crearApp(abrirBaseDeDatos());

app.listen(PUERTO, () => {
  console.log(`HuellasWeb API escuchando en http://localhost:${PUERTO}`);
  console.log(`Documentación Swagger en http://localhost:${PUERTO}/api/docs`);
});
