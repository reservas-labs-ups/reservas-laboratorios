import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Send } from "lucide-react";
import { obtenerEquipos } from "../../services/equiposService.js";
import { crearIncidencia, obtenerIncidencias } from "../../services/incidenciaService.js";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { ESTADOS_INCIDENCIA, PRIORIDADES } from "../../utils/estados.js";
import "./incidencias.css";

const FORMULARIO_INICIAL = { equipoCodigo: "", descripcion: "", prioridad: "M" };

function ReporteIncidencias() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [laboratorioCodigo, setLaboratorioCodigo] = useState("");
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const laboratorioActivo = laboratorioCodigo || String(laboratorios[0]?.codigo ?? "");
  const equiposDelLaboratorio = equipos.filter((equipo) => String(equipo.laboratorioCodigo) === laboratorioActivo);

  const cargarIncidencias = useCallback(() => obtenerIncidencias().then(setIncidencias), []);

  useEffect(() => {
    Promise.all([obtenerLaboratorios(), obtenerEquipos(), cargarIncidencias()])
      .then(([labs, listaEquipos]) => {
        setLaboratorios(labs);
        setEquipos(listaEquipos);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [cargarIncidencias]);

  async function enviar(evento) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    setMensaje("");
    try {
      await crearIncidencia({ ...formulario, descripcion: formulario.descripcion.trim(), equipoCodigo: Number(formulario.equipoCodigo) });
      setMensaje("Incidencia registrada. El administrador fue notificado.");
      setFormulario(FORMULARIO_INICIAL);
      await cargarIncidencias();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="reporte-incidencias">
      <header className="reporte-incidencias-header">
        <h1>Incidencias</h1>
        <p>Reporta daños en los equipos y revisa el estado de tus reportes.</p>
      </header>

      <section className="panel-incidencias">
        <h2>
          <AlertTriangle size={20} /> Reportar un problema
        </h2>
        <form className="formulario-incidencia" onSubmit={enviar}>
          <label>
            Laboratorio
            <select
              value={laboratorioActivo}
              onChange={(evento) => {
                setLaboratorioCodigo(evento.target.value);
                setFormulario({ ...formulario, equipoCodigo: "" });
              }}
            >
              {laboratorios.map((laboratorio) => (
                <option key={laboratorio.codigo} value={laboratorio.codigo}>
                  {laboratorio.nombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Equipo
            <select
              required
              value={formulario.equipoCodigo}
              onChange={(evento) => setFormulario({ ...formulario, equipoCodigo: evento.target.value })}
            >
              <option value="">Seleccionar equipo</option>
              {equiposDelLaboratorio.map((equipo) => (
                <option key={equipo.codigo} value={equipo.codigo}>
                  {equipo.inventario} · {equipo.tipo}
                </option>
              ))}
            </select>
          </label>
          <label>
            Prioridad
            <select
              value={formulario.prioridad}
              onChange={(evento) => setFormulario({ ...formulario, prioridad: evento.target.value })}
            >
              {Object.entries(PRIORIDADES).map(([codigo, { nombre }]) => (
                <option key={codigo} value={codigo}>
                  {nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="campo-completo">
            Descripción
            <textarea
              required
              minLength="5"
              maxLength="300"
              value={formulario.descripcion}
              onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })}
              placeholder="Describe el daño o problema observado"
            />
          </label>
          <button className="btn-registrar-incidencia" type="submit" disabled={guardando || cargando}>
            <Send size={18} />
            {guardando ? "Enviando..." : "Registrar incidencia"}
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

      <section className="panel-incidencias">
        <h2>Mis reportes</h2>
        <div className="tabla-mis-incidencias">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Equipo</th>
                <th>Laboratorio</th>
                <th>Descripción</th>
                <th>Prioridad</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan="6">Cargando incidencias...</td>
                </tr>
              ) : incidencias.length === 0 ? (
                <tr>
                  <td colSpan="6">No has reportado incidencias.</td>
                </tr>
              ) : (
                incidencias.map((incidencia) => {
                  const estado = ESTADOS_INCIDENCIA[incidencia.estado];
                  return (
                    <tr key={incidencia.codigo}>
                      <td>{incidencia.fecha}</td>
                      <td>{incidencia.equipoInventario}</td>
                      <td>{incidencia.laboratorio}</td>
                      <td>{incidencia.descripcion}</td>
                      <td>{PRIORIDADES[incidencia.prioridad].nombre}</td>
                      <td>
                        <span className={`estado-incidencia ${estado.clase}`}>{estado.nombre}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}

export default ReporteIncidencias;
