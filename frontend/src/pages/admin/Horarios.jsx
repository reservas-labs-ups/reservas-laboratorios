import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Pencil, Plus, Trash2, X } from "lucide-react";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import { actualizarHorario, crearHorario, eliminarHorario, obtenerHorarios } from "../../services/horarioService.js";
import api from "../../services/api.js";
import Calendar from "../../components/calendar/Calendar.jsx";
import "./style/horarios.css";

const vacio = { horaInicio: "", horaFinal: "" };

function fechaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function inicioSemana(fecha) {
  const dia = new Date(`${fecha}T00:00:00`);
  dia.setDate(dia.getDate() - ((dia.getDay() + 6) % 7));
  return fechaLocal(dia);
}

function Horarios() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [laboratorioCodigo, setLaboratorioCodigo] = useState("");
  const [semana, setSemana] = useState(() => inicioSemana(fechaLocal(new Date())));
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [horarios, setHorarios] = useState([]);
  const [formulario, setFormulario] = useState(vacio);
  const [editando, setEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    if (!laboratorioCodigo) return;
    setCargando(true);
    setError("");
    try {
      const [horariosActuales, disponibilidadActual] = await Promise.all([
        obtenerHorarios(),
        api.get(`/laboratorios/${laboratorioCodigo}/disponibilidad?semana=${semana}`),
      ]);
      setHorarios(horariosActuales);
      setDisponibilidad(disponibilidadActual);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [laboratorioCodigo, semana]);

  useEffect(() => {
    obtenerLaboratorios()
      .then((lista) => {
        setLaboratorios(lista);
        if (lista.length) setLaboratorioCodigo(String(lista[0].codigo));
      })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  function moverSemana(delta) {
    const fecha = new Date(`${semana}T00:00:00`);
    fecha.setDate(fecha.getDate() + delta * 7);
    setSemana(fechaLocal(fecha));
  }

  function abrirNuevo() {
    setEditando(null);
    setFormulario(vacio);
    setMensaje("");
    setMostrarFormulario(true);
  }

  function abrirEdicion(horario) {
    setEditando(horario);
    setFormulario({ horaInicio: String(horario.horaInicio), horaFinal: String(horario.horaFinal) });
    setMensaje("");
    setMostrarFormulario(true);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setGuardando(true);
    setError("");
    try {
      const datos = { horaInicio: Number(formulario.horaInicio), horaFinal: Number(formulario.horaFinal) };
      if (editando) await actualizarHorario(editando.codigo, datos);
      else await crearHorario(datos);
      setEditando(null);
      setFormulario(vacio);
      setMostrarFormulario(false);
      setMensaje(editando ? "Horario actualizado." : "Horario creado.");
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  async function borrar(horario) {
    if (!window.confirm(`¿Eliminar el horario de ${horario.horaInicio}:00 a ${horario.horaFinal}:00?`)) return;
    setError("");
    try {
      await eliminarHorario(horario.codigo);
      setMensaje("Horario eliminado.");
      await cargar();
    } catch (err) {
      setError(`No se pudo eliminar el horario. Puede estar asociado a reservas o bloqueos. ${err.message}`);
    }
  }

  return (
    <section className="dashboard-admin pagina-horarios">
      <header className="dashboard-page-header">
        <h1>Horarios</h1>
        <p>Consulta bloqueos, reservas y franjas libres; administra los horarios de atención.</p>
      </header>

      <section className="horarios-panel">
        <header className="dashboard-header">
          <CalendarDays />
          <div><h2>Calendario de disponibilidad</h2><p>Disponibilidad semanal obtenida del sistema.</p></div>
        </header>
        <div className="calendario-controles">
          <label>Laboratorio
            <select value={laboratorioCodigo} onChange={(evento) => setLaboratorioCodigo(evento.target.value)}>
              {laboratorios.map((lab) => <option key={lab.codigo} value={lab.codigo}>{lab.nombre}</option>)}
            </select>
          </label>
          <div className="navegacion-semana">
            <button type="button" aria-label="Semana anterior" onClick={() => moverSemana(-1)}><ChevronLeft /></button>
            <span>Semana del {semana}</span>
            <button type="button" aria-label="Semana siguiente" onClick={() => moverSemana(1)}><ChevronRight /></button>
          </div>
        </div>
        {error && <p className="horarios-mensaje error" role="alert">{error}</p>}
        {cargando ? <p>Cargando calendario...</p> : disponibilidad ? <Calendar disponibilidad={disponibilidad} /> : <p>Selecciona un laboratorio para ver su disponibilidad.</p>}
      </section>

      <section className="horarios-panel">
        <header className="dashboard-header horarios-lista-titulo">
          <Clock3 />
          <div><h2>Franjas horarias</h2><p>Crea, edita o elimina los horarios disponibles para reservas.</p></div>
          <button className="btn-nuevo-horario" type="button" onClick={abrirNuevo}><Plus size={17} />Nuevo horario</button>
        </header>
        {mensaje && <p className="horarios-mensaje exito" role="status">{mensaje}</p>}
        <div className="tabla-horarios-wrap"><table className="tabla-horarios">
          <thead><tr><th>Inicio</th><th>Fin</th><th>Duración</th><th>Acciones</th></tr></thead>
          <tbody>{horarios.length ? horarios.map((horario) => (
            <tr key={horario.codigo}>
              <td>{String(horario.horaInicio).padStart(2, "0")}:00</td>
              <td>{String(horario.horaFinal).padStart(2, "0")}:00</td>
              <td>{horario.horaFinal - horario.horaInicio} h</td>
              <td className="acciones-horario"><button type="button" aria-label="Editar horario" onClick={() => abrirEdicion(horario)}><Pencil size={17} /></button><button type="button" aria-label="Eliminar horario" onClick={() => borrar(horario)}><Trash2 size={17} /></button></td>
            </tr>
          )) : <tr><td colSpan="4">No hay franjas horarias registradas.</td></tr>}</tbody>
        </table></div>
      </section>

      {mostrarFormulario && (
        <div className="modal-horario-fondo" role="presentation" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) { setEditando(null); setFormulario(vacio); setMostrarFormulario(false); } }}>
          <form className="modal-horario" onSubmit={guardar}>
            <header><h2>{editando ? "Editar horario" : "Nuevo horario"}</h2><button type="button" aria-label="Cerrar" onClick={() => { setEditando(null); setFormulario(vacio); setMostrarFormulario(false); }}><X /></button></header>
            <label>Hora de inicio (0–23)<input type="number" min="0" max="23" required value={formulario.horaInicio} onChange={(e) => setFormulario({ ...formulario, horaInicio: e.target.value })} /></label>
            <label>Hora de fin (1–24)<input type="number" min="1" max="24" required value={formulario.horaFinal} onChange={(e) => setFormulario({ ...formulario, horaFinal: e.target.value })} /></label>
            <div className="acciones-modal-horario"><button type="button" onClick={() => { setEditando(null); setFormulario(vacio); setMostrarFormulario(false); }}>Cancelar</button><button className="btn-nuevo-horario" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
          </form>
        </div>
      )}
    </section>
  );
}

export default Horarios;
