import {
  Clock,
  CheckCircle,
  XCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  obtenerResumenReservas,
  obtenerReservas,
  cambiarEstado,
} from "../../services/reservaService";
import "./style/reservas.css";

const estadosReserva = {
  P: { nombre: "Pendiente", clase: "pendiente" },
  A: { nombre: "Aprobada", clase: "aprobada" },
  R: { nombre: "Rechazada", clase: "rechazada" },
  C: { nombre: "Cancelada", clase: "cancelada" },
  F: { nombre: "Finalizada", clase: "finalizada" },
};
const POR_PAGINA = 10;

function Reservas() {
  const [resumen, setResumen] = useState({
    pendientes: 0,
    aprobadas: 0,
    rechazadas: 0,
  });

  const [reservas, setReservas] = useState(null);
  const [errorReservas, setErrorReservas] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [pagina, setPagina] = useState(1);

  function estaPendiente(reserva) {
    return reserva.estado === "P" ? true : false;
  }

  async function actualizarEstadoReserva(reserva, nuevoEstado) {
    try {
      await cambiarEstado({ ...reserva, estado: nuevoEstado });
      setReservas((actuales) =>
        actuales.map((actual) =>
          actual.codigo === reserva.codigo
            ? { ...actual, estado: nuevoEstado }
            : actual,
        ),
      );
      setResumen((actual) => ({
        ...actual,
        pendientes: Math.max(0, actual.pendientes - 1),
        [nuevoEstado === "A" ? "aprobadas" : "rechazadas"]:
          actual[nuevoEstado === "A" ? "aprobadas" : "rechazadas"] + 1,
      }));
      setErrorAccion("");
    } catch (error) {
      setErrorAccion(`No se pudo actualizar la reserva: ${error.message}`);
    }
  }

  useEffect(() => {
    async function cargarResumen() {
      try {
        const datos = await obtenerResumenReservas();
        setResumen(datos);
      } catch (error) {
        console.error("Error al cargar el resumen de reservas:", error);
      }
    }

    async function cargarTodas() {
      try {
        const datos = await obtenerReservas();
        setReservas(datos);
      } catch (error) {
        console.error("Error al cargar las reservas:", error);
        setErrorReservas(error.message);
      }
    }

    cargarResumen();
    cargarTodas();
  }, []);

  const reservasFiltradas = (reservas ?? []).filter(
    (reserva) => !filtroEstado || reserva.estado === filtroEstado,
  );
  const totalPaginas = Math.max(
    1,
    Math.ceil(reservasFiltradas.length / POR_PAGINA),
  );
  const reservasPagina = reservasFiltradas.slice(
    (pagina - 1) * POR_PAGINA,
    pagina * POR_PAGINA,
  );

  return (
    <section className="dashboard-admin">
      {/* Encabezado */}
      <header className="dashboard-page-header">
        <h1>Reservas</h1>
        <p>Gestiona las solicitudes de reserva de laboratorios.</p>
      </header>

      {/* Resumen */}
      <section className="dashboard-resumen">
        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <Clock />
          </div>

          <div className="desc-resumen-card">
            <h1>Pendientes</h1>
            <h2>{resumen.pendientes}</h2>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <CheckCircle />
          </div>

          <div className="desc-resumen-card">
            <h1>Aprobadas</h1>
            <h2>{resumen.aprobadas}</h2>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <XCircle />
          </div>

          <div className="desc-resumen-card">
            <h1>Rechazadas</h1>
            <h2>{resumen.rechazadas}</h2>
          </div>
        </aside>
      </section>

      {/* Lista de reservas */}
      <section className="dashboard-reservas">
        <header className="dashboard-header">
          <CalendarDays />
          <h1>Solicitudes de reserva</h1>
        </header>

        <nav
          className="filtros-reservas"
          aria-label="Filtrar reservas por estado"
        >
          {[
            ["", "Todas"],
            ["P", "Pendientes"],
            ["A", "Aprobadas"],
            ["R", "Rechazadas"],
            ["C", "Canceladas"],
            ["F", "Finalizadas"],
          ].map(([estado, etiqueta]) => (
            <button
              key={estado || "todas"}
              type="button"
              className={filtroEstado === estado ? "filtro-reserva-activo" : ""}
              aria-pressed={filtroEstado === estado}
              onClick={() => {
                setFiltroEstado(estado);
                setPagina(1);
              }}
            >
              {etiqueta}
            </button>
          ))}
        </nav>

        {errorAccion && <p role="alert">{errorAccion}</p>}

        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Solicitante</th>
              <th>Laboratorio</th>
              <th>Fecha y horario</th>
              <th>Motivo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {errorReservas ? (
              <tr>
                <td colSpan="7">
                  No se pudieron cargar las reservas: {errorReservas}
                </td>
              </tr>
            ) : reservas === null ? (
              <tr>
                <td colSpan="7">Cargando reservas...</td>
              </tr>
            ) : reservasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="7">No hay reservas para este filtro.</td>
              </tr>
            ) : (
              reservasPagina.map((reserva) => {
                const estado = estadosReserva[reserva.estado] ?? {
                  nombre: reserva.estado,
                  clase: "",
                };

                return (
                  <tr key={reserva.codigo}>
                    <td>{reserva.codigo}</td>
                    <td>{reserva.usuario}</td>
                    <td>{reserva.labNombre}</td>
                    <td>
                      {new Date(`${reserva.dia}T00:00:00`).toLocaleDateString(
                        "es-EC",
                      )}
                      {" – "}
                      {String(reserva.horaInicio).padStart(2, "0")}:00 a{" "}
                      {String(reserva.horaFinal).padStart(2, "0")}:00
                    </td>
                    <td>{reserva.motivo}</td>
                    <td>
                      <span className={`estado-reserva ${estado.clase}`}>
                        {estado.nombre}
                      </span>
                    </td>
                    <td>
                      {estaPendiente(reserva) && (
                        <div className="acciones-reserva">
                          <button
                            className="btn-aceptar"
                            type="button"
                            onClick={() =>
                              actualizarEstadoReserva(reserva, "A")
                            }
                          >
                            Aprobar
                          </button>
                          <button
                            className="btn-rechazar"
                            type="button"
                            onClick={() =>
                              actualizarEstadoReserva(reserva, "R")
                            }
                          >
                            Rechazar
                          </button>
                        </div>
                      )}

                      {!estaPendiente(reserva) && (
                        <div className="acciones-reserva">
                          <p>-</p>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        {reservas !== null && !errorReservas && (
          <footer className="paginacion-reservas">
            <span>
              Mostrando{" "}
              {reservasFiltradas.length ? (pagina - 1) * POR_PAGINA + 1 : 0} a{" "}
              {Math.min(pagina * POR_PAGINA, reservasFiltradas.length)} de{" "}
              {reservasFiltradas.length} reservas
            </span>
            <div>
              <button
                type="button"
                aria-label="Página anterior"
                disabled={pagina === 1}
                onClick={() => setPagina((actual) => Math.max(1, actual - 1))}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                Página {pagina} de {totalPaginas}
              </span>
              <button
                type="button"
                aria-label="Página siguiente"
                disabled={pagina >= totalPaginas}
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
    </section>
  );
}

export default Reservas;
