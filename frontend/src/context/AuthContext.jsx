import { createContext, useContext, useEffect, useState } from 'react';
import cliente, { CLAVE_SESION } from '../api/cliente';

/**
 * Contexto global de autenticación: evita pasar el usuario por props
 * a través de todos los componentes (prop drilling).
 */
const AuthContext = createContext(null);

/**
 * Proveedor que envuelve la aplicación y comparte la sesión.
 * @param {{children: React.ReactNode}} props
 */
export function AuthProvider({ children }) {
  // useState con inicialización perezosa: lee localStorage una sola vez.
  const [sesion, setSesion] = useState(() => JSON.parse(localStorage.getItem(CLAVE_SESION) || 'null'));

  // useEffect sincroniza la sesión con localStorage cada vez que cambia.
  useEffect(() => {
    if (sesion) {
      localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    } else {
      localStorage.removeItem(CLAVE_SESION);
    }
  }, [sesion]);

  /**
   * Autentica contra la API y guarda token y usuario.
   * @param {string} correo
   * @param {string} clave
   */
  async function iniciarSesion(correo, clave) {
    const { data } = await cliente.post('/auth/login', { correo, clave });
    setSesion(data);
    return data.usuario;
  }

  /** Cierra la sesión actual. */
  function cerrarSesion() {
    setSesion(null);
  }

  const valor = {
    usuario: sesion?.usuario ?? null,
    estaAutenticado: Boolean(sesion?.token),
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

/**
 * Hook personalizado que expone el contexto con useContext.
 * @returns {{usuario: object|null, estaAutenticado: boolean, iniciarSesion: Function, cerrarSesion: Function}}
 */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return contexto;
}
