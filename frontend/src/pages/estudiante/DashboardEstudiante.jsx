import {
  CalendarDays,
  Clock,
  AlertTriangle,
  CheckCircle,
  Laptop,
} from "lucide-react";
import "./style/dashboard.css";

function DashboardEstudiante() {
  return (
    <section className="dashboard-estudiante">
      <div className="resumen-estudiante">
        <article className="card-resumen-estudiante">
          <div className="icon-resumen-estudiante">
            <Clock />
          </div>
          <div className="desc-resumen-estudiante">
            <h3>Reservas pendientes</h3>
            <h2>2</h2>
          </div>
        </article>

        <article className="card-resumen-estudiante">
          <div className="icon-resumen-estudiante">
            <CalendarDays />
          </div>
          <div className="desc-resumen-estudiante">
            <h3>Reservas aprobadas</h3>
            <h2>3</h2>
          </div>
        </article>

        <article className="card-resumen-estudiante">
          <div className="icon-resumen-estudiante">
            <AlertTriangle />
          </div>
          <div className="desc-resumen-estudiante">
            <h3>Incidencias reportadas</h3>
            <h2>1</h2>
          </div>
        </article>
      </div>

      <div className="dashboard-reservas-estudiante">
        <div className="header-dashboard-estudiante">
          <h2>
            <CalendarDays /> Mis próximas reservas
          </h2>
          <a href="/estudiante/reservas">Ver todas</a>
        </div>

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
            <tr>
              <td>Laboratorio de Redes</td>
              <td>02/12/2026</td>
              <td>11:00 - 13:00</td>
              <td>
                <span className="estado-reserva-estudiante aprobada">
                  Aprobada
                </span>
              </td>
            </tr>
            <tr>
              <td>Laboratorio de Sistemas</td>
              <td>04/12/2026</td>
              <td>09:00 - 11:00</td>
              <td>
                <span className="estado-reserva-estudiante pendiente">
                  Pendiente
                </span>
              </td>
            </tr>
            <tr>
              <td>Laboratorio de Redes</td>
              <td>05/12/2026</td>
              <td>14:00 - 16:00</td>
              <td>
                <span className="estado-reserva-estudiante aprobada">
                  Aprobada
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="dashboard-incidencias-estudiante">
        <div className="header-dashboard-estudiante">
          <h2>
            <AlertTriangle /> Mis incidencias recientes
          </h2>
          <a href="/estudiante/incidencias">Ver todas</a>
        </div>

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
            <tr>
              <td>
                <Laptop /> PC Dell OptiPlex 7090
              </td>
              <td>El monitor pierde señal HDMI</td>
              <td>30/11/2026</td>
              <td>
                <span className="estado-incidencia-estudiante pendiente">
                  Pendiente
                </span>
              </td>
            </tr>
            <tr>
              <td>
                <Laptop /> PC Dell OptiPlex 7090
              </td>
              <td>Problemas con la conexión de red</td>
              <td>28/11/2026</td>
              <td>
                <span className="estado-incidencia-estudiante arreglada">
                  Arreglada
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default DashboardEstudiante;
