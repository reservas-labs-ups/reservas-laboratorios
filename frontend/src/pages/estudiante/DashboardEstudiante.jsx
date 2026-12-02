import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, CalendarDays, Clock } from "lucide-react";
import { obtenerReservas } from "../../services/reservaService.js";
import { obtenerIncidencias } from "../../services/incidenciaService.js";
import { ESTADOS_INCIDENCIA, ESTADOS_RESERVA } from "../../utils/estados.js";
import { formatoFecha, puedeCancelar, textoFranja } from "../../utils/fechas.js";
import "./style/dashboard.css";

function DashboardEstudiante() {
  const [reservas, setReservas] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([obtenerReservas(), obtenerIncidencias()])
      .then(([misReservas, misIncidencias]) => {
        setReservas(misReservas);
        setIncidencias(misIncidencias);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const proximas = reservas
    .filter((reserva) => puedeCancelar(reserva))
    .sort((a, b) => `${a.dia}${a.horaInicio}`.localeCompare(`${b.dia}${b.horaInicio}`))
    .slice(0, 5);
  const incidenciasAbiertas = incidencias.filter((incidencia) => incidencia.estado !== "A");

  const tarjetas = [
    { titulo: "Próximas reservas", valor: proximas.length, Icono: Clock },
    { titulo: "Reservas totales", valor: reservas.length, Icono: CalendarDays },
    { titulo: "Incidencias abiertas", valor: incidenciasAbiertas.length, Icono: AlertTriangle },
  ];

  return (
    <section className="dashboard-estudiante">
      <section className="resumen-estudiante">
        {tarjetas.map(({ titulo, valor, Icono }) => (
          <article className="tarjeta-estudiante" key={titulo}>
            <Icono />
            <div>
              <p>{titulo}</p>
              <h2>{cargando ? "…" : valor}</h2>
            </div>
          </article>
        ))}
      </section>

      {error && (
        <p className="mensaje-error" role="alert">
          No se pudo cargar el panel: {error}
        </p>
      )}

      <section className="panel-dashboard-estudiante">
        <header>
          <h2>
            <CalendarDays /> Mis próximas reservas
          </h2>
          <Link to="/estudiante/reservas">Reservar o ver todas</Link>
        </header>
        <div className="tabla-estudiante">
          <table>
            <thead>
              <tr>
                <th>Laboratorio</th>
                <th>Equipo</th>
                <th>Fecha</th>
                <th>Horario</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {proximas.length ? (
                proximas.map((reserva) => (
                  <tr key={reserva.codigo}>
                    <td>{reserva.labNombre}</td>
                    <td>{reserva.equipoInventario}</td>
                    <td>{formatoFecha(reserva.dia)}</td>
                    <td>{textoFranja(reserva)}</td>
                    <td>{ESTADOS_RESERVA[reserva.estado].nombre}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">{cargando ? "Cargando..." : "No tienes reservas próximas."}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel-dashboard-estudiante">
        <header>
          <h2>
            <AlertTriangle /> Mis incidencias recientes
          </h2>
          <Link to="/estudiante/incidencias">Ver todas</Link>
        </header>
        <div className="tabla-estudiante">
          <table>
            <thead>
              <tr>
                <th>Equipo</th>
                <th>Laboratorio</th>
                <th>Descripción</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {incidencias.length ? (
                incidencias.slice(0, 5).map((incidencia) => (
                  <tr key={incidencia.codigo}>
                    <td>{incidencia.equipoInventario}</td>
                    <td>{incidencia.laboratorio}</td>
                    <td>{incidencia.descripcion}</td>
                    <td>{incidencia.fecha}</td>
                    <td>{ESTADOS_INCIDENCIA[incidencia.estado].nombre}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">{cargando ? "Cargando..." : "No has reportado incidencias."}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default DashboardEstudiante;
