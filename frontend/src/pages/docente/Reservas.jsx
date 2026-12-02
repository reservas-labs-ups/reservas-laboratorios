import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useSearchParams } from "react-router";
import CalendarioReservas from "../../components/calendar/CalendarioReservas.jsx";
import HistorialReservas from "../../components/reservas/HistorialReservas.jsx";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { obtenerHorarios } from "../../services/horarioService.js";
import { obtenerMaterias } from "../../services/materiaService.js";
import { crearReserva, obtenerReservas } from "../../services/reservaService.js";
import { crearBloqueo } from "../../services/bloqueoService.js";
import { ESTADOS_RESERVA } from "../../utils/estados.js";
import { esFinDeSemana, fechaLocal, textoFranja } from "../../utils/fechas.js";
import "./style/reservas.css";

const FORMULARIO_INICIAL = { horarioCodigo: "", materiaCodigo: "", dia: "", motivo: "", modalidad: "reserva" };

function Reservas() {
  const [parametros] = useSearchParams();
  const [laboratorios, setLaboratorios] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [laboratorioCodigo, setLaboratorioCodigo] = useState(parametros.get("laboratorio") ?? "");
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [versionCalendario, setVersionCalendario] = useState(0);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const laboratorioActivo = laboratorioCodigo || String(laboratorios[0]?.codigo ?? "");
  const laboratorio = laboratorios.find((lab) => String(lab.codigo) === laboratorioActivo);

  const cargarReservas = useCallback(
    () =>
      obtenerReservas().then((datos) => {
        setReservas(datos);
        setVersionCalendario((version) => version + 1);
      }),
    []
  );

  useEffect(() => {
    Promise.all([obtenerLaboratorios(), obtenerMaterias(), cargarReservas()])
      .then(([labs, asignaturas]) => {
        setLaboratorios(labs);
        setMaterias(asignaturas);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [cargarReservas]);

  useEffect(() => {
    if (!laboratorioActivo) return;
    obtenerHorarios(laboratorioActivo)
      .then(setHorarios)
      .catch((err) => setError(err.message));
  }, [laboratorioActivo]);

  const cambiarCampo = (campo) => (evento) => setFormulario({ ...formulario, [campo]: evento.target.value });

  async function guardar(evento) {
    evento.preventDefault();
    setError("");
    setMensaje("");

    if (esFinDeSemana(formulario.dia)) {
      setError("Solo se puede reservar de lunes a viernes.");
      return;
    }

    const materia = materias.find((item) => String(item.codigo) === formulario.materiaCodigo);
    setGuardando(true);
    try {
      if (formulario.modalidad === "clase") {
        await crearBloqueo({
          fecha: formulario.dia,
          tipo: "C",
          motivo: `Clase fija · ${materia.nombre} · ${formulario.motivo.trim()}`,
          horarioCodigo: Number(formulario.horarioCodigo),
          laboratorioCodigo: Number(laboratorioActivo),
        });
        setMensaje("Clase fija registrada como bloqueo del laboratorio.");
      } else {
        const reserva = await crearReserva({
          cantidadEquipos: laboratorio.capacidad,
          dia: formulario.dia,
          motivo: formulario.motivo.trim(),
          horarioCodigo: Number(formulario.horarioCodigo),
          materiaCodigo: Number(formulario.materiaCodigo),
          laboratorioCodigo: Number(laboratorioActivo),
        });
        setMensaje(`Solicitud enviada. Estado: ${ESTADOS_RESERVA[reserva.estado].nombre}.`);
      }
      setFormulario(FORMULARIO_INICIAL);
      await cargarReservas();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="reservas-docente">
      <header className="reservas-docente-header">
        <h1>Reservas</h1>
        <p>Solicita laboratorios completos para prácticas o registra una clase fija.</p>
      </header>

      <CalendarioReservas key={`${versionCalendario}-${laboratorioActivo}`} laboratorioInicial={laboratorioActivo} />

      <section className="formulario-reserva-docente">
        <header>
          <h2>Nueva solicitud o clase fija</h2>
          <p>Las prácticas quedan Pendientes hasta que el administrador las apruebe o rechace.</p>
        </header>

        <form onSubmit={guardar}>
          <div className="modo-reserva-docente">
            <label>
              <input
                type="radio"
                name="modalidad"
                value="reserva"
                checked={formulario.modalidad === "reserva"}
                onChange={cambiarCampo("modalidad")}
              />
              Solicitar laboratorio para práctica
            </label>
            <label>
              <input
                type="radio"
                name="modalidad"
                value="clase"
                checked={formulario.modalidad === "clase"}
                onChange={cambiarCampo("modalidad")}
              />
              Registrar clase fija
            </label>
          </div>

          <div className="campos-reserva-docente">
            <label>
              Laboratorio
              <select required value={laboratorioActivo} onChange={(evento) => setLaboratorioCodigo(evento.target.value)}>
                {laboratorios.map((lab) => (
                  <option key={lab.codigo} value={lab.codigo} disabled={lab.estado === "M"}>
                    {lab.nombre}
                    {lab.estado === "M" ? " (en mantenimiento)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Fecha
              <input type="date" required min={fechaLocal()} value={formulario.dia} onChange={cambiarCampo("dia")} />
            </label>
            <label>
              Franja horaria
              <select required value={formulario.horarioCodigo} onChange={cambiarCampo("horarioCodigo")}>
                <option value="">Seleccionar franja</option>
                {horarios.map((horario) => (
                  <option key={horario.codigo} value={horario.codigo}>
                    {textoFranja(horario)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Asignatura
              <select required value={formulario.materiaCodigo} onChange={cambiarCampo("materiaCodigo")}>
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
                minLength="3"
                maxLength="200"
                value={formulario.motivo}
                onChange={cambiarCampo("motivo")}
                placeholder="Describe la práctica o el tema de clase"
              />
            </label>
          </div>

          <button className="btn-reservar-docente" type="submit" disabled={guardando || cargando}>
            <Plus size={18} />
            {guardando ? "Guardando..." : formulario.modalidad === "clase" ? "Registrar clase fija" : "Enviar solicitud"}
          </button>
        </form>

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

      <HistorialReservas reservas={reservas} cargando={cargando} onCambio={cargarReservas} />
    </section>
  );
}

export default Reservas;
