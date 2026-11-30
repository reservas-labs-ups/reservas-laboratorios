import {useState, useEffect} from 'react'
import { PcCase, Monitor, Calendar, TriangleAlert } from "lucide-react";
import { Link } from "react-router";

import {obtenerIncidencias} from '../../services/incidenciaService.js'
import {obtenerLaboratorios} from '../../services/laboratorioService.js'

import "./style/dashboard.css";

function DashboardAdmin() {

  const [incidencias, setIncidencias] = useState([]);
  const [incidenciasPendientes, setIncidenciasPendientes] = useState([]);

  const [laboratorios, setLaboratorios] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {

    async function obtIncidencias(){
        try{
          const datos = await obtenerIncidencias();
          const filtradas = datos.filter((dato) => dato.estado !== "A");
          setIncidenciasPendientes(datos.filter((dato) => dato.estado === "P"));
          setIncidencias(filtradas);
        }catch(error){
          setError(error.message);
        }
    }

    async function obtLaboratorios(){
      try{
        const datos = await obtenerLaboratorios();
        setLaboratorios(datos);
      }catch(err){
        setError(err.message);
      }
    }

    obtIncidencias();
    obtLaboratorios();

  },[]);

  function cambiarEstadoANombre(estado){
    if (estado === 'P'){
      return 'Pendiente';
    }else{
      return 'En Revisión';
    }
  };

  function setClaseEstadoIncidencia(estado){
    if (estado === 'P'){
      return 'estado-incidencia pendiente';
    }else{
      return 'estado-incidencia revision';
    }
  }

  if (error) return <p>Error: {error}</p>;

  return (
    <section className="dashboard-admin">
      <section className="dashboard-resumen">
        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <PcCase />
          </div>

          <div className="desc-resumen-card">
            <h1>Laboratorios</h1>
            <h2>{laboratorios.length}</h2>
            <span>Operativos</span>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <Monitor />
          </div>

          <div className="desc-resumen-card">
            <h1>Equipos</h1>
            <h2>96</h2>
            <span>Disponibles: 86</span>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <Calendar />
          </div>

          <div className="desc-resumen-card">
            <h1>Reservas</h1>
            <h2>12</h2>
            <span>Pendientes: 5</span>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <TriangleAlert />
          </div>

          <div className="desc-resumen-card">
            <h1>Incidencias</h1>
            <h2>{incidencias.length}</h2>
            <span>Pendientes: {incidenciasPendientes.length}</span>
          </div>
        </aside>
      </section>

      <section className="dashboard-reservas">
        <header className="dashboard-header">
          <Calendar />
          <h1>Solicitudes de reservas pendientes</h1>

          <Link to="/admin/reservas">Ver todas</Link>
        </header>

        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Solicitante</th>
              <th>Laboratorio</th>
              <th>Fecha y horario</th>
              <th>Asignatura / Motivo</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>R-0158</td>
              <td>María Torres (Docente)</td>
              <td>Lab. 2 – Redes</td>
              <td>Hoy, 14:00 – 16:00</td>
              <td>Práctica de configuración</td>
              <td>
                <div className="acciones-reserva">
                  <button className="btn-aceptar" type="button">
                    Aprobar
                  </button>

                  <button className="btn-rechazar" type="button">
                    Rechazar
                  </button>
                </div>
              </td>
            </tr>

            <tr>
              <td>R-0159</td>
              <td>Carlos Andrade (Docente)</td>
              <td>Lab. 1 – Base de Datos</td>
              <td>Mañana, 10:00 – 12:00</td>
              <td>Clase – Gestión de BD</td>
              <td>
                <div className="acciones-reserva">
                  <button className="btn-aceptar" type="button">
                    Aprobar
                  </button>

                  <button className="btn-rechazar" type="button">
                    Rechazar
                  </button>
                </div>
              </td>
            </tr>

            <tr>
              <td>R-0160</td>
              <td>Elena Paredes (Docente)</td>
              <td>Lab. 3 – Programación</td>
              <td>Mañana, 15:00 – 17:00</td>
              <td>Práctica de desarrollo</td>
              <td>
                <div className="acciones-reserva">
                  <button className="btn-aceptar" type="button">
                    Aprobar
                  </button>

                  <button className="btn-rechazar" type="button">
                    Rechazar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="dashboard-incidencias">
        <header className="dashboard-header">
          <TriangleAlert />
          <h1>Incidencias recientes</h1>

          <Link to="/admin/incidencias">Ver todas</Link>
        </header>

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

            {incidencias.map((i) => (
              <tr>
                <td>{i.codigo}</td>
                <td>{i.equipo}</td>
                <td>{i.laboratorio}</td>
                <td>{i.descripcion}</td>
                <td>{i.fecha}</td>
                <td>
                  <span className={setClaseEstadoIncidencia(i.estado)}>{cambiarEstadoANombre(i.estado)}</span>
                </td>
              </tr>
            ))}

          </tbody>
        </table>
      </section>
    </section>
  );
}

export default DashboardAdmin;
