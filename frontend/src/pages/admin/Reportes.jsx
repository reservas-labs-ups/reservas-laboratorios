import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  RefreshCw,
} from "lucide-react";
import {
  obtenerEquiposConIncidencias,
  obtenerOcupacion,
} from "../../services/reportesService.js";
import { ESTADOS_EQUIPO } from "../../utils/estados.js";
import { fechaLocal, inicioSemana, sumarDias } from "../../utils/fechas.js";
import "./style/reportes.css";

function Reportes() {
  const [rango, setRango] = useState(() => {
    const lunes = inicioSemana(fechaLocal());
    return { desde: lunes, hasta: sumarDias(lunes, 4) };
  });
  const [ocupacion, setOcupacion] = useState(null);
  const [equipos, setEquipos] = useState(null);
  const [errorOcupacion, setErrorOcupacion] = useState("");
  const [errorEquipos, setErrorEquipos] = useState("");
  const [cargandoOcupacion, setCargandoOcupacion] = useState(true);
  const [cargandoEquipos, setCargandoEquipos] = useState(true);

  const cargarOcupacion = useCallback(
    () =>
      obtenerOcupacion(rango.desde, rango.hasta)
        .then((datos) => {
          setOcupacion(datos);
          setErrorOcupacion("");
        })
        .catch((error) => setErrorOcupacion(error.message))
        .finally(() => setCargandoOcupacion(false)),
    [rango],
  );

  useEffect(() => {
    cargarOcupacion();
  }, [cargarOcupacion]);

  function actualizar() {
    setCargandoOcupacion(true);
    cargarOcupacion();
  }

  useEffect(() => {
    async function cargarEquipos() {
      try {
        setEquipos(await obtenerEquiposConIncidencias(5));
      } catch (error) {
        setErrorEquipos(error.message);
      } finally {
        setCargandoEquipos(false);
      }
    }
    cargarEquipos();
  }, []);

  const promedioOcupacion = ocupacion?.length
    ? (
        ocupacion.reduce(
          (total, laboratorio) => total + laboratorio.porcentaje,
          0,
        ) / ocupacion.length
      ).toFixed(1)
    : "0.0";
  const totalIncidencias =
    equipos?.reduce((total, equipo) => total + equipo.incidencias, 0) ?? 0;
  const maxIncidencias = Math.max(
    1,
    ...(equipos ?? []).map((equipo) => equipo.incidencias),
  );

  return (
    <section className="dashboard-admin reportes-admin">
      <header className="dashboard-page-header">
        <h1>Reportes</h1>
        <p>
          Consulta las horas libres y la ocupación por laboratorio en un rango de
          fechas, además de los equipos con más incidencias.
        </p>
      </header>

      <section
        className="dashboard-resumen reportes-resumen"
        aria-label="Resumen de reportes"
      >
        <article className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <BarChart3 />
          </div>
          <div className="desc-resumen-card">
            <h1>Laboratorios</h1>
            <h2>{ocupacion?.length ?? "—"}</h2>
            <span>incluidos en el reporte</span>
          </div>
        </article>
        <article className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <Activity />
          </div>
          <div className="desc-resumen-card">
            <h1>Ocupación promedio</h1>
            <h2>{ocupacion ? `${promedioOcupacion}%` : "—"}</h2>
            <span>de las horas de atención</span>
          </div>
        </article>
        <article className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <ChartNoAxesColumnIncreasing />
          </div>
          <div className="desc-resumen-card">
            <h1>Incidencias destacadas</h1>
            <h2>{equipos ? totalIncidencias : "—"}</h2>
            <span>en los 5 equipos principales</span>
          </div>
        </article>
      </section>

      <section className="reporte-panel">
        <header className="dashboard-header">
          <CalendarDays />
          <div>
            <h2>Ocupación por laboratorio</h2>
            <p>Horas de atención de lunes a viernes, sin contar franjas bloqueadas.</p>
          </div>
        </header>
        <div className="filtros-reporte">
          <label>
            Desde
            <input
              type="date"
              value={rango.desde}
              max={rango.hasta}
              onChange={(evento) => setRango({ ...rango, desde: evento.target.value })}
            />
          </label>
          <label>
            Hasta
            <input
              type="date"
              value={rango.hasta}
              min={rango.desde}
              onChange={(evento) => setRango({ ...rango, hasta: evento.target.value })}
            />
          </label>
          <button
            className="btn-actualizar-reporte"
            type="button"
            onClick={actualizar}
            disabled={cargandoOcupacion}
          >
            <RefreshCw size={17} className={cargandoOcupacion ? "girando" : ""} />
            Actualizar
          </button>
        </div>
        {errorOcupacion ? (
          <p className="reporte-mensaje error" role="alert">
            No se pudo cargar la ocupación: {errorOcupacion}
          </p>
        ) : (
          <div className="tabla-reporte-wrap">
            <table className="tabla-reporte">
              <thead>
                <tr>
                  <th>Laboratorio</th>
                  <th>Horas ocupadas</th>
                  <th>Horas libres</th>
                  <th>Ocupación de hoy</th>
                </tr>
              </thead>
              <tbody>
                {cargandoOcupacion && !ocupacion ? (
                  <tr>
                    <td colSpan="4">Cargando ocupación...</td>
                  </tr>
                ) : ocupacion?.length ? (
                  ocupacion.map((laboratorio) => (
                    <tr key={laboratorio.codigo}>
                      <td>{laboratorio.nombre}</td>
                      <td>{laboratorio.horasReservadas} h</td>
                      <td>{laboratorio.horasLibres} h</td>
                      <td>
                        <div className="ocupacion-celda">
                          <div
                            className="barra-ocupacion"
                            role="img"
                            aria-label={`${laboratorio.porcentaje}% de ocupación`}
                          >
                            <span
                              style={{
                                width: `${Math.min(laboratorio.porcentaje, 100)}%`,
                              }}
                            />
                          </div>
                          <strong>{laboratorio.porcentaje}%</strong>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">No hay laboratorios registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="reporte-panel">
        <header className="dashboard-header">
          <ChartNoAxesColumnIncreasing />
          <div>
            <h2>Equipos con más incidencias</h2>
            <p>Equipos ordenados por la cantidad de incidencias reportadas.</p>
          </div>
        </header>
        {errorEquipos ? (
          <p className="reporte-mensaje error" role="alert">
            No se pudieron cargar las incidencias: {errorEquipos}
          </p>
        ) : (
          <div className="tabla-reporte-wrap">
            <table className="tabla-reporte">
              <thead>
                <tr>
                  <th>Equipo</th>
                  <th>Laboratorio</th>
                  <th>Estado</th>
                  <th>Incidencias</th>
                </tr>
              </thead>
              <tbody>
                {cargandoEquipos ? (
                  <tr>
                    <td colSpan="4">Cargando equipos...</td>
                  </tr>
                ) : equipos?.length ? (
                  equipos.map((equipo) => (
                    <tr key={equipo.codigo}>
                      <td>
                        {equipo.tipo}{" "}
                        <span className="codigo-equipo">
                          {equipo.inventario}
                        </span>
                      </td>
                      <td>{equipo.laboratorio}</td>
                      <td>
                        {ESTADOS_EQUIPO[equipo.estado].nombre}
                      </td>
                      <td>
                        <div className="incidencias-celda">
                          <div
                            className="barra-incidencias"
                            role="img"
                            aria-label={`${equipo.incidencias} incidencias`}
                          >
                            <span
                              style={{
                                width: `${(equipo.incidencias / maxIncidencias) * 100}%`,
                              }}
                            />
                          </div>
                          <strong>{equipo.incidencias}</strong>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4">Todavía no hay incidencias registradas.</td>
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

export default Reportes;
