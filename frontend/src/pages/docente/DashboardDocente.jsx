import { CalendarDays, Clock, AlertTriangle, Monitor } from "lucide-react";
import "./style/dashboard.css";

function DashboardDocente() {
  const reservas = [
    {
      id: 1,
      laboratorio: "Laboratorio de Redes",
      fecha: "02/12/2026",
      horario: "11:00 - 13:00",
      estado: "Aprobada",
    },
    {
      id: 2,
      laboratorio: "Laboratorio de Sistemas",
      fecha: "04/12/2026",
      horario: "09:00 - 11:00",
      estado: "Pendiente",
    },
    {
      id: 3,
      laboratorio: "Laboratorio de Redes",
      fecha: "05/12/2026",
      horario: "14:00 - 16:00",
      estado: "Aprobada",
    },
  ];

  const incidencias = [
    {
      id: 1,
      equipo: "PC Dell OptiPlex 7090",
      descripcion: "El monitor pierde señal HDMI",
      fecha: "30/11/2026",
      estado: "Pendiente",
    },
  ];

  return (
    <section className="dashboard-docente">
      <section className="resumen-docente">
        <article className="card-resumen-docente">
          <CalendarDays />
          <div>
            <h3>Mis reservas</h3>
            <h2>3</h2>
          </div>
        </article>

        <article className="card-resumen-docente">
          <Clock />
          <div>
            <h3>Reservas pendientes</h3>
            <h2>1</h2>
          </div>
        </article>

        <article className="card-resumen-docente">
          <AlertTriangle />
          <div>
            <h3>Mis incidencias</h3>
            <h2>1</h2>
          </div>
        </article>
      </section>

      <section className="panel-dashboard-docente">
        <header className="header-panel-docente">
          <h2>
            <CalendarDays /> Mis próximas reservas
          </h2>
          <a href="/docente/reservas">Ver todas</a>
        </header>

        <table>
          <thead>
            <tr>
              <th>Laboratorio</th>
              <th>Fecha</th>
              <th>Horario</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {reservas.map((reserva) => (
              <tr key={reserva.id}>
                <td>{reserva.laboratorio}</td>
                <td>{reserva.fecha}</td>
                <td>{reserva.horario}</td>
                <td>
                  <span
                    className={`estado-docente ${reserva.estado.toLowerCase()}`}
                  >
                    {reserva.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel-dashboard-docente">
        <header className="header-panel-docente">
          <h2>
            <AlertTriangle /> Mis incidencias recientes
          </h2>
          <a href="/docente/incidencias">Ver todas</a>
        </header>

        <table>
          <thead>
            <tr>
              <th>Equipo</th>
              <th>Descripción</th>
              <th>Fecha</th>
              <th>Estado</th>
            </tr>
          </thead>

          <tbody>
            {incidencias.map((incidencia) => (
              <tr key={incidencia.id}>
                <td>
                  <Monitor size={16} /> {incidencia.equipo}
                </td>
                <td>{incidencia.descripcion}</td>
                <td>{incidencia.fecha}</td>
                <td>
                  <span
                    className={`estado-docente ${incidencia.estado.toLowerCase()}`}
                  >
                    {incidencia.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}

export default DashboardDocente;
