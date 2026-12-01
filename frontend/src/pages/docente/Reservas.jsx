import { MapPin, Users, CalendarDays, Monitor, Building2 } from "lucide-react";
import imgLab from "../../assets/imagen-laboratorio.jpeg";
import CalendarioReservas from "../../components/calendar/CalendarioReservas.jsx";
import "./style/reservas.css";

function Reservas() {
  return (
    <section className="reservas-docente">
      <header className="reservas-docente-header">
        <h1>Reservas</h1>
        <p>Consulta y reserva los espacios disponibles.</p>
      </header>

      <section className="resumen-reservas-docente">
        <article className="card-resumen-reservas-docente">
          <Building2 />
          <div>
            <p>Laboratorios disponibles</p>
            <h2>5</h2>
          </div>
        </article>

        <article className="card-resumen-reservas-docente">
          <CalendarDays />
          <div>
            <p>Mis reservas</p>
            <h2>3</h2>
          </div>
        </article>

        <article className="card-resumen-reservas-docente">
          <Monitor />
          <div>
            <p>Equipos disponibles</p>
            <h2>24</h2>
          </div>
        </article>
      </section>

      <CalendarioReservas />

      <section className="contenido-reservas-docente">
        <section className="formulario-reserva-docente">
          <header>
            <h2>Reserva de laboratorio</h2>
            <p>Selecciona un laboratorio para consultar su disponibilidad.</p>
          </header>

          <form>
            <div className="campo-reserva-docente">
              <label htmlFor="laboratorio-docente">Laboratorio</label>
              <select id="laboratorio-docente" name="laboratorio">
                <option value="">Seleccionar laboratorio</option>
                <option value="1">Laboratorio de Redes</option>
                <option value="2">Laboratorio de Sistemas</option>
                <option value="3">Laboratorio de Desarrollo</option>
              </select>
            </div>

            <div className="campo-reserva-docente">
              <label htmlFor="fecha-docente">Fecha</label>
              <input type="date" id="fecha-docente" name="fecha" />
            </div>

            <div className="campo-reserva-docente">
              <label htmlFor="horario-docente">Horario</label>
              <select id="horario-docente" name="horario">
                <option value="">Seleccionar horario</option>
              </select>
            </div>

            <div className="campo-reserva-docente">
              <label htmlFor="descripcion-docente">Descripción</label>
              <textarea
                id="descripcion-docente"
                name="descripcion"
                placeholder="Describe el motivo de tu reserva..."
              />
            </div>

            <button type="submit" className="btn-reservar-docente">
              <CalendarDays size={18} />
              Solicitar reserva
            </button>
          </form>

          <footer className="footer-reserva-docente">
            <p>¿Necesitas un equipo en lugar de un laboratorio?</p>

            <button type="button" className="btn-reservar-equipo-docente">
              <Monitor size={18} />
              Reservar un equipo
            </button>
          </footer>
        </section>

        <aside className="informacion-laboratorio-docente">
          <figure>
            <img src={imgLab} alt="Laboratorio universitario" />
          </figure>

          <section>
            <h2>Información del laboratorio</h2>

            <article className="dato-laboratorio-docente">
              <MapPin />
              <div>
                <h3>Ubicación</h3>
                <p>Cornelio Merchan</p>
              </div>
            </article>

            <article className="dato-laboratorio-docente">
              <Users />
              <div>
                <h3>Capacidad</h3>
                <p>30 estudiantes</p>
              </div>
            </article>

            <article className="dato-laboratorio-docente">
              <div>
                <h3>Descripción</h3>
                <p>Descripción del laboratorio.</p>
              </div>
            </article>
          </section>
        </aside>
      </section>
    </section>
  );
}

export default Reservas;
