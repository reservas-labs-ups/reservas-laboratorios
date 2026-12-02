import { useEffect, useState } from "react";
import { CalendarDays, Clock, AlertTriangle, Monitor } from "lucide-react";
import { NavLink } from "react-router";
import { obtenerReservas } from "../../services/reservaService.js";
import { obtenerIncidencias } from "../../services/incidenciaService.js";
import "./style/dashboard.css";

const estado = {
  P: "Pendiente",
  A: "Aprobada",
  R: "Rechazada",
  C: "Cancelada",
  F: "Finalizada",
};

function fechaHoy() {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
}

function DashboardDocente() {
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

  const proximas = [...reservas]
    .filter(
      (reserva) =>
        reserva.dia >= fechaHoy() && ["P", "A"].includes(reserva.estado),
    )
    .sort((a, b) =>
      `${a.dia}T${String(a.horaInicio).padStart(2, "0")}`.localeCompare(
        `${b.dia}T${String(b.horaInicio).padStart(2, "0")}`,
      ),
    )
    .slice(0, 5);
  const recientes = incidencias.slice(0, 5);

  return (
    <section className="dashboard-docente">
      <header className="dashboard-page-header">
        <h1>Panel docente</h1>
        <p>Resumen de tus reservas y reportes.</p>
      </header>
      <section className="resumen-docente">
        <article className="card-resumen-docente">
          <CalendarDays />
          <div>
            <h3>Mis reservas</h3>
            <h2>{reservas.length}</h2>
          </div>
        </article>
        <article className="card-resumen-docente">
          <Clock />
          <div>
            <h3>Reservas pendientes</h3>
            <h2>
              {reservas.filter((reserva) => reserva.estado === "P").length}
            </h2>
          </div>
        </article>
        <article className="card-resumen-docente">
          <AlertTriangle />
          <div>
            <h3>Mis incidencias</h3>
            <h2>{incidencias.length}</h2>
          </div>
        </article>
      </section>
      {error && (
        <p className="mensaje-pagina-docente error" role="alert">
          No se pudo cargar el panel: {error}
        </p>
      )}
      {cargando ? (
        <p>Cargando información...</p>
      ) : (
        <>
          <section className="panel-dashboard-docente">
            <header className="header-panel-docente">
              <h2>
                <CalendarDays /> Mis próximas reservas
              </h2>
              <NavLink to="/docente/reservas">Ver todas</NavLink>
            </header>
            <div className="tabla-docente-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Laboratorio</th>
                    <th>Fecha</th>
                    <th>Horario</th>
                    <th>Asignatura</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {proximas.length ? (
                    proximas.map((reserva) => (
                      <tr key={reserva.codigo}>
                        <td>{reserva.labNombre}</td>
                        <td>{reserva.dia}</td>
                        <td>
                          {String(reserva.horaInicio).padStart(2, "0")}:00–
                          {String(reserva.horaFinal).padStart(2, "0")}:00
                        </td>
                        <td>{reserva.materia}</td>
                        <td>
                          <span
                            className={`estado-docente ${estado[reserva.estado].toLowerCase()}`}
                          >
                            {estado[reserva.estado]}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">No tienes reservas próximas.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel-dashboard-docente">
            <header className="header-panel-docente">
              <h2>
                <AlertTriangle /> Mis incidencias recientes
              </h2>
              <NavLink to="/docente/incidencias">Ver todas</NavLink>
            </header>
            <div className="tabla-docente-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Laboratorio</th>
                    <th>Descripción</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recientes.length ? (
                    recientes.map((incidencia) => (
                      <tr key={incidencia.codigo}>
                        <td>
                          <Monitor size={16} /> {incidencia.equipoInventario}
                        </td>
                        <td>{incidencia.laboratorio}</td>
                        <td>{incidencia.descripcion}</td>
                        <td>
                          {incidencia.estado === "P"
                            ? "Pendiente"
                            : incidencia.estado === "R"
                              ? "En revisión"
                              : "Arreglada"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4">Todavía no has reportado incidencias.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </section>
  );
}

export default DashboardDocente;
