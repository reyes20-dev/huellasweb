import { useCallback, useEffect, useState } from 'react';
import cliente, { mensajeDeError } from '../api/cliente';

/**
 * Hook personalizado para hacer un GET con Axios al montar el componente
 * o cuando cambia la URL. Maneja los estados de carga y error.
 * @param {string|null} url ruta relativa a la API; null para no consultar
 * @returns {{datos: any, cargando: boolean, error: string, recargar: Function}}
 */
export default function useConsulta(url) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(Boolean(url));
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // AbortController cancela la petición si el componente se desmonta.
    const control = new AbortController();
    if (url) {
      setCargando(true);
      cliente.get(url, { signal: control.signal })
        .then((respuesta) => {
          setDatos(respuesta.data);
          setError('');
        })
        .catch((e) => {
          if (e.name !== 'CanceledError') {
            setError(mensajeDeError(e));
          }
        })
        .finally(() => setCargando(false));
    }
    return () => control.abort();
  }, [url, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  return { datos, cargando, error, recargar };
}
