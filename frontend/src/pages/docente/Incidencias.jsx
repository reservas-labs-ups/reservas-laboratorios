import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Send } from "lucide-react";
import { obtenerEquipos } from "../../services/equiposService.js";
import {
  crearIncidencia,
  obtenerIncidencias,
} from "../../services/incidenciaService.js";
import "./style/incidencias.css";

const prioridadNombre = { B: "Baja", M: "Media", A: "Alta" };
const estadoNombre = { P: "Pendiente", R: "En revisión", A: "Arreglada" };

function Incidencias() {
  const [equipos, setEquipos] = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [formulario, setFormulario] = useState({
    equipoCodigo: "",
    descripcion: "",
    prioridad: "M",
  });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    try {
      const [listaEquipos, misIncidencias] = await Promise.all([
        obtenerEquipos(),
        obtenerIncidencias(),
      ]);
      setEquipos(listaEquipos);
      setIncidencias(misIncidencias);
      setFormulario((actual) => ({
        ...actual,
        equipoCodigo:
          actual.equipoCodigo || String(listaEquipos[0]?.codigo ?? ""),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function enviar(evento) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    setMensaje("");
    try {
      await crearIncidencia({
        ...formulario,
        equipoCodigo: Number(formulario.equipoCodigo),
      });
      setMensaje("Incidencia registrada.");
      setFormulario((actual) => ({ ...actual, descripcion: "" }));
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="incidencias incidencias-docente-conectadas">
      <header className="header-incidencias">
        <h1>Incidencias</h1>
        <p>Reporta problemas de equipos y revisa el estado de tus reportes.</p>
      </header>
      <section className="formulario-incidencia-docente">
        <header className="header-form-incidencia-docente">
          <div>
            <h2>
              <AlertTriangle size={20} /> Reportar un problema
            </h2>
            <p>
              El reporte quedará asociado a tu usuario y al equipo seleccionado.
            </p>
          </div>
        </header>
        <form onSubmit={enviar}>
          <label>
            Equipo
            <select
              required
              value={formulario.equipoCodigo}
              onChange={(e) =>
                setFormulario({ ...formulario, equipoCodigo: e.target.value })
              }
            >
              <option value="">Seleccionar equipo</option>
              {equipos.map((equipo) => (
                <option key={equipo.codigo} value={equipo.codigo}>
                  EQ-{String(equipo.codigo).padStart(4, "0")} · {equipo.tipo} ·{" "}
                  {equipo.labNombre}
                </option>
              ))}
            </select>
          </label>
          <label>
            Prioridad
            <select
              value={formulario.prioridad}
              onChange={(e) =>
                setFormulario({ ...formulario, prioridad: e.target.value })
              }
            >
              <option value="B">Baja</option>
              <option value="M">Media</option>
              <option value="A">Alta</option>
            </select>
          </label>
          <label className="descripcion-incidencia-docente">
            Descripción
            <textarea
              required
              maxLength="500"
              value={formulario.descripcion}
              onChange={(e) =>
                setFormulario({ ...formulario, descripcion: e.target.value })
              }
              placeholder="Describe el daño o problema observado"
            />
          </label>
          <button
            className="btn-registrar-incidencia-docente"
            type="submit"
            disabled={guardando || !equipos.length}
          >
            <Send size={18} />
            {guardando ? "Enviando..." : "Registrar incidencia"}
          </button>
        </form>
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
      <section className="lista-incidencias-docente">
        <header>
          <h2>Mis reportes</h2>
          <p>Solo se muestran incidencias registradas por tu cuenta.</p>
        </header>
        {cargando ? (
          <p>Cargando incidencias...</p>
        ) : (
          <div className="tabla-incidencias-docente-wrap">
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
                {incidencias.length ? (
                  incidencias.map((incidencia) => (
                    <tr key={incidencia.codigo}>
                      <td>{incidencia.fecha}</td>
                      <td>{incidencia.equipo}</td>
                      <td>{incidencia.laboratorio}</td>
                      <td>{incidencia.descripcion}</td>
                      <td>{prioridadNombre[incidencia.prioridad]}</td>
                      <td>
                        {estadoNombre[incidencia.estado] ?? incidencia.estado}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">No has reportado incidencias.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}

export default Incidencias;
