import { Clock, CheckCircle, XCircle, CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";
import { obtenerResumenReservas } from "../../services/reservaService";
import "./style/reservas.css";

function Reservas() {
  const [resumen, setResumen] = useState({
    pendientes: 0,
    aprobadas: 0,
    rechazadas: 0,
  });

  async function cargarResumen() {
    try {
      const datos = await obtenerResumenReservas();
      setResumen(datos);
    } catch (error) {
      console.error("Error al cargar el resumen de reservas:", error);
    }
  }

  useEffect(() => {
    cargarResumen();
  }, []);

  return (
    <section className="dashboard-admin">
      {/* Encabezado */}
      <header className="dashboard-page-header">
        <h1>Reservas</h1>
        <p>Gestiona las solicitudes de reserva de laboratorios.</p>
      </header>

      {/* Resumen */}
      <section className="dashboard-resumen">
        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <Clock />
          </div>

          <div className="desc-resumen-card">
            <h1>Pendientes</h1>
            <h2>{resumen.pendientes}</h2>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <CheckCircle />
          </div>

          <div className="desc-resumen-card">
            <h1>Aprobadas</h1>
            <h2>{resumen.aprobadas}</h2>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <XCircle />
          </div>

          <div className="desc-resumen-card">
            <h1>Rechazadas</h1>
            <h2>{resumen.rechazadas}</h2>
          </div>
        </aside>
      </section>

      {/* Lista de reservas */}
      <section className="dashboard-reservas">
        <header className="dashboard-header">
          <CalendarDays />
          <h1>Solicitudes de reserva</h1>
        </header>

        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Solicitante</th>
              <th>Laboratorio</th>
              <th>Fecha y horario</th>
              <th>Motivo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>R-0158</td>
              <td>María Torres (Docente)</td>
              <td>Lab. 2 – Redes</td>
              <td>29 Nov. – 14:00 a 16:00</td>
              <td>Práctica de configuración</td>
              <td>
                <span className="estado-reserva pendiente">Pendiente</span>
              </td>
              <td>
                <div className="acciones-reserva">
                  <button className="btn-aceptar" type="button">
                    Aprobar
                  </button>
                  <button className="btn-rechazar" type="button">
                    Rechazar
                  </button>
                </div>
              </td>
            </tr>

            <tr>
              <td>R-0159</td>
              <td>Carlos Andrade (Docente)</td>
              <td>Lab. 1 – Base de Datos</td>
              <td>30 Nov. – 10:00 a 12:00</td>
              <td>Clase – Gestión de BD</td>
              <td>
                <span className="estado-reserva pendiente">Pendiente</span>
              </td>
              <td>
                <div className="acciones-reserva">
                  <button className="btn-aceptar" type="button">
                    Aprobar
                  </button>
                  <button className="btn-rechazar" type="button">
                    Rechazar
                  </button>
                </div>
              </td>
            </tr>

            <tr>
              <td>R-0157</td>
              <td>Pedro Jiménez (Estudiante)</td>
              <td>Lab. 3 – Programación</td>
              <td>28 Nov. – 15:00 a 17:00</td>
              <td>Proyecto grupal</td>
              <td>
                <span className="estado-reserva aprobada">Aprobada</span>
              </td>
              <td>—</td>
            </tr>

            <tr>
              <td>R-0156</td>
              <td>Laura Méndez (Docente)</td>
              <td>Lab. 2 – Redes</td>
              <td>28 Nov. – 08:00 a 10:00</td>
              <td>Práctica de redes</td>
              <td>
                <span className="estado-reserva rechazada">Rechazada</span>
              </td>
              <td>—</td>
            </tr>

            <tr>
              <td>R-0155</td>
              <td>Andrés Flores (Estudiante)</td>
              <td>Lab. 1 – Base de Datos</td>
              <td>27 Nov. – 13:00 a 15:00</td>
              <td>Proyecto de base de datos</td>
              <td>
                <span className="estado-reserva aprobada">Aprobada</span>
              </td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </section>
    </section>
  );
}

export default Reservas;
