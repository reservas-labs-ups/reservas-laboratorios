import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { obtenerHorarios } from "../../services/horarioService.js";
import { crearBloqueo, eliminarBloqueo, obtenerBloqueos } from "../../services/bloqueoService.js";
import CalendarioReservas from "../../components/calendar/CalendarioReservas.jsx";
import FranjasHorarias from "./FranjasHorarias.jsx";
import { textoFranja } from "../../utils/fechas.js";
import "./style/horarios.css";

const TIPOS_BLOQUEO = { C: "Clase fija", M: "Mantenimiento", F: "Feriado" };
const BLOQUEO_VACIO = { fecha: "", tipo: "M", motivo: "", horarioCodigo: "", laboratorioCodigo: "" };

function Horarios() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [bloqueos, setBloqueos] = useState([]);
  const [formulario, setFormulario] = useState(BLOQUEO_VACIO);
  const [versionCalendario, setVersionCalendario] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const recargar = useCallback(
    () =>
      Promise.all([obtenerLaboratorios(), obtenerHorarios(), obtenerBloqueos()]).then(([labs, franjas, listaBloqueos]) => {
        setLaboratorios(labs);
        setHorarios(franjas);
        setBloqueos(listaBloqueos);
        setVersionCalendario((version) => version + 1);
      }),
    []
  );

  useEffect(() => {
    recargar().catch((err) => setError(err.message));
  }, [recargar]);

  async function ejecutar(accion, textoExito) {
    setError("");
    setMensaje("");
    try {
      await accion();
      setMensaje(textoExito);
      await recargar();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function guardarBloqueo(evento) {
    evento.preventDefault();
    setGuardando(true);
    const guardado = await ejecutar(
      () =>
        crearBloqueo({
          ...formulario,
          horarioCodigo: formulario.horarioCodigo || undefined,
          laboratorioCodigo: formulario.laboratorioCodigo || undefined,
        }),
      "Bloqueo registrado. Las reservas afectadas fueron canceladas y notificadas."
    );
    if (guardado) setFormulario(BLOQUEO_VACIO);
    setGuardando(false);
  }

  function borrarBloqueo(bloqueo) {
    if (!window.confirm(`¿Eliminar el bloqueo "${bloqueo.motivo}" del ${bloqueo.fecha}?`)) return;
    ejecutar(() => eliminarBloqueo(bloqueo.codigo), "Bloqueo eliminado.");
  }

  const cambiarCampo = (campo) => (evento) => setFormulario({ ...formulario, [campo]: evento.target.value });

  return (
    <section className="dashboard-admin pagina-horarios">
      <header className="dashboard-page-header">
        <h1>Horarios y bloqueos</h1>
        <p>Define las franjas de atención de cada laboratorio y registra clases fijas, mantenimientos y feriados.</p>
      </header>

      <FranjasHorarias laboratorios={laboratorios} horarios={horarios} onCambio={recargar} />

      <CalendarioReservas key={versionCalendario} />

      <section className="horarios-panel">
        <header className="dashboard-header">
          <Plus />
          <div>
            <h2>Registrar bloqueo</h2>
            <p>Un bloqueo puede aplicar a un laboratorio y franja específicos o a todos.</p>
          </div>
        </header>

        <form className="formulario-bloqueo" onSubmit={guardarBloqueo}>
          <label>
            Fecha
            <input type="date" required value={formulario.fecha} onChange={cambiarCampo("fecha")} />
          </label>
          <label>
            Tipo
            <select value={formulario.tipo} onChange={cambiarCampo("tipo")}>
              {Object.entries(TIPOS_BLOQUEO).map(([codigo, nombre]) => (
                <option key={codigo} value={codigo}>
                  {nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Laboratorio
            <select value={formulario.laboratorioCodigo} onChange={cambiarCampo("laboratorioCodigo")}>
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
            <select value={formulario.horarioCodigo} onChange={cambiarCampo("horarioCodigo")}>
              <option value="">Todo el día</option>
              {horarios.map((horario) => (
                <option key={horario.codigo} value={horario.codigo}>
                  {textoFranja(horario)}
                </option>
              ))}
            </select>
          </label>
          <label className="motivo-bloqueo">
            Motivo
            <input
              required
              minLength="3"
              maxLength="200"
              value={formulario.motivo}
              onChange={cambiarCampo("motivo")}
              placeholder="Ej. mantenimiento preventivo"
            />
          </label>
          <button className="btn-nuevo-horario" type="submit" disabled={guardando}>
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
                    <td>{TIPOS_BLOQUEO[bloqueo.tipo]}</td>
                    <td>{bloqueo.laboratorio ?? "Todos"}</td>
                    <td>{bloqueo.horaInicio == null ? "Todo el día" : textoFranja(bloqueo)}</td>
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
