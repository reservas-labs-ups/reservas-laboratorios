import { useCallback, useEffect, useState } from "react";
import { CalendarDays, CircleX, Plus } from "lucide-react";
import CalendarioReservas from "../../components/calendar/CalendarioReservas.jsx";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { obtenerHorarios } from "../../services/horarioService.js";
import {
  crearReserva,
  obtenerReservas,
  cambiarEstado,
} from "../../services/reservaService.js";
import api from "../../services/api.js";
import "./style/reservas.css";

function fechaLocal(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

const estadoReserva = {
  P: "Pendiente",
  A: "Aprobada",
  R: "Rechazada",
  C: "Cancelada",
  F: "Finalizada",
};

function puedeCancelar(reserva) {
  if (!["P", "A"].includes(reserva.estado)) return false;
  const inicio = new Date(
    `${reserva.dia}T${String(reserva.horaInicio).padStart(2, "0")}:00:00`,
  );
  return inicio > new Date();
}

function Reservas() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [formulario, setFormulario] = useState({
    laboratorioCodigo: "",
    horarioCodigo: "",
    materiaCodigo: "",
    dia: "",
    motivo: "",
    modalidad: "reserva",
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [versionCalendario, setVersionCalendario] = useState(0);

  const cargarReservas = useCallback(async () => {
    try {
      setReservas(await obtenerReservas());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    setCargando(true);
    Promise.all([
      obtenerLaboratorios(),
      obtenerHorarios(),
      api.get("/materias"),
      obtenerReservas(),
    ])
      .then(([labs, franjas, asignaturas, misReservas]) => {
        setLaboratorios(labs);
        setHorarios(franjas);
        setMaterias(asignaturas);
        setReservas(misReservas);
        setFormulario((actual) => ({
          ...actual,
          laboratorioCodigo: String(labs[0]?.codigo ?? ""),
          horarioCodigo: String(franjas[0]?.codigo ?? ""),
          materiaCodigo: String(asignaturas[0]?.codigo ?? ""),
          dia: fechaLocal(new Date()),
        }));
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  async function guardar(evento) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    setMensaje("");
    try {
      const laboratorio = laboratorios.find(
        (lab) => String(lab.codigo) === formulario.laboratorioCodigo,
      );
      const materia = materias.find(
        (item) => String(item.codigo) === formulario.materiaCodigo,
      );
      if (!laboratorio || !formulario.horarioCodigo || !formulario.dia) {
        throw new Error(
          "Completa el laboratorio, la fecha y la franja horaria.",
        );
      }
      if (formulario.modalidad === "clase") {
        if (!materia)
          throw new Error("Selecciona la asignatura de la clase fija.");
        await api.post("/bloqueos", {
          fecha: formulario.dia,
          tipo: "C",
          motivo: `Clase fija · ${materia.nombre} · ${formulario.motivo.trim()}`,
          horarioCodigo: Number(formulario.horarioCodigo),
          laboratorioCodigo: Number(formulario.laboratorioCodigo),
        });
        setMensaje(
          "Clase fija registrada como bloqueo; no se envió como solicitud de reserva.",
        );
      } else {
        if (!materia) throw new Error("Selecciona una asignatura.");
        const reserva = await crearReserva({
          cantidadEquipos: laboratorio.capacidad,
          dia: formulario.dia,
          motivo: formulario.motivo.trim(),
          horarioCodigo: Number(formulario.horarioCodigo),
          materiaCodigo: Number(formulario.materiaCodigo),
          laboratorioCodigo: Number(formulario.laboratorioCodigo),
        });
        setMensaje(
          `Solicitud enviada. Estado: ${estadoReserva[reserva.estado] ?? reserva.estado}.`,
        );
      }
      setFormulario((actual) => ({
        ...actual,
        motivo: "",
        modalidad: "reserva",
      }));
      await cargarReservas();
      setVersionCalendario((version) => version + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function cancelar(reserva) {
    setError("");
    setMensaje("");
    try {
      await cambiarEstado({ codigo: reserva.codigo, estado: "C" });
      setMensaje("Reserva cancelada.");
      await cargarReservas();
      setVersionCalendario((version) => version + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="reservas-docente">
      <header className="reservas-docente-header">
        <h1>Reservas</h1>
        <p>Solicita laboratorios para prácticas o registra una clase fija.</p>
      </header>
      <CalendarioReservas key={versionCalendario} />

      <section className="formulario-reserva-docente">
        <header>
          <h2>Nueva solicitud o clase fija</h2>
          <p>
            Las prácticas se envían al administrador; las clases fijas se
            registran directamente como bloqueos.
          </p>
        </header>
        <form onSubmit={guardar}>
          <div className="modo-reserva-docente">
            <label>
              <input
                type="radio"
                name="modalidad"
                value="reserva"
                checked={formulario.modalidad === "reserva"}
                onChange={(e) =>
                  setFormulario({ ...formulario, modalidad: e.target.value })
                }
              />{" "}
              Solicitar laboratorio para práctica
            </label>
            <label>
              <input
                type="radio"
                name="modalidad"
                value="clase"
                checked={formulario.modalidad === "clase"}
                onChange={(e) =>
                  setFormulario({ ...formulario, modalidad: e.target.value })
                }
              />{" "}
              Registrar clase fija
            </label>
          </div>
          <div className="campos-reserva-docente">
            <label>
              Laboratorio
              <select
                required
                value={formulario.laboratorioCodigo}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    laboratorioCodigo: e.target.value,
                  })
                }
              >
                <option value="">Seleccionar laboratorio</option>
                {laboratorios.map((lab) => (
                  <option key={lab.codigo} value={lab.codigo}>
                    {lab.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fecha
              <input
                type="date"
                required
                min={fechaLocal(new Date())}
                value={formulario.dia}
                onChange={(e) =>
                  setFormulario({ ...formulario, dia: e.target.value })
                }
              />
            </label>
            <label>
              Franja horaria
              <select
                required
                value={formulario.horarioCodigo}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    horarioCodigo: e.target.value,
                  })
                }
              >
                <option value="">Seleccionar franja</option>
                {horarios.map((horario) => (
                  <option key={horario.codigo} value={horario.codigo}>
                    {String(horario.horaInicio).padStart(2, "0")}:00–
                    {String(horario.horaFinal).padStart(2, "0")}:00
                  </option>
                ))}
              </select>
            </label>
            <label>
              Asignatura
              <select
                required
                value={formulario.materiaCodigo}
                onChange={(e) =>
                  setFormulario({
                    ...formulario,
                    materiaCodigo: e.target.value,
                  })
                }
              >
                <option value="">Seleccionar asignatura</option>
                {materias.map((materia) => (
                  <option key={materia.codigo} value={materia.codigo}>
                    {materia.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="motivo-reserva-docente">
              Motivo / tema
              <input
                required
                maxLength="250"
                value={formulario.motivo}
                onChange={(e) =>
                  setFormulario({ ...formulario, motivo: e.target.value })
                }
                placeholder="Describe la práctica o el tema de clase"
              />
            </label>
          </div>
          <button
            className="btn-reservar-docente"
            type="submit"
            disabled={guardando || cargando}
          >
            <Plus size={18} />
            {guardando
              ? "Guardando..."
              : formulario.modalidad === "clase"
                ? "Registrar clase fija"
                : "Enviar solicitud"}
          </button>
        </form>
      </section>

      <section className="panel-reservas-propias-docente">
        <header>
          <h2>
            <CalendarDays /> Mis reservas y solicitudes
          </h2>
          <p>
            Solo aparecen tus reservas. Puedes cancelar las que aún no inician.
          </p>
        </header>
        {cargando ? (
          <p>Cargando reservas...</p>
        ) : (
          <div className="tabla-docente-wrap">
            <table>
              <thead>
                <tr>
                  <th>Laboratorio</th>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Asignatura</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {reservas.length ? (
                  reservas.map((reserva) => (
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
                          className={`estado-docente ${reserva.estado.toLowerCase()}`}
                        >
                          {estadoReserva[reserva.estado] ?? reserva.estado}
                        </span>
                        {reserva.mensaje && (
                          <small className="mensaje-reserva-docente">
                            {reserva.mensaje}
                          </small>
                        )}
                      </td>
                      <td>
                        {puedeCancelar(reserva) && (
                          <button
                            className="btn-cancelar-reserva-docente"
                            type="button"
                            onClick={() => cancelar(reserva)}
                          >
                            <CircleX size={16} />
                            Cancelar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">Todavía no tienes reservas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {error && (
        <p className="mensaje-pagina-docente error" role="alert">
          {error}
        </p>
      )}
      {mensaje && (
        <p className="mensaje-pagina-docente exito" role="status">
          {mensaje}
        </p>
      )}
    </section>
  );
}

export default Reservas;
