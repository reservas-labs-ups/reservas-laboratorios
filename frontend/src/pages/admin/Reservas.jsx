import { useCallback, useEffect, useState } from "react";
import { Clock, CheckCircle, XCircle, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  obtenerResumenReservas,
  obtenerReservas,
  aprobarReserva,
  rechazarReserva,
} from "../../services/reservaService";
import Modal from "../../components/ui/Modal.jsx";
import { ESTADOS_RESERVA } from "../../utils/estados.js";
import { formatoFecha, textoFranja } from "../../utils/fechas.js";
import "./style/reservas.css";

const POR_PAGINA = 10;
const FILTROS = [["", "Todas"], ...Object.entries(ESTADOS_RESERVA).map(([codigo, { nombre }]) => [codigo, nombre])];

function Reservas() {
  const [resumen, setResumen] = useState({ pendientes: 0, aprobadas: 0, rechazadas: 0 });
  const [reservas, setReservas] = useState(null);
  const [error, setError] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [pagina, setPagina] = useState(1);
  const [respuesta, setRespuesta] = useState(null);
  const [errorRespuesta, setErrorRespuesta] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(
    () =>
      Promise.all([obtenerResumenReservas(), obtenerReservas()])
        .then(([datosResumen, datosReservas]) => {
          setResumen(datosResumen);
          setReservas(datosReservas);
          setError("");
        })
        .catch((err) => setError(err.message)),
    []
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  function abrirRespuesta(reserva, accion) {
    setRespuesta({ reserva, accion, mensaje: "" });
    setErrorRespuesta("");
  }

  async function enviarRespuesta(evento) {
    evento.preventDefault();
    setGuardando(true);
    setErrorRespuesta("");
    try {
      const { reserva, accion, mensaje } = respuesta;
      if (accion === "aprobar") await aprobarReserva(reserva.codigo, mensaje.trim());
      else await rechazarReserva(reserva.codigo, mensaje.trim());
      setRespuesta(null);
      await cargar();
    } catch (err) {
      setErrorRespuesta(err.message);
    } finally {
      setGuardando(false);
    }
  }

  const reservasFiltradas = (reservas ?? []).filter((reserva) => !filtroEstado || reserva.estado === filtroEstado);
  const totalPaginas = Math.max(1, Math.ceil(reservasFiltradas.length / POR_PAGINA));
  const reservasPagina = reservasFiltradas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);

  const tarjetas = [
    { titulo: "Pendientes", valor: resumen.pendientes, Icono: Clock },
    { titulo: "Aprobadas", valor: resumen.aprobadas, Icono: CheckCircle },
    { titulo: "Rechazadas", valor: resumen.rechazadas, Icono: XCircle },
  ];

  return (
    <section className="dashboard-admin">
      <header className="dashboard-page-header">
        <h1>Reservas</h1>
        <p>Gestiona las solicitudes de reserva de laboratorios.</p>
      </header>

      <section className="dashboard-resumen">
        {tarjetas.map(({ titulo, valor, Icono }) => (
          <aside className="aside-dashboard-card" key={titulo}>
            <div className="icon-resumen-card">
              <Icono />
            </div>
            <div className="desc-resumen-card">
              <h1>{titulo}</h1>
              <h2>{valor}</h2>
            </div>
          </aside>
        ))}
      </section>

      <section className="dashboard-reservas">
        <header className="dashboard-header">
          <CalendarDays />
          <h1>Solicitudes de reserva</h1>
        </header>

        <nav className="filtros-reservas" aria-label="Filtrar reservas por estado">
          {FILTROS.map(([estado, etiqueta]) => (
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

        <div className="tabla-responsive">
          <table>
            <thead>
              <tr>
                <th>Id</th>
                <th>Solicitante</th>
                <th>Laboratorio</th>
                <th>Tipo</th>
                <th>Fecha y horario</th>
                <th>Asignatura y motivo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td colSpan="8">No se pudieron cargar las reservas: {error}</td>
                </tr>
              ) : reservas === null ? (
                <tr>
                  <td colSpan="8">Cargando reservas...</td>
                </tr>
              ) : reservasPagina.length === 0 ? (
                <tr>
                  <td colSpan="8">No hay reservas para este filtro.</td>
                </tr>
              ) : (
                reservasPagina.map((reserva) => {
                  const estado = ESTADOS_RESERVA[reserva.estado];
                  return (
                    <tr key={reserva.codigo}>
                      <td>{reserva.codigo}</td>
                      <td>{reserva.usuario}</td>
                      <td>{reserva.labNombre}</td>
                      <td>{reserva.equipoCodigo ? `Equipo ${reserva.equipoInventario}` : "Laboratorio completo"}</td>
                      <td>
                        {formatoFecha(reserva.dia)}
                        <br />
                        {textoFranja(reserva)}
                      </td>
                      <td>
                        <strong>{reserva.materia}</strong>
                        <br />
                        {reserva.motivo}
                        {reserva.mensaje && <small className="mensaje-reserva">Respuesta: {reserva.mensaje}</small>}
                      </td>
                      <td>
                        <span className={`estado-reserva ${estado.clase}`}>{estado.nombre}</span>
                      </td>
                      <td>
                        {reserva.estado === "P" ? (
                          <div className="acciones-reserva">
                            <button className="btn-aceptar" type="button" onClick={() => abrirRespuesta(reserva, "aprobar")}>
                              Aprobar
                            </button>
                            <button className="btn-rechazar" type="button" onClick={() => abrirRespuesta(reserva, "rechazar")}>
                              Rechazar
                            </button>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {reservas !== null && !error && (
          <footer className="paginacion-reservas">
            <span>
              Mostrando {reservasFiltradas.length ? (pagina - 1) * POR_PAGINA + 1 : 0} a{" "}
              {Math.min(pagina * POR_PAGINA, reservasFiltradas.length)} de {reservasFiltradas.length} reservas
            </span>
            <div>
              <button
                type="button"
                aria-label="Página anterior"
                disabled={pagina === 1}
                onClick={() => setPagina((actual) => actual - 1)}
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
                onClick={() => setPagina((actual) => actual + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </footer>
        )}
      </section>

      {respuesta && (
        <Modal
          titulo={respuesta.accion === "aprobar" ? "Aprobar solicitud" : "Rechazar solicitud"}
          onCerrar={() => setRespuesta(null)}
        >
          <form className="formulario-modal" onSubmit={enviarRespuesta}>
            <p>
              {respuesta.reserva.usuario} · {respuesta.reserva.labNombre} · {formatoFecha(respuesta.reserva.dia)},{" "}
              {textoFranja(respuesta.reserva)}
            </p>
            <label>
              {respuesta.accion === "aprobar" ? "Mensaje para el docente (opcional)" : "Motivo del rechazo"}
              <textarea
                value={respuesta.mensaje}
                onChange={(evento) => setRespuesta({ ...respuesta, mensaje: evento.target.value })}
                required={respuesta.accion === "rechazar"}
                minLength={respuesta.accion === "rechazar" ? 3 : undefined}
                maxLength={300}
              />
            </label>
            {errorRespuesta && (
              <p className="mensaje-error" role="alert">
                {errorRespuesta}
              </p>
            )}
            <footer className="formulario-modal-acciones">
              <button type="button" onClick={() => setRespuesta(null)}>
                Cancelar
              </button>
              <button type="submit" className={respuesta.accion === "rechazar" ? "peligro" : ""} disabled={guardando}>
                {guardando ? "Guardando..." : respuesta.accion === "aprobar" ? "Aprobar" : "Rechazar"}
              </button>
            </footer>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default Reservas;
