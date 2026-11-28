import { useState } from 'react';
import cliente, { mensajeDeError } from '../api/cliente';
import useConsulta from '../hooks/useConsulta';
import Aviso from '../components/Aviso';

const ETIQUETAS = { EXISTENCIA_BAJA: 'Existencia baja', PROXIMO_A_VENCER: 'Vence en ≤ 30 días' };

/**
 * Inventario con alertas de existencia mínima y vencimiento, y registro de movimientos.
 */
export default function Inventario() {
  const [soloAlertas, setSoloAlertas] = useState(false);
  const productos = useConsulta(`/productos?soloAlertas=${soloAlertas}`);
  const [aviso, setAviso] = useState({ tipo: 'exito', texto: '' });

  async function mover(producto, cantidad) {
    try {
      await cliente.patch(`/productos/${producto.id}/movimiento`, { cantidad });
      setAviso({ tipo: 'exito', texto: `${cantidad > 0 ? 'Entrada' : 'Salida'} de ${Math.abs(cantidad)} unidad(es) de ${producto.nombre}` });
      productos.recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  return (
    <>
      <header className="encabezado">
        <div>
          <h1>Inventario</h1>
          <p>Control por lote con alertas de existencia y vencimiento</p>
        </div>
        <label className="check">
          <input type="checkbox" checked={soloAlertas} onChange={(e) => setSoloAlertas(e.target.checked)} />
          Ver solo productos con alerta
        </label>
      </header>
      <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
      <section className="tarjeta">
        <table className="tabla">
          <thead><tr><th>Producto</th><th>Tipo</th><th>Lote</th><th>Vence</th><th>Existencia</th><th>Mínimo</th><th>Alertas</th><th>Movimiento</th></tr></thead>
          <tbody>
            {productos.datos?.map((p) => (
              <tr key={p.id} className={p.alertas.length ? 'fila-alerta' : ''}>
                <td>{p.nombre}</td><td>{p.tipo}</td><td>{p.lote}</td><td>{p.fecha_vencimiento}</td>
                <td><strong>{p.existencia}</strong></td><td>{p.existencia_minima}</td>
                <td>{p.alertas.map((a) => <span key={a} className="chip chip-alerta">{ETIQUETAS[a]}</span>)}</td>
                <td className="acciones">
                  <button type="button" className="btn btn-claro btn-mini" onClick={() => mover(p, -1)} aria-label={`Restar 1 a ${p.nombre}`}>−1</button>
                  <button type="button" className="btn btn-claro btn-mini" onClick={() => mover(p, 10)} aria-label={`Sumar 10 a ${p.nombre}`}>+10</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
