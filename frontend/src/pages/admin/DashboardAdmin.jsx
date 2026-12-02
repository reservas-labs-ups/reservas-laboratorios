import { useEffect, useState } from "react";
import { PcCase, Monitor, Calendar, TriangleAlert } from "lucide-react";
import { Link } from "react-router";
import { obtenerReservas } from "../../services/reservaService";
import { obtenerIncidencias } from "../../services/incidenciaService.js";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { obtenerEquipos } from "../../services/equiposService.js";
import { ESTADOS_INCIDENCIA } from "../../utils/estados.js";
import { formatoFecha, textoFranja } from "../../utils/fechas.js";
import "./style/dashboard.css";

function useDatos(cargar) {
  const [estado, setEstado] = useState({ datos: [], error: "" });

  useEffect(() => {
    cargar()
      .then((datos) => setEstado({ datos, error: "" }))
      .catch((error) => setEstado({ datos: [], error: error.message }));
  }, [cargar]);

  return estado;
}

function FilaMensaje({ columnas, children }) {
  return (
    <tr>
      <td colSpan={columnas}>{children}</td>
    </tr>
  );
}

function DashboardAdmin() {
  const laboratorios = useDatos(obtenerLaboratorios);
  const equipos = useDatos(obtenerEquipos);
  const reservas = useDatos(obtenerReservas);
  const incidencias = useDatos(obtenerIncidencias);

  const pendientes = reservas.datos.filter((reserva) => reserva.estado === "P");
  const incidenciasAbiertas = incidencias.datos.filter((incidencia) => incidencia.estado !== "A");

  const tarjetas = [
    {
      titulo: "Laboratorios",
      valor: laboratorios.datos.length,
      detalle: `Disponibles: ${laboratorios.datos.filter((lab) => lab.estado === "D").length}`,
      Icono: PcCase,
    },
    {
      titulo: "Equipos",
      valor: equipos.datos.length,
      detalle: `Operativos: ${equipos.datos.filter((equipo) => equipo.estado === "O").length}`,
      Icono: Monitor,
    },
    { titulo: "Reservas", valor: pendientes.length, detalle: "Pendientes de revisión", Icono: Calendar },
    {
      titulo: "Incidencias",
      valor: incidenciasAbiertas.length,
      detalle: `Pendientes: ${incidenciasAbiertas.filter((incidencia) => incidencia.estado === "P").length}`,
      Icono: TriangleAlert,
    },
  ];

  return (
    <section className="dashboard-admin">
      <section className="dashboard-resumen">
        {tarjetas.map(({ titulo, valor, detalle, Icono }) => (
          <aside className="aside-dashboard-card" key={titulo}>
            <div className="icon-resumen-card">
              <Icono />
            </div>
            <div className="desc-resumen-card">
              <h1>{titulo}</h1>
              <h2>{valor}</h2>
              <span>{detalle}</span>
            </div>
          </aside>
        ))}
      </section>

      <section className="dashboard-reservas">
        <header className="dashboard-header">
          <Calendar />
          <h1>Solicitudes de reservas pendientes</h1>
          <Link to="/admin/reservas">Revisar en Reservas</Link>
        </header>

        <div className="tabla-responsive">
          <table>
            <thead>
              <tr>
                <th>Id</th>
                <th>Solicitante</th>
                <th>Laboratorio</th>
                <th>Fecha y horario</th>
                <th>Asignatura / Motivo</th>
              </tr>
            </thead>
            <tbody>
              {reservas.error ? (
                <FilaMensaje columnas={5}>No se pudieron cargar las reservas: {reservas.error}</FilaMensaje>
              ) : pendientes.length === 0 ? (
                <FilaMensaje columnas={5}>No hay solicitudes pendientes.</FilaMensaje>
              ) : (
                pendientes.map((reserva) => (
                  <tr key={reserva.codigo}>
                    <td>{reserva.codigo}</td>
                    <td>{reserva.usuario}</td>
                    <td>{reserva.labNombre}</td>
                    <td>
                      {formatoFecha(reserva.dia)} · {textoFranja(reserva)}
                    </td>
                    <td>
                      {reserva.materia} · {reserva.motivo}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="dashboard-incidencias">
        <header className="dashboard-header">
          <TriangleAlert />
          <h1>Incidencias abiertas</h1>
          <Link to="/admin/incidencias">Ver todas</Link>
        </header>

        <div className="tabla-responsive">
          <table>
            <thead>
              <tr>
                <th>Id</th>
                <th>Equipo</th>
                <th>Laboratorio</th>
                <th>Descripción</th>
                <th>Reporte</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {incidencias.error ? (
                <FilaMensaje columnas={6}>No se pudieron cargar las incidencias: {incidencias.error}</FilaMensaje>
              ) : incidenciasAbiertas.length === 0 ? (
                <FilaMensaje columnas={6}>No hay incidencias abiertas.</FilaMensaje>
              ) : (
                incidenciasAbiertas.map((incidencia) => {
                  const estado = ESTADOS_INCIDENCIA[incidencia.estado];
                  return (
                    <tr key={incidencia.codigo}>
                      <td>{incidencia.codigo}</td>
                      <td>{incidencia.equipoInventario}</td>
                      <td>{incidencia.laboratorio}</td>
                      <td>{incidencia.descripcion}</td>
                      <td>{incidencia.fecha}</td>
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

export default DashboardAdmin;
