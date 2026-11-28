import axios from 'axios';

/**
 * Cliente HTTP único de la aplicación.
 * En desarrollo usa '/api' (proxy de Vite); en producción, la URL de VITE_API_URL.
 */
const cliente = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

/** Clave con la que se guarda la sesión en localStorage. */
export const CLAVE_SESION = 'huellasweb.sesion';

// Interceptor de solicitud: agrega el token JWT si hay una sesión guardada.
cliente.interceptors.request.use((config) => {
  const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null');
  if (sesion?.token) {
    config.headers.Authorization = `Bearer ${sesion.token}`;
  }
  return config;
});

// Interceptor de respuesta: si el token expiró, limpia la sesión y vuelve al login.
cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !esLogin) {
      localStorage.removeItem(CLAVE_SESION);
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

/**
 * Extrae un mensaje legible de un error de Axios.
 * @param {unknown} error error lanzado por una petición
 * @returns {string} mensaje para mostrar al usuario
 */
export function mensajeDeError(error) {
  const datos = error?.response?.data;
  let mensaje = 'No fue posible conectar con el servidor';
  if (datos?.errores?.length) {
    mensaje = datos.errores.join('. ');
  } else if (datos?.mensaje) {
    mensaje = datos.mensaje;
  }
  return mensaje;
}

export default cliente;
