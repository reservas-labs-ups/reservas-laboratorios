import {useState, useEffect} from 'react'
import { PcCase, Monitor, Calendar, TriangleAlert } from "lucide-react";
import { Link } from "react-router";

import {obtenerReservas, cambiarEstado} from "../../services/reservaService";
import {obtenerIncidencias} from '../../services/incidenciaService.js'
import {obtenerLaboratorios} from '../../services/laboratorioService.js'
import {obtenerEquipos} from '../../services/equiposService.js'

import "./style/dashboard.css";

function DashboardAdmin() {

  const [incidencias, setIncidencias] = useState([]);
  const [incidenciasPendientes, setIncidenciasPendientes] = useState([]);
  const [reservas,setReservas] = useState([]);
  const [equipos,setEquipos] = useState([]);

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

    async function cargarReservasPendientes() {
      try {
        const datos = await obtenerReservas();
        setReservas(datos.filter((r) => r.estado === 'P'));
      } catch (error) {
        setError(error.message);
      }
    }

    async function cargarCantEquipos(){
      try{
        const datos = await obtenerEquipos();
        setEquipos(datos);
      }catch(err){
        setError(err.message);
      }
    }

    obtIncidencias();
    obtLaboratorios();
    cargarReservasPendientes();
    cargarCantEquipos();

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

  async function cambiarEstadoReserva(reserva, estado){
    try {
      await cambiarEstado({ ...reserva, estado });
      setReservas((actuales) =>
        actuales.filter((actual) => actual.codigo !== reserva.codigo),
      );
    } catch (err) {
      setError(err.message);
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
            <h2>{equipos.length}</h2>
            <span>Disponibles: {equipos.filter((e) => e.estado === 'O').length}</span>
          </div>
        </aside>

        <aside className="aside-dashboard-card">
          <div className="icon-resumen-card">
            <Calendar />
          </div>

          <div className="desc-resumen-card">
            <h1>Reservas</h1>
            <h2>{reservas.length}</h2>
            <span>Pendientes</span>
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

            {reservas.map((reserva) => (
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
                  <div className="acciones-reserva">
                    <button className="btn-aceptar" type="button" onClick={() => cambiarEstadoReserva(reserva, 'A')}>
                      Aprobar
                    </button>
                    <button className="btn-rechazar" type="button" onClick={() => cambiarEstadoReserva(reserva, 'R')}>
                      Rechazar
                    </button>
                  </div>
                </td>
              </tr>
            ))}

          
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
