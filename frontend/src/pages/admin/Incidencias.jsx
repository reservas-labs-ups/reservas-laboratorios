import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Flame,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  actualizarIncidencia,
  crearIncidencia,
  eliminarIncidencia,
  gestionarIncidencia,
  obtenerIncidencias,
} from "../../services/incidenciaService.js";
import { obtenerEquipos } from "../../services/equiposService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { ESTADOS_EQUIPO } from "../../utils/estados.js";
import "./style/incidencias.css";

const POR_PAGINA = 10;
const PRIORIDADES = {
  A: ["Alta", "prioridad-alta"],
  M: ["Media", "prioridad-media"],
  B: ["Baja", "prioridad-baja"],
};
const ESTADOS = {
  P: ["Pendiente", "estado-pendiente"],
  R: ["En revisión", "estado-revision"],
  A: ["Arreglada", "estado-arreglada"],
};
const FORMULARIO_VACIO = { descripcion: "", prioridad: "M", equipoCodigo: "" };

function etiquetaEquipo(equipo) {

  return `${equipo.inventario} · ${equipo.tipo} · ${equipo.labNombre}`;
}

function Incidencias() {
  const { usuario } = useAuth();
  const [incidencias, setIncidencias] = useState(null);
  const [equipos, setEquipos] = useState([]);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroPrioridad, setFiltroPrioridad] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [incidenciaEditando, setIncidenciaEditando] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState("");

  useEffect(() => {
    async function cargarIncidencias() {
      try {
        setIncidencias(await obtenerIncidencias());
      } catch (error) {
        setErrorCarga(error.message);
        setIncidencias([]);
      }
    }

    cargarIncidencias();
    obtenerEquipos()
      .then(setEquipos)
      .catch((error) =>
        setErrorAccion(`No se pudieron cargar los equipos: ${error.message}`),
      );
  }, []);

  const filtradas = useMemo(() => {
    const termino = busqueda.toLocaleLowerCase("es");
    return (incidencias ?? []).filter((incidencia) => {
      const texto = [
        incidencia.codigo,
        incidencia.descripcion,
        incidencia.equipo,
        incidencia.usuario,
        incidencia.laboratorio,
      ]
        .join(" ")
        .toLocaleLowerCase("es");

      return (
        texto.includes(termino) &&
        (!filtroPrioridad || incidencia.prioridad === filtroPrioridad) &&
        (!filtroEstado || incidencia.estado === filtroEstado)
      );
    });
  }, [incidencias, busqueda, filtroPrioridad, filtroEstado]);

  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, paginas);
  const visibles = filtradas.slice(
    (paginaActual - 1) * POR_PAGINA,
    paginaActual * POR_PAGINA,
  );
  const pendientes = (incidencias ?? []).filter(
    (item) => item.estado !== "A",
  ).length;
  const altas = (incidencias ?? []).filter(
    (item) => item.prioridad === "A" && item.estado !== "A",
  ).length;
  const arregladas = (incidencias ?? []).filter(
    (item) => item.estado === "A",
  ).length;

  function abrirCrear() {
    setIncidenciaEditando(null);
    setFormulario({
      ...FORMULARIO_VACIO,
      equipoCodigo: String(equipos[0]?.codigo ?? ""),
    });
    setErrorFormulario("");
    setModalAbierto(true);
  }

  function abrirEditar(incidencia) {
    setIncidenciaEditando(incidencia);
    setFormulario({
      descripcion: incidencia.descripcion,
      prioridad: incidencia.prioridad,
      equipoCodigo: String(incidencia.equipoCodigo),
    });
    setErrorFormulario("");
    setModalAbierto(true);
  }

  function cerrarModal() {
    if (!guardando) setModalAbierto(false);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setGuardando(true);
    setErrorFormulario("");

    try {
      const datos = {
        ...formulario,
        equipoCodigo: Number(formulario.equipoCodigo),
      };

      if (incidenciaEditando) {
        const actualizada = await actualizarIncidencia(
          incidenciaEditando.codigo,
          datos,
        );
        setIncidencias((lista) =>
          lista.map((item) =>
            item.codigo === actualizada.codigo ? actualizada : item,
          ),
        );
      } else {
        const creada = await crearIncidencia({
          ...datos,
          usuarioCodigo: usuario?.codigo,
        });
        setIncidencias((lista) => [creada, ...(lista ?? [])]);
      }

      setModalAbierto(false);
    } catch (error) {
      setErrorFormulario(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(incidencia, estado) {
    await gestionar(incidencia, { estado });
  }

  async function gestionar(incidencia, cambios) {
    try {
      const actualizada = await gestionarIncidencia(incidencia.codigo, cambios);
      setIncidencias((lista) =>
        lista.map((item) =>
          item.codigo === incidencia.codigo ? actualizada : item,
        ),
      );
      setErrorAccion("");
    } catch (error) {
      setErrorAccion(`No se pudo actualizar la incidencia: ${error.message}`);
    }
  }

  async function borrar(incidencia) {
    if (!window.confirm(`¿Eliminar la incidencia #${incidencia.codigo}?`))
      return;

    try {
      await eliminarIncidencia(incidencia.codigo);
      setIncidencias((lista) =>
        lista.filter((item) => item.codigo !== incidencia.codigo),
      );
      setErrorAccion("");
    } catch (error) {
      setErrorAccion(`No se pudo eliminar la incidencia: ${error.message}`);
    }
  }

  function cambiarFiltro(setFiltro, valor) {
    setFiltro(valor);
    setPagina(1);
  }

  return (
    <section className="incidencias">
      <header className="header-incidencias">
        <h1>Incidencias</h1>
        <p>Gestión de incidencias reportadas en equipos y laboratorios.</p>
      </header>

      <section className="resumen-incidencias">
        <article className="card-incidencia">
          <div className="icon-incidencia">
            <AlertTriangle />
          </div>
          <div className="desc-incidencia">
            <h3>Pendientes y en revisión</h3>
            <h2>{incidencias === null ? "—" : pendientes}</h2>
          </div>
        </article>
        <article className="card-incidencia">
          <div className="icon-incidencia">
            <Flame />
          </div>
          <div className="desc-incidencia">
            <h3>Alta prioridad activa</h3>
            <h2>{incidencias === null ? "—" : altas}</h2>
          </div>
        </article>
        <article className="card-incidencia">
          <div className="icon-incidencia">
            <CheckCircle />
          </div>
          <div className="desc-incidencia">
            <h3>Arregladas</h3>
            <h2>{incidencias === null ? "—" : arregladas}</h2>
          </div>
        </article>
      </section>

      <section className="lista-incidencias">
        <header className="header-lista-incidencias">
          <h2>
            <List /> Listado de incidencias
          </h2>
          <button
            className="btn-nueva-incidencia"
            type="button"
            onClick={abrirCrear}
          >
            <Plus /> Nueva incidencia
          </button>
        </header>

        <div className="filtros-incidencias">
          <div className="busqueda-incidencias">
            <Search />
            <input
              aria-label="Buscar incidencias"
              placeholder="Buscar por descripción, equipo o usuario..."
              value={busqueda}
              onChange={(evento) =>
                cambiarFiltro(setBusqueda, evento.target.value)
              }
            />
          </div>
          <select
            aria-label="Filtrar por prioridad"
            value={filtroPrioridad}
            onChange={(evento) =>
              cambiarFiltro(setFiltroPrioridad, evento.target.value)
            }
          >
            <option value="">Todas las prioridades</option>
            <option value="A">Alta</option>
            <option value="M">Media</option>
            <option value="B">Baja</option>
          </select>
          <select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={(evento) =>
              cambiarFiltro(setFiltroEstado, evento.target.value)
            }
          >
            <option value="">Todos los estados</option>
            <option value="P">Pendiente</option>
            <option value="R">En revisión</option>
            <option value="A">Arreglada</option>
          </select>
        </div>

        {errorAccion && (
          <p className="incidencia-error" role="alert">
            {errorAccion}
          </p>
        )}

        <div className="tabla-incidencias">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Descripción</th>
                <th>Equipo</th>
                <th>Usuario</th>
                <th>Prioridad</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Estado del equipo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {errorCarga ? (
                <tr>
                  <td colSpan="9">
                    No se pudieron cargar las incidencias: {errorCarga}
                  </td>
                </tr>
              ) : incidencias === null ? (
                <tr>
                  <td colSpan="9">Cargando incidencias…</td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan="9">No se encontraron incidencias.</td>
                </tr>
              ) : (
                visibles.map((incidencia) => {
                  const [prioridad, clasePrioridad] = PRIORIDADES[
                    incidencia.prioridad
                  ] ?? [incidencia.prioridad, ""];
                  const [estado, claseEstado] = ESTADOS[incidencia.estado] ?? [
                    incidencia.estado,
                    "",
                  ];
                  const fecha = new Date(
                    incidencia.fecha.replace(" ", "T"),
                  ).toLocaleString("es-EC");

                  return (
                    <tr key={incidencia.codigo}>
                      <td>{incidencia.codigo}</td>
                      <td>{incidencia.descripcion}</td>
                      <td>{`${incidencia.equipoInventario} · ${incidencia.equipo} · ${incidencia.laboratorio}`}</td>
                      <td>{incidencia.usuario}</td>
                      <td>
                        <span className={clasePrioridad}>{prioridad}</span>
                      </td>
                      <td>{fecha}</td>
                      <td>
                        <span className={claseEstado}>{estado}</span>
                      </td>
                      <td>
                        <select
                          className="select-estado-incidencia"
                          aria-label={`Estado del equipo ${incidencia.equipoInventario}`}
                          value={incidencia.estadoEquipo}
                          onChange={(evento) => gestionar(incidencia, { estadoEquipo: evento.target.value })}
                        >
                          {Object.entries(ESTADOS_EQUIPO).map(([codigo, { nombre }]) => (
                            <option key={codigo} value={codigo}>
                              {nombre}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="acciones-incidencia">
                          <button
                            className="btn-editar-incidencia"
                            type="button"
                            aria-label={`Editar incidencia ${incidencia.codigo}`}
                            title="Editar"
                            onClick={() => abrirEditar(incidencia)}
                          >
                            <Pencil />
                          </button>
                          <select
                            className="select-estado-incidencia"
                            aria-label={`Cambiar estado de incidencia ${incidencia.codigo}`}
                            value={incidencia.estado}
                            onChange={(evento) =>
                              cambiarEstado(incidencia, evento.target.value)
                            }
                          >
                            <option value="P">Pendiente</option>
                            <option value="R">En revisión</option>
                            <option value="A">Arreglada</option>
                          </select>
                          {incidencia.estado !== "A" && (
                            <button
                              className="btn-arreglar-incidencia"
                              type="button"
                              title="Marcar arreglada"
                              aria-label={`Marcar incidencia ${incidencia.codigo} arreglada`}
                              onClick={() => cambiarEstado(incidencia, "A")}
                            >
                              <Check />
                            </button>
                          )}
                          <button
                            className="btn-eliminar-incidencia"
                            type="button"
                            aria-label={`Eliminar incidencia ${incidencia.codigo}`}
                            title="Eliminar"
                            onClick={() => borrar(incidencia)}
                          >
                            <Trash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {incidencias !== null && !errorCarga && (
          <footer className="footer-incidencias">
            <p>
              Mostrando{" "}
              {filtradas.length ? (paginaActual - 1) * POR_PAGINA + 1 : 0} a{" "}
              {Math.min(paginaActual * POR_PAGINA, filtradas.length)} de{" "}
              {filtradas.length} incidencias
            </p>
            <div className="paginacion-incidencias">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={paginaActual === 1}
                onClick={() => setPagina((actual) => Math.max(1, actual - 1))}
              >
                <ChevronLeft />
              </button>
              <span>
                Página {paginaActual} de {paginas}
              </span>
              <button
                type="button"
                aria-label="Página siguiente"
                disabled={paginaActual >= paginas}
                onClick={() =>
                  setPagina((actual) => Math.min(paginas, actual + 1))
                }
              >
                <ChevronRight />
              </button>
            </div>
          </footer>
        )}
      </section>

      {modalAbierto && (
        <div
          className="modal-incidencia-fondo"
          onMouseDown={(evento) => {
            if (evento.target === evento.currentTarget) cerrarModal();
          }}
        >
          <section
            className="modal-incidencia"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-incidencia"
          >
            <header>
              <h2 id="titulo-modal-incidencia">
                {incidenciaEditando ? "Editar incidencia" : "Nueva incidencia"}
              </h2>
              <button type="button" aria-label="Cerrar" onClick={cerrarModal}>
                <X />
              </button>
            </header>
            <form onSubmit={guardar}>
              <label>
                Descripción
                <textarea
                  required
                  maxLength="1000"
                  value={formulario.descripcion}
                  onChange={(evento) =>
                    setFormulario({
                      ...formulario,
                      descripcion: evento.target.value,
                    })
                  }
                />
              </label>
              <label>
                Equipo
                <select
                  required
                  value={formulario.equipoCodigo}
                  onChange={(evento) =>
                    setFormulario({
                      ...formulario,
                      equipoCodigo: evento.target.value,
                    })
                  }
                >
                  <option value="">Selecciona un equipo</option>
                  {equipos.map((equipo) => (
                    <option key={equipo.codigo} value={equipo.codigo}>
                      {etiquetaEquipo(equipo)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Prioridad
                <select
                  value={formulario.prioridad}
                  onChange={(evento) =>
                    setFormulario({
                      ...formulario,
                      prioridad: evento.target.value,
                    })
                  }
                >
                  <option value="A">Alta</option>
                  <option value="M">Media</option>
                  <option value="B">Baja</option>
                </select>
              </label>
              {errorFormulario && (
                <p className="incidencia-error" role="alert">
                  {errorFormulario}
                </p>
              )}
              <footer>
                <button
                  type="button"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando || equipos.length === 0}
                >
                  {guardando ? "Guardando…" : "Guardar"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default Incidencias;
