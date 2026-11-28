/**
 * Pruebas de integración de la API con node:test y supertest.
 * Cada suite usa una base de datos en memoria para no depender de datos previos.
 */
const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { abrirBaseDeDatos, fechaRelativa } = require('../src/db/database');
const { crearApp } = require('../src/app');

describe('API HuellasWeb', () => {
  let app;
  let token;

  before(async () => {
    app = crearApp(abrirBaseDeDatos(':memory:'));
    const respuesta = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'admin@huellas.co', clave: 'Huellas2026*' });
    token = respuesta.body.token;
  });

  it('rechaza credenciales incorrectas con 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ correo: 'admin@huellas.co', clave: 'mala' });
    assert.equal(res.status, 401);
  });

  it('protege las rutas sin token', async () => {
    const res = await request(app).get('/api/propietarios');
    assert.equal(res.status, 401);
  });

  it('lista los propietarios sembrados', async () => {
    const res = await request(app).get('/api/propietarios').set('Authorization', `Bearer ${token}`);
    assert.equal(res.status, 200);
    assert.ok(res.body.length >= 3);
  });

  it('exige autorización de tratamiento de datos al crear un propietario', async () => {
    const res = await request(app).post('/api/propietarios').set('Authorization', `Bearer ${token}`)
      .send({ documento: '1000200300', nombre: 'Pedro Pérez', telefono: '3001112233', autoriza_datos: false });
    assert.equal(res.status, 400);
    assert.match(res.body.errores.join(' '), /1581/);
  });

  it('crea un propietario válido', async () => {
    const res = await request(app).post('/api/propietarios').set('Authorization', `Bearer ${token}`)
      .send({ documento: '1000200300', nombre: 'Pedro Pérez', telefono: '3001112233', autoriza_datos: true });
    assert.equal(res.status, 201);
    assert.equal(res.body.nombre, 'Pedro Pérez');
  });

  it('impide agendar dos citas al mismo profesional en el mismo horario (409)', async () => {
    const cita = { paciente_id: 1, servicio: 'Consulta general', profesional: 'Dra. Camila Rojas', fecha: fechaRelativa(3), hora: '11:00' };
    const primera = await request(app).post('/api/citas').set('Authorization', `Bearer ${token}`).send(cita);
    const segunda = await request(app).post('/api/citas').set('Authorization', `Bearer ${token}`).send({ ...cita, paciente_id: 2 });
    assert.equal(primera.status, 201);
    assert.equal(segunda.status, 409);
  });

  it('no permite pasar una cita ATENDIDA a CONFIRMADA (422)', async () => {
    const res = await request(app).patch('/api/citas/4/estado').set('Authorization', `Bearer ${token}`).send({ estado: 'CONFIRMADA' });
    assert.equal(res.status, 422);
  });

  it('marca alertas de existencia baja y vencimiento próximo', async () => {
    const res = await request(app).get('/api/productos?soloAlertas=true').set('Authorization', `Bearer ${token}`);
    const vacuna = res.body.find((p) => p.nombre === 'Vacuna antirrábica');
    assert.deepEqual(vacuna.alertas, ['EXISTENCIA_BAJA', 'PROXIMO_A_VENCER']);
  });

  it('no deja la existencia en negativo (422)', async () => {
    const res = await request(app).patch('/api/productos/3/movimiento').set('Authorization', `Bearer ${token}`).send({ cantidad: -100 });
    assert.equal(res.status, 422);
  });

  it('publica la especificación OpenAPI', async () => {
    const res = await request(app).get('/api/openapi.json');
    assert.equal(res.body.info.title, 'HuellasWeb API');
  });
});
