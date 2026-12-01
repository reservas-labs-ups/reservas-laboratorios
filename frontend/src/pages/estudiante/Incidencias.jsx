import { AlertTriangle, Send } from "lucide-react";
import "./style/incidencias.css";

function IncidenciasEstudiante() {
  const reservas = [
    {
      id: 1,
      laboratorio: "Laboratorio de Redes 01",
      fecha: "30 nov 2026",
      horario: "10:00 - 12:00",
      estado: "Aprobada",
    },
    {
      id: 2,
      laboratorio: "Laboratorio de Desarrollo 02",
      fecha: "28 nov 2026",
      horario: "14:00 - 16:00",
      estado: "Aprobada",
    },
    {
      id: 3,
      laboratorio: "Laboratorio de Bases de Datos",
      fecha: "25 nov 2026",
      horario: "08:00 - 10:00",
      estado: "Aprobada",
    },
    {
      id: 4,
      laboratorio: "Laboratorio de Informática 04",
      fecha: "23 nov 2026",
      horario: "16:00 - 18:00",
      estado: "Finalizada",
    },
  ];

  return (
    <section className="incidencias-estudiante">
      <header className="incidencias-header">
        <h1>Incidencias</h1>
        <p>
          Consulta tus reservas y reporta problemas con los equipos o
          laboratorios.
        </p>
      </header>

      <section className="contenido-incidencias-estudiante">
        <section className="lista-reservas-incidencias">
          <header className="header-reservas-incidencias">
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
                      className={`estado-reserva-incidencia ${reserva.estado.toLowerCase()}`}
                    >
                      {reserva.estado}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="btn-reportar-reserva">
                      <AlertTriangle size={16} />
                      Reportar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="formulario-incidencia-estudiante">
          <header className="header-formulario-incidencia">
            <div>
              <h2>Reportar un problema</h2>
              <p>
                Describe el problema que encontraste durante el uso del
                laboratorio o equipo.
              </p>
            </div>
          </header>

          <form className="form-incidencia-estudiante">
            <div className="campo-incidencia-estudiante">
              <label htmlFor="reserva-incidencia">Reserva relacionada</label>
              <select id="reserva-incidencia" name="reserva">
                <option value="">Selecciona una reserva</option>
                {reservas.map((reserva) => (
                  <option key={reserva.id} value={reserva.id}>
                    {reserva.laboratorio} - {reserva.fecha}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo-incidencia-estudiante">
              <label htmlFor="descripcion-incidencia">Descripción</label>
              <textarea
                id="descripcion-incidencia"
                name="descripcion"
                placeholder="Describe el problema que encontraste..."
              />
            </div>

            <button type="submit" className="btn-registrar-incidencia">
              <Send size={18} />
              Registrar incidencia
            </button>
          </form>
        </section>
      </section>
    </section>
  );
}

export default IncidenciasEstudiante;
