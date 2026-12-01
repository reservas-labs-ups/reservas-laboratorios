import { AlertTriangle, CalendarDays, Send } from "lucide-react";
import "./style/incidencias.css";

function Incidencias() {
  const reservas = [
    {
      id: 1,
      laboratorio: "Laboratorio de Redes 01",
      fecha: "02 dic 2026",
      horario: "11:00 - 13:00",
      estado: "Aprobada",
    },
    {
      id: 2,
      laboratorio: "Laboratorio de Sistemas",
      fecha: "04 dic 2026",
      horario: "09:00 - 11:00",
      estado: "Pendiente",
    },
    {
      id: 3,
      laboratorio: "Laboratorio de Bases de Datos",
      fecha: "05 dic 2026",
      horario: "14:00 - 16:00",
      estado: "Aprobada",
    },
    {
      id: 4,
      laboratorio: "Laboratorio de Informática 04",
      fecha: "06 dic 2026",
      horario: "16:00 - 18:00",
      estado: "Finalizada",
    },
  ];

  return (
    <section className="incidencias-docente">
      <header className="incidencias-docente-header">
        <h1>Incidencias</h1>
        <p>
          Consulta tus reservas y reporta problemas con los equipos o
          laboratorios.
        </p>
      </header>

      <section className="contenido-incidencias-docente">
        <section className="lista-reservas-docente">
          <header className="header-lista-reservas-docente">
            <CalendarDays />
            <div>
              <h2>Mis reservas</h2>
              <p>Reservas sobre las que puedes reportar una incidencia.</p>
            </div>
          </header>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Laboratorio / Equipo</th>
                <th>Fecha</th>
                <th>Horario</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {reservas.map((reserva) => (
                <tr key={reserva.id}>
                  <td>{reserva.id}</td>
                  <td>{reserva.laboratorio}</td>
                  <td>{reserva.fecha}</td>
                  <td>{reserva.horario}</td>
                  <td>
                    <span
                      className={`estado-reserva-incidencia-docente ${reserva.estado.toLowerCase()}`}
                    >
                      {reserva.estado}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="btn-reportar-docente">
                      <AlertTriangle size={16} />
                      Reportar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="formulario-incidencia-docente">
          <header className="header-form-incidencia-docente">
            <div>
              <h2>Reportar un problema</h2>
              <p>
                Describe el problema que encontraste durante el uso del
                laboratorio o equipo.
              </p>
            </div>
          </header>

          <form>
            <div className="campo-incidencia-docente">
              <label htmlFor="reserva-docente-incidencia">
                Reserva relacionada
              </label>

              <select id="reserva-docente-incidencia" name="reserva">
                <option value="">Selecciona una reserva</option>
                {reservas.map((reserva) => (
                  <option key={reserva.id} value={reserva.id}>
                    {reserva.laboratorio} - {reserva.fecha}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo-incidencia-docente">
              <label htmlFor="descripcion-docente-incidencia">
                Descripción
              </label>

              <textarea
                id="descripcion-docente-incidencia"
                name="descripcion"
                placeholder="Describe el problema que encontraste..."
              />
            </div>

            <button type="submit" className="btn-registrar-incidencia-docente">
              <Send size={18} />
              Registrar incidencia
            </button>
          </form>
        </section>
      </section>
    </section>
  );
}

export default Incidencias;
