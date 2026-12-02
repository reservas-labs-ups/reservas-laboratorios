import { useState } from "react";
import { CalendarDays, CircleX } from "lucide-react";
import { cancelarReserva } from "../../services/reservaService.js";
import { ESTADOS_RESERVA } from "../../utils/estados.js";
import { formatoFecha, puedeCancelar, textoFranja } from "../../utils/fechas.js";
import "./historial.css";

function HistorialReservas({ reservas, cargando, onCambio }) {
  const [error, setError] = useState("");

  async function cancelar(reserva) {
    if (!window.confirm(`¿Cancelar la reserva de ${reserva.labNombre} del ${formatoFecha(reserva.dia)}?`)) return;
    setError("");
    try {
      await cancelarReserva(reserva.codigo);
      await onCambio();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="historial-reservas">
      <header>
        <h2>
          <CalendarDays /> Mis reservas
        </h2>
        <p>Historial completo. Puedes cancelar las reservas que aún no inician.</p>
      </header>

      {error && (
        <p className="mensaje-error" role="alert">
          {error}
        </p>
      )}

      <div className="historial-tabla">
        <table>
          <thead>
            <tr>
              <th>Laboratorio</th>
              <th>Reserva</th>
              <th>Fecha</th>
              <th>Horario</th>
              <th>Asignatura</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="7">Cargando reservas...</td>
              </tr>
            ) : reservas.length === 0 ? (
              <tr>
                <td colSpan="7">Todavía no tienes reservas.</td>
              </tr>
            ) : (
              reservas.map((reserva) => {
                const estado = ESTADOS_RESERVA[reserva.estado];
                return (
                  <tr key={reserva.codigo}>
                    <td>{reserva.labNombre}</td>
                    <td>{reserva.equipoCodigo ? `Equipo ${reserva.equipoInventario}` : "Laboratorio completo"}</td>
                    <td>{formatoFecha(reserva.dia)}</td>
                    <td>{textoFranja(reserva)}</td>
                    <td>{reserva.materia}</td>
                    <td>
                      <span className={`estado-historial ${estado.clase}`}>{estado.nombre}</span>
                      {reserva.mensaje && <small>{reserva.mensaje}</small>}
                    </td>
                    <td>
                      {puedeCancelar(reserva) && (
                        <button className="btn-cancelar-historial" type="button" onClick={() => cancelar(reserva)}>
                          <CircleX size={16} /> Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default HistorialReservas;
