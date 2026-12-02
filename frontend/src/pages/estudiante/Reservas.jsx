import { useCallback, useEffect, useState } from "react";
import { Monitor, Send } from "lucide-react";
import CalendarioReservas from "../../components/calendar/CalendarioReservas.jsx";
import HistorialReservas from "../../components/reservas/HistorialReservas.jsx";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { obtenerHorarios } from "../../services/horarioService.js";
import { obtenerMaterias } from "../../services/materiaService.js";
import { obtenerEquiposDisponibles } from "../../services/equiposService.js";
import { crearReserva, obtenerReservas } from "../../services/reservaService.js";
import { esFinDeSemana, fechaLocal, textoFranja } from "../../utils/fechas.js";
import "./style/reservas.css";

const FORMULARIO_INICIAL = { laboratorioCodigo: "", dia: "", horarioCodigo: "", materiaCodigo: "", motivo: "" };

function ReservasEstudiante() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [equipoCodigo, setEquipoCodigo] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [versionDatos, setVersionDatos] = useState(0);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const disponibles = laboratorios.filter((laboratorio) => laboratorio.estado === "D");
  const { laboratorioCodigo, dia, horarioCodigo } = formulario;
  const diaInvalido = Boolean(dia) && esFinDeSemana(dia);
  const puedeBuscarEquipos = Boolean(laboratorioCodigo && dia && horarioCodigo) && !diaInvalido;

  const cargarReservas = useCallback(
    () =>
      obtenerReservas().then((datos) => {
        setReservas(datos);
        setVersionDatos((version) => version + 1);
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
    if (!laboratorioCodigo) return;
    obtenerHorarios(laboratorioCodigo)
      .then(setHorarios)
      .catch((err) => setError(err.message));
  }, [laboratorioCodigo]);

  useEffect(() => {
    if (!puedeBuscarEquipos) return;
    obtenerEquiposDisponibles({ laboratorio: laboratorioCodigo, dia, horario: horarioCodigo })
      .then(setEquipos)
      .catch((err) => setError(err.message));
  }, [puedeBuscarEquipos, laboratorioCodigo, dia, horarioCodigo, versionDatos]);

  function cambiarCampo(campo, valor) {
    const reiniciaFranja = campo === "laboratorioCodigo" ? { horarioCodigo: "" } : {};
    setFormulario({ ...formulario, ...reiniciaFranja, [campo]: valor });
    setEquipoCodigo("");
  }

  async function reservar(evento) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    setMensaje("");
    try {
      await crearReserva({
        dia,
        motivo: formulario.motivo.trim(),
        horarioCodigo: Number(horarioCodigo),
        materiaCodigo: Number(formulario.materiaCodigo),
        laboratorioCodigo: Number(laboratorioCodigo),
        equipoCodigo: Number(equipoCodigo),
      });
      setMensaje("Reserva confirmada. Revisa los detalles en tu historial.");
      setFormulario({ ...formulario, motivo: "" });
      setEquipoCodigo("");
      await cargarReservas();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="reservas-estudiante">
      <header className="reservas-estudiante-header">
        <h1>Reservar un equipo</h1>
        <p>Elige laboratorio, fecha y franja; luego selecciona un puesto libre. La reserva se confirma al instante.</p>
      </header>

      <CalendarioReservas key={`${versionDatos}-${laboratorioCodigo}`} laboratorioInicial={laboratorioCodigo} />

      <section className="panel-estudiante">
        <h2>
          <Monitor size={20} /> Nueva reserva de puesto
        </h2>
        <form className="formulario-estudiante" onSubmit={reservar}>
          <label>
            Laboratorio
            <select
              required
              value={laboratorioCodigo}
              onChange={(evento) => cambiarCampo("laboratorioCodigo", evento.target.value)}
            >
              <option value="">Seleccionar laboratorio</option>
              {disponibles.map((laboratorio) => (
                <option key={laboratorio.codigo} value={laboratorio.codigo}>
                  {laboratorio.nombre} · {laboratorio.ubicacion}
                </option>
              ))}
            </select>
          </label>
          <label>
            Fecha
            <input
              type="date"
              required
              min={fechaLocal()}
              value={dia}
              onChange={(evento) => cambiarCampo("dia", evento.target.value)}
            />
          </label>
          <label>
            Franja horaria
            <select
              required
              value={horarioCodigo}
              onChange={(evento) => cambiarCampo("horarioCodigo", evento.target.value)}
            >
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
            <select
              required
              value={formulario.materiaCodigo}
              onChange={(evento) => cambiarCampo("materiaCodigo", evento.target.value)}
            >
              <option value="">Seleccionar asignatura</option>
              {materias.map((materia) => (
                <option key={materia.codigo} value={materia.codigo}>
                  {materia.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="campo-completo">
            Motivo
            <input
              required
              minLength="3"
              maxLength="200"
              value={formulario.motivo}
              onChange={(evento) => cambiarCampo("motivo", evento.target.value)}
              placeholder="Ej. práctica de la unidad 3"
            />
          </label>

          <fieldset className="campo-completo selector-equipos">
            <legend>Equipo</legend>
            {diaInvalido ? (
              <p>Solo se puede reservar de lunes a viernes.</p>
            ) : !puedeBuscarEquipos ? (
              <p>Selecciona laboratorio, fecha y franja para ver los equipos libres.</p>
            ) : equipos.length === 0 ? (
              <p>No hay equipos libres en esa franja.</p>
            ) : (
              equipos.map((equipo) => (
                <label key={equipo.codigo} className={equipoCodigo === String(equipo.codigo) ? "equipo-elegido" : ""}>
                  <input
                    type="radio"
                    name="equipo"
                    value={equipo.codigo}
                    checked={equipoCodigo === String(equipo.codigo)}
                    onChange={(evento) => setEquipoCodigo(evento.target.value)}
                    required
                  />
                  {equipo.inventario}
                </label>
              ))
            )}
          </fieldset>

          <button className="btn-reservar-estudiante" type="submit" disabled={guardando || cargando || !equipoCodigo}>
            <Send size={18} />
            {guardando ? "Reservando..." : "Reservar equipo"}
          </button>
        </form>

        {error && (
          <p className="mensaje-error" role="alert">
            {error}
          </p>
        )}
        {mensaje && (
          <p className="mensaje-exito" role="status">
            {mensaje}
          </p>
        )}
      </section>

      <HistorialReservas reservas={reservas} cargando={cargando} onCambio={cargarReservas} />
    </section>
  );
}

export default ReservasEstudiante;
