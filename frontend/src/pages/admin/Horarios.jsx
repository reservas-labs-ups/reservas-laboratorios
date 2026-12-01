import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { obtenerHorarios } from "../../services/horarioService.js";
import {
  crearBloqueo,
  eliminarBloqueo,
  obtenerBloqueos,
} from "../../services/bloqueoService.js";
import api from "../../services/api.js";
import Calendar from "../../components/calendar/Calendar.jsx";
import "./style/horarios.css";

function fechaLocal(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function inicioSemana(fecha) {
  const dia = new Date(`${fecha}T00:00:00`);
  dia.setDate(dia.getDate() - ((dia.getDay() + 6) % 7));
  return fechaLocal(dia);
}

const tipos = { C: "Clase fija", M: "Mantenimiento", F: "Feriado" };

function Horarios() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [bloqueos, setBloqueos] = useState([]);
  const [laboratorioCodigo, setLaboratorioCodigo] = useState("");
  const [semana, setSemana] = useState(() =>
    inicioSemana(fechaLocal(new Date())),
  );
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [formulario, setFormulario] = useState({
    fecha: "",
    tipo: "M",
    motivo: "",
    horarioCodigo: "",
    laboratorioCodigo: "",
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarCalendario = useCallback(async () => {
    if (!laboratorioCodigo) return;
    setCargando(true);
    setError("");
    try {
      const datos = await api.get(
        `/laboratorios/${laboratorioCodigo}/disponibilidad?semana=${semana}`,
      );
      setDisponibilidad(datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [laboratorioCodigo, semana]);

  const cargarBloqueos = useCallback(async () => {
    try {
      setBloqueos(await obtenerBloqueos());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    Promise.all([obtenerLaboratorios(), obtenerHorarios()])
      .then(([labs, franjas]) => {
        setLaboratorios(labs);
        setHorarios(franjas);
        if (labs.length) setLaboratorioCodigo(String(labs[0].codigo));
      })
      .catch((err) => setError(err.message));
    cargarBloqueos();
  }, [cargarBloqueos]);

  useEffect(() => {
    cargarCalendario();
  }, [cargarCalendario]);

  function moverSemana(delta) {
    const fecha = new Date(`${semana}T00:00:00`);
    fecha.setDate(fecha.getDate() + delta * 7);
    setSemana(fechaLocal(fecha));
  }

  async function guardarBloqueo(evento) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    setMensaje("");
    try {
      await crearBloqueo({
        ...formulario,
        horarioCodigo: formulario.horarioCodigo || undefined,
        laboratorioCodigo: formulario.laboratorioCodigo || undefined,
      });
      setMensaje("Bloqueo registrado.");
      setFormulario({
        fecha: "",
        tipo: "M",
        motivo: "",
        horarioCodigo: "",
        laboratorioCodigo: "",
      });
      await Promise.all([cargarBloqueos(), cargarCalendario()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrarBloqueo(bloqueo) {
    if (
      !window.confirm(
        `¿Eliminar el bloqueo "${bloqueo.motivo}" del ${bloqueo.fecha}?`,
      )
    )
      return;
    setError("");
    setMensaje("");
    try {
      await eliminarBloqueo(bloqueo.codigo);
      setMensaje("Bloqueo eliminado.");
      await Promise.all([cargarBloqueos(), cargarCalendario()]);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="dashboard-admin pagina-horarios">
      <header className="dashboard-page-header">
        <h1>Horarios y bloqueos</h1>
        <p>
          Consulta la disponibilidad y gestiona clases fijas, mantenimientos y
          feriados. Las franjas horarias se mantienen según el horario
          establecido.
        </p>
      </header>

      <section className="horarios-panel">
        <header className="dashboard-header">
          <CalendarDays />
          <div>
            <h2>Calendario de disponibilidad</h2>
            <p>
              Muestra las reservas y bloqueos registrados para el laboratorio.
            </p>
          </div>
        </header>
        <div className="calendario-controles">
          <label>
            Laboratorio
            <select
              value={laboratorioCodigo}
              onChange={(evento) => setLaboratorioCodigo(evento.target.value)}
            >
              {laboratorios.map((lab) => (
                <option key={lab.codigo} value={lab.codigo}>
                  {lab.nombre}
                </option>
              ))}
            </select>
          </label>
          <div className="navegacion-semana">
            <button
              type="button"
              aria-label="Semana anterior"
              onClick={() => moverSemana(-1)}
            >
              <ChevronLeft />
            </button>
            <span>Semana del {semana}</span>
            <button
              type="button"
              aria-label="Semana siguiente"
              onClick={() => moverSemana(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        {cargando ? (
          <p>Cargando calendario...</p>
        ) : disponibilidad ? (
          <Calendar disponibilidad={disponibilidad} />
        ) : (
          <p>Selecciona un laboratorio para consultar el calendario.</p>
        )}
      </section>

      <section className="horarios-panel">
        <header className="dashboard-header">
          <Plus />
          <div>
            <h2>Registrar bloqueo</h2>
            <p>
              Un bloqueo puede aplicar a un laboratorio y franja específicos o a
              todos.
            </p>
          </div>
        </header>
        <form className="formulario-bloqueo" onSubmit={guardarBloqueo}>
          <label>
            Fecha
            <input
              type="date"
              required
              value={formulario.fecha}
              onChange={(e) =>
                setFormulario({ ...formulario, fecha: e.target.value })
              }
            />
          </label>
          <label>
            Tipo
            <select
              value={formulario.tipo}
              onChange={(e) =>
                setFormulario({ ...formulario, tipo: e.target.value })
              }
            >
              <option value="C">Clase fija</option>
              <option value="M">Mantenimiento</option>
              <option value="F">Feriado</option>
            </select>
          </label>
          <label>
            Laboratorio
            <select
              value={formulario.laboratorioCodigo}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  laboratorioCodigo: e.target.value,
                })
              }
            >
              <option value="">Todos los laboratorios</option>
              {laboratorios.map((lab) => (
                <option key={lab.codigo} value={lab.codigo}>
                  {lab.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Franja
            <select
              value={formulario.horarioCodigo}
              onChange={(e) =>
                setFormulario({ ...formulario, horarioCodigo: e.target.value })
              }
            >
              <option value="">Todo el día</option>
              {horarios.map((horario) => (
                <option key={horario.codigo} value={horario.codigo}>
                  {String(horario.horaInicio).padStart(2, "0")}:00–
                  {String(horario.horaFinal).padStart(2, "0")}:00
                </option>
              ))}
            </select>
          </label>
          <label className="motivo-bloqueo">
            Motivo
            <input
              required
              maxLength="250"
              value={formulario.motivo}
              onChange={(e) =>
                setFormulario({ ...formulario, motivo: e.target.value })
              }
              placeholder="Ej. mantenimiento preventivo"
            />
          </label>
          <button
            className="btn-nuevo-horario"
            type="submit"
            disabled={guardando}
          >
            <Plus size={17} />
            {guardando ? "Guardando..." : "Registrar bloqueo"}
          </button>
        </form>
        {error && (
          <p className="horarios-mensaje error" role="alert">
            {error}
          </p>
        )}
        {mensaje && (
          <p className="horarios-mensaje exito" role="status">
            {mensaje}
          </p>
        )}
        <div className="tabla-horarios-wrap">
          <table className="tabla-horarios tabla-bloqueos">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Laboratorio</th>
                <th>Franja</th>
                <th>Motivo</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {bloqueos.length ? (
                bloqueos.map((bloqueo) => (
                  <tr key={bloqueo.codigo}>
                    <td>{bloqueo.fecha}</td>
                    <td>{tipos[bloqueo.tipo] ?? bloqueo.tipo}</td>
                    <td>{bloqueo.laboratorio ?? "Todos"}</td>
                    <td>
                      {bloqueo.horaInicio == null
                        ? "Todo el día"
                        : `${String(bloqueo.horaInicio).padStart(2, "0")}:00–${String(bloqueo.horaFinal).padStart(2, "0")}:00`}
                    </td>
                    <td>{bloqueo.motivo}</td>
                    <td>
                      <button
                        className="btn-eliminar-bloqueo"
                        type="button"
                        aria-label="Eliminar bloqueo"
                        onClick={() => borrarBloqueo(bloqueo)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No hay bloqueos registrados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default Horarios;
