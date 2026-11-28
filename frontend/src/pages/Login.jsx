import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mensajeDeError } from '../api/cliente';
import Aviso from '../components/Aviso';

/**
 * Pantalla de inicio de sesión. Usa useState para el formulario controlado.
 */
export default function Login() {
  const { iniciarSesion, estaAutenticado } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [form, setForm] = useState({ correo: '', clave: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  /** Actualiza el campo del formulario que cambió. */
  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function enviar(e) {
    e.preventDefault();
    if (!form.correo || !form.clave) {
      setError('Ingrese el correo y la contraseña');
    } else {
      setEnviando(true);
      try {
        await iniciarSesion(form.correo, form.clave);
        navegar(ubicacion.state?.desde || '/', { replace: true });
      } catch (err) {
        setError(mensajeDeError(err));
      } finally {
        setEnviando(false);
      }
    }
  }

  return estaAutenticado ? <Navigate to="/" replace /> : (
    <div className="login">
      <form className="tarjeta login-tarjeta" onSubmit={enviar} noValidate>
        <img src="/favicon.svg" alt="" width="56" height="56" />
        <h1>HuellasWeb</h1>
        <p className="sub">Centro Veterinario Huellas del Llano</p>
        <label htmlFor="correo">Correo</label>
        <input id="correo" name="correo" type="email" value={form.correo} onChange={cambiar} autoComplete="username" />
        <label htmlFor="clave">Contraseña</label>
        <input id="clave" name="clave" type="password" value={form.clave} onChange={cambiar} autoComplete="current-password" />
        <Aviso tipo="error">{error}</Aviso>
        <button className="btn btn-primario" type="submit" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
        <p className="pista">Demo: admin@huellas.co · Huellas2026*</p>
      </form>
    </div>
  );
}
