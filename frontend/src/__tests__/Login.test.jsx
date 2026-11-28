import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Login from '../pages/Login';
import cliente from '../api/cliente';

/** Renderiza el login dentro de los proveedores que necesita. */
function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<p>Tablero</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('valida que los campos no estén vacíos', () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ingrese el correo y la contraseña');
  });

  it('inicia sesión con Axios y navega al tablero', async () => {
    vi.spyOn(cliente, 'post').mockResolvedValue({
      data: { token: 'abc', usuario: { id: 1, nombre: 'Admin', rol: 'ADMIN' } },
    });
    renderLogin();
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'admin@huellas.co' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Huellas2026*' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    await waitFor(() => expect(screen.getByText('Tablero')).toBeInTheDocument());
    expect(cliente.post).toHaveBeenCalledWith('/auth/login', { correo: 'admin@huellas.co', clave: 'Huellas2026*' });
  });

  it('muestra el mensaje del servidor si las credenciales fallan', async () => {
    vi.spyOn(cliente, 'post').mockRejectedValue({ response: { status: 401, data: { mensaje: 'Correo o contraseña incorrectos' } } });
    renderLogin();
    fireEvent.change(screen.getByLabelText('Correo'), { target: { value: 'x@y.co' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'mala' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
  });
});
