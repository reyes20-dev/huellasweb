# HuellasWeb

Aplicación web para la gestión de propietarios, pacientes, agenda de citas e inventario del **Centro Veterinario Huellas del Llano** (Villavicencio, Meta), caso de referencia académico.

Proyecto de la **Electiva: Desarrollo de Aplicaciones Web**, Corporación Universitaria Iberoamericana.
Autor: **David Julián Reyes Cruz**. Docente: Diana Toquica. Noviembre de 2026.

![Tablero](docs/capturas/02-tablero.png)

## Tecnologías

| Capa | Tecnología |
|---|---|
| Front-end | React 19 + Vite, React Router, Context API, hooks (`useState`, `useEffect`, `useContext`, `useReducer`) y Axios |
| Back-end | Node.js 22 + Express 5, API REST con autenticación JWT |
| Documentación de la API | OpenAPI 3 + Swagger UI (`/api/docs`) |
| Base de datos | SQLite (módulo nativo `node:sqlite`) |
| Pruebas | Back-end: `node:test` + Supertest · Front-end: Vitest + Testing Library |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

## Estructura

```
huellasweb/
├── backend/                 API REST
│   ├── openapi.yaml         contrato de la API (Swagger)
│   ├── src/
│   │   ├── app.js           configuración de Express y rutas
│   │   ├── server.js        punto de entrada
│   │   ├── db/database.js   esquema y datos de ejemplo
│   │   ├── middleware/      autenticación JWT y roles
│   │   └── routes/          auth, propietarios, pacientes, citas, productos, resumen
│   └── test/                pruebas de integración
├── frontend/                cliente React
│   └── src/
│       ├── api/cliente.js   instancia de Axios con interceptores
│       ├── context/         AuthContext (Context API)
│       ├── hooks/           useConsulta (hook personalizado)
│       ├── reducers/        citasReducer (useReducer)
│       ├── components/      Layout, RutaProtegida, Aviso
│       ├── pages/           Login, Tablero, Propietarios, Citas, Inventario
│       └── __tests__/       pruebas con Vitest
└── docs/                    documento de la actividad y capturas
```

## Cómo ejecutarlo

Requisitos: **Node.js 22.13 o superior**.

```bash
# 1. API (puerto 3000)
cd backend
npm install
npm start
# Swagger: http://localhost:3000/api/docs

# 2. Front-end (puerto 5173), en otra terminal
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

Usuarios de prueba (contraseña `Huellas2026*`):

| Correo | Rol |
|---|---|
| admin@huellas.co | ADMIN |
| recepcion@huellas.co | RECEPCION |
| camila.rojas@huellas.co | VETERINARIO |

## Pruebas

```bash
cd backend && npm test     # 10 pruebas de integración de la API
cd frontend && npm test    # 7 pruebas del reducer y del login
```

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Inicia sesión y devuelve un JWT |
| GET/POST | `/api/propietarios` | Lista (con búsqueda `?q=`) y registra propietarios |
| GET/POST | `/api/pacientes` | Lista y registra pacientes |
| GET/POST | `/api/citas` | Agenda por fecha; rechaza cruces de horario (409) |
| PATCH | `/api/citas/{id}/estado` | Confirma, atiende o cancela una cita |
| GET | `/api/productos` | Inventario con alertas de existencia y vencimiento |
| PATCH | `/api/productos/{id}/movimiento` | Entrada o salida de inventario |
| GET | `/api/resumen` | Indicadores del tablero |

## Despliegue

- **API:** `backend/Dockerfile` permite publicarla en cualquier servicio de contenedores (por ejemplo Render o Railway). Variables: ver `backend/.env.example`.
- **Front-end:** `npm run build` genera `frontend/dist`, un sitio estático que se publica en Vercel o Netlify (`vercel.json` redirige las rutas a `index.html`). Definir `VITE_API_URL` con la URL pública de la API.
- **Integración continua:** cada `push` a `main` ejecuta las pruebas de ambos proyectos y el build del front-end.

## Documento de la actividad

[`docs/Actividad_4_-_Electiva_Desarrollo_Web_-_David_Reyes_Cruz.docx`](docs/)
