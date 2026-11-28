/**
 * Mensaje de éxito o error.
 * @param {{tipo?: 'exito'|'error', children: React.ReactNode}} props
 */
export default function Aviso({ tipo = 'exito', children }) {
  return children ? <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>{children}</div> : null;
}
