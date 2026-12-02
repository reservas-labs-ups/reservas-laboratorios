import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  actualizarEquipo,
  crearEquipo,
  eliminarEquipo,
  obtenerEquipos,
} from "../../services/equiposService.js";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { ESTADOS_EQUIPO } from "../../utils/estados.js";
import "./style/equipos.css";

const TAMANO_PAGINA = 10;
const FORMULARIO_VACIO = { inventario: "", tipo: "", estado: "O", laboratorioCodigo: "" };

function Equipos() {
  const [equipos, setEquipos] = useState(null);
  const [laboratorios, setLaboratorios] = useState([]);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [equipoEditando, setEquipoEditando] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [listaEquipos, listaLaboratorios] = await Promise.all([
          obtenerEquipos(),
          obtenerLaboratorios(),
        ]);
        setEquipos(listaEquipos);
        setLaboratorios(listaLaboratorios);
        setErrorCarga("");
      } catch (error) {
        setErrorCarga(error.message);
      }
    }
    cargarDatos();
  }, []);

  const totalPaginas = Math.max(
    1,
    Math.ceil((equipos?.length ?? 0) / TAMANO_PAGINA),
  );
  const paginaActual = Math.min(pagina, totalPaginas);
  const equiposPagina = (equipos ?? []).slice(
    (paginaActual - 1) * TAMANO_PAGINA,
    paginaActual * TAMANO_PAGINA,
  );

  function abrirCrear() {
    setEquipoEditando(null);
    setFormulario({
      ...FORMULARIO_VACIO,
      laboratorioCodigo: String(laboratorios[0]?.codigo ?? ""),
    });
    setErrorFormulario("");
    setModalAbierto(true);
  }

  function abrirEditar(equipo) {
    setEquipoEditando(equipo);
    setFormulario({
      inventario: equipo.inventario,
      tipo: equipo.tipo,
      estado: equipo.estado,
      laboratorioCodigo: String(equipo.laboratorioCodigo),
    });
    setErrorFormulario("");
    setModalAbierto(true);
  }

  function cerrarFormulario() {
    if (guardando) return;
    setModalAbierto(false);
    setEquipoEditando(null);
    setFormulario(FORMULARIO_VACIO);
  }

  async function guardarEquipo(evento) {
    evento.preventDefault();
    setGuardando(true);
    setErrorFormulario("");
    const datos = {
      ...formulario,
      laboratorioCodigo: Number(formulario.laboratorioCodigo),
    };
    try {
      const guardado = equipoEditando
        ? await actualizarEquipo(equipoEditando.codigo, datos)
        : await crearEquipo(datos);
      setEquipos((lista) => {
        const actual = lista ?? [];
        return equipoEditando
          ? actual.map((equipo) =>
              equipo.codigo === guardado.codigo ? guardado : equipo,
            )
          : [...actual, guardado].sort((a, b) => a.codigo - b.codigo);
      });
      setModalAbierto(false);
      setEquipoEditando(null);
    } catch (error) {
      setErrorFormulario(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrarEquipo(equipo) {
    if (
      !window.confirm(`¿Eliminar el equipo #${equipo.codigo} (${equipo.tipo})?`)
    )
      return;
    try {
      await eliminarEquipo(equipo.codigo);
      setEquipos((lista) =>
        lista.filter((actual) => actual.codigo !== equipo.codigo),
      );
      setErrorAccion("");
    } catch (error) {
      setErrorAccion(
        `No se pudo eliminar el equipo. Puede estar asociado a reservas o incidencias. ${error.message}`,
      );
    }
  }

  return (
    <section className="dashboard-admin">
      <header className="dashboard-page-header">
        <div className="equipos-titulo-fila">
          <h1>Equipos</h1>
          <button
            className="btn-agregar-equipo"
            type="button"
            onClick={abrirCrear}
          >
            <Plus size={18} /> Agregar equipo
          </button>
        </div>
        <p>Administra los equipos registrados en los laboratorios.</p>
      </header>

      <section className="dashboard-equipos">
        <header className="dashboard-header">
          <h2>Equipos registrados</h2>
        </header>
        {errorAccion && (
          <p className="equipos-error" role="alert">
            {errorAccion}
          </p>
        )}
        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Inventario</th>
              <th>Equipo</th>
              <th>Laboratorio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {errorCarga ? (
              <tr>
                <td colSpan="6">
                  No se pudieron cargar los equipos: {errorCarga}
                </td>
              </tr>
            ) : equipos === null ? (
              <tr>
                <td colSpan="6">Cargando equipos...</td>
              </tr>
            ) : equipos.length === 0 ? (
              <tr>
                <td colSpan="6">No hay equipos registrados.</td>
              </tr>
            ) : (
              equiposPagina.map((equipo) => {
                const estado = ESTADOS_EQUIPO[equipo.estado] ?? {
                  nombre: equipo.estado,
                  clase: "",
                };
                return (
                  <tr key={equipo.codigo}>
                    <td>{equipo.codigo}</td>
                    <td>{equipo.inventario}</td>
                    <td>{equipo.tipo}</td>
                    <td>{equipo.labNombre}</td>
                    <td>
                      <span
                        className={`etiqueta-estado-equipo ${estado.clase}`}
                      >
                        {estado.nombre}
                      </span>
                    </td>
                    <td>
                      <div className="acciones-equipo">
                        <button
                          className="btn-icono-equipo editar"
                          type="button"
                          aria-label={`Editar equipo ${equipo.codigo}`}
                          title="Editar equipo"
                          onClick={() => abrirEditar(equipo)}
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="btn-icono-equipo eliminar"
                          type="button"
                          aria-label={`Eliminar equipo ${equipo.codigo}`}
                          title="Eliminar equipo"
                          onClick={() => borrarEquipo(equipo)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        {equipos !== null && !errorCarga && (
          <footer className="footer-equipos">
            <span>
              Mostrando{" "}
              {equipos.length ? (paginaActual - 1) * TAMANO_PAGINA + 1 : 0} a{" "}
              {Math.min(paginaActual * TAMANO_PAGINA, equipos.length)} de{" "}
              {equipos.length} equipos
            </span>
            <div className="paginacion-equipos">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={paginaActual === 1}
                onClick={() => setPagina((actual) => Math.max(1, actual - 1))}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                Página {paginaActual} de {totalPaginas}
              </span>
              <button
                type="button"
                aria-label="Página siguiente"
                disabled={paginaActual >= totalPaginas}
                onClick={() =>
                  setPagina((actual) => Math.min(totalPaginas, actual + 1))
                }
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </footer>
        )}
      </section>

      {modalAbierto && (
        <div
          className="modal-equipo-fondo"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) cerrarFormulario();
          }}
        >
          <section
            className="modal-equipo"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-formulario-equipo"
          >
            <header>
              <h2 id="titulo-formulario-equipo">
                {equipoEditando ? "Editar equipo" : "Agregar equipo"}
              </h2>
              <button
                type="button"
                aria-label="Cerrar"
                disabled={guardando}
                onClick={cerrarFormulario}
              >
                <X size={20} />
              </button>
            </header>
            <form onSubmit={guardarEquipo}>
              <label>
                Código de inventario
                <input
                  value={formulario.inventario}
                  onChange={(evento) =>
                    setFormulario({ ...formulario, inventario: evento.target.value })
                  }
                  required
                  maxLength="30"
                  placeholder="Ej. LAB3-PC21"
                />
              </label>
              <label>
                Tipo o nombre del equipo
                <input
                  value={formulario.tipo}
                  onChange={(evento) =>
                    setFormulario({ ...formulario, tipo: evento.target.value })
                  }
                  required
                  maxLength="100"
                />
              </label>
              <label>
                Laboratorio
                <select
                  value={formulario.laboratorioCodigo}
                  onChange={(evento) =>
                    setFormulario({
                      ...formulario,
                      laboratorioCodigo: evento.target.value,
                    })
                  }
                  required
                >
                  <option value="">Selecciona un laboratorio</option>
                  {laboratorios.map((laboratorio) => (
                    <option key={laboratorio.codigo} value={laboratorio.codigo}>
                      {laboratorio.nombre} · {laboratorio.ubicacion}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Estado
                <select
                  value={formulario.estado}
                  onChange={(evento) =>
                    setFormulario({
                      ...formulario,
                      estado: evento.target.value,
                    })
                  }
                  required
                >
                  <option value="O">Operativo</option>
                  <option value="D">Dañado</option>
                  <option value="R">En reparación</option>
                </select>
              </label>
              {errorFormulario && (
                <p className="equipos-error" role="alert">
                  {errorFormulario}
                </p>
              )}
              <footer>
                <button
                  type="button"
                  disabled={guardando}
                  onClick={cerrarFormulario}
                >
                  Cancelar
                </button>
                <button
                  className="btn-guardar-equipo"
                  type="submit"
                  disabled={guardando || laboratorios.length === 0}
                >
                  {guardando ? "Guardando..." : "Guardar"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default Equipos;
