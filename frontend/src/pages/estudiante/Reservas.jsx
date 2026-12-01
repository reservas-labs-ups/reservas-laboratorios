import { MapPin, Users, CalendarDays, Monitor, Building2 } from "lucide-react";
import imgLab from "../../assets/imagen-laboratorio.jpeg";
import CalendarioReservas from "../../components/calendar/CalendarioReservas.jsx";

import "./style/laboratorios.css";

function ReservasEstudiante() {
  return (
    <section className="laboratorios-estudiante">
      <header className="laboratorios-header">
        <div className="laboratorios-header-texto">
          <h1>Laboratorios</h1>
          <p>Consulta y reserva los espacios disponibles.</p>
        </div>
      </header>

      <section className="resumen-laboratorios">
        <article className="resumen-laboratorio-card">
          <Building2 size={22} />
          <div>
            <p>Laboratorios disponibles</p>
            <h2>5</h2>
          </div>
        </article>

        <article className="resumen-laboratorio-card">
          <CalendarDays size={22} />
          <div>
            <p>Mis reservas</p>
            <h2>2</h2>
          </div>
        </article>

        <article className="resumen-laboratorio-card">
          <Monitor size={22} />
          <div>
            <p>Equipos disponibles</p>
            <h2>24</h2>
          </div>
        </article>
      </section>

      <CalendarioReservas />

      <section className="laboratorios-disponibles">
        <header className="laboratorios-disponibles-header">
          <div>
            <h2>Reserva de laboratorio</h2>
            <p>Selecciona un laboratorio para consultar su disponibilidad.</p>
          </div>
        </header>

        <form className="formulario-reserva-laboratorio">
          <div className="campo-reserva-laboratorio">
            <label htmlFor="laboratorio">Laboratorio</label>
            <select id="laboratorio" name="laboratorio">
              <option value="">Seleccionar laboratorio</option>
            </select>
          </div>

          <div className="campo-reserva-laboratorio">
            <label htmlFor="fecha">Fecha</label>
            <input type="date" id="fecha" name="fecha" />
          </div>

          <div className="campo-reserva-laboratorio">
            <label htmlFor="horario">Horario</label>
            <select id="horario" name="horario">
              <option value="">Seleccionar horario</option>
            </select>
          </div>

          <div className="campo-reserva-laboratorio">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              name="descripcion"
              placeholder="Describe el motivo de tu reserva..."
            />
          </div>

          <button type="submit" className="btn-reservar-laboratorio">
            Solicitar reserva
          </button>
        </form>

        <footer className="laboratorios-disponibles-footer">
          <p>¿Necesitas un equipo en lugar de un laboratorio?</p>
          <button type="button" className="btn-reservar-espacio">
            <Monitor size={18} />
            Reservar un equipo
          </button>
        </footer>
      </section>

      <aside className="informacion-laboratorio">
        <figure className="imagen-laboratorio">
          <img src={imgLab} alt="Laboratorio universitario" />
        </figure>

        <section className="informacion-laboratorio-detalle">
          <h2>Información del laboratorio</h2>

          <article className="dato-laboratorio">
            <MapPin size={18} />
            <div>
              <h3>Ubicación</h3>
              <p>Cornelio Merchan</p>
            </div>
          </article>

          <article className="dato-laboratorio">
            <Users size={18} />
            <div>
              <h3>Capacidad</h3>
              <p>30 estudiantes</p>
            </div>
          </article>

          <article className="dato-laboratorio">
            <div>
              <h3>Descripción</h3>
              <p>Descripción del laboratorio.</p>
            </div>
          </article>
        </section>
      </aside>
    </section>
  );
}

export default ReservasEstudiante;
