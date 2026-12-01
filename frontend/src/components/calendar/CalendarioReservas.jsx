import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { obtenerLaboratorios } from "../../services/laboratorioService.js";
import api from "../../services/api.js";
import Calendar from "./Calendar.jsx";
import "./calendar.css";

function fechaLocal(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function semanaActual(fecha) {
  const lunes = new Date(`${fecha}T00:00:00`);
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
  return fechaLocal(lunes);
}

function CalendarioReservas() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [laboratorioCodigo, setLaboratorioCodigo] = useState("");
  const [semana, setSemana] = useState(() =>
    semanaActual(fechaLocal(new Date())),
  );
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    obtenerLaboratorios()
      .then((lista) => {
        setLaboratorios(lista);
        if (lista.length) setLaboratorioCodigo(String(lista[0].codigo));
      })
      .catch((err) => setError(err.message));
  }, []);

  const cargar = useCallback(async () => {
    if (!laboratorioCodigo) return;
    setCargando(true);
    setError("");
    try {
      setDisponibilidad(
        await api.get(
          `/laboratorios/${laboratorioCodigo}/disponibilidad?semana=${semana}`,
        ),
      );
    } catch (err) {
      setError(err.message);
      setDisponibilidad(null);
    } finally {
      setCargando(false);
    }
  }, [laboratorioCodigo, semana]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function cambiarSemana(delta) {
    const fecha = new Date(`${semana}T00:00:00`);
    fecha.setDate(fecha.getDate() + delta * 7);
    setSemana(fechaLocal(fecha));
  }

  return (
    <section className="calendario-reservas-panel">
      <header className="calendario-reservas-header">
        <CalendarDays />
        <div>
          <h2>Calendario de reservas</h2>
          <p>Se muestran los bloqueos y tus propias reservas.</p>
        </div>
      </header>
      <div className="calendario-controles">
        <label>
          Laboratorio
          <select
            value={laboratorioCodigo}
            onChange={(evento) => setLaboratorioCodigo(evento.target.value)}
          >
            {laboratorios.map((laboratorio) => (
              <option key={laboratorio.codigo} value={laboratorio.codigo}>
                {laboratorio.nombre}
              </option>
            ))}
          </select>
        </label>
        <div className="navegacion-semana">
          <button
            type="button"
            aria-label="Semana anterior"
            onClick={() => cambiarSemana(-1)}
          >
            <ChevronLeft />
          </button>
          <span>Semana del {semana}</span>
          <button
            type="button"
            aria-label="Semana siguiente"
            onClick={() => cambiarSemana(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      {error && (
        <p className="horarios-mensaje error" role="alert">
          {error}
        </p>
      )}
      {cargando ? (
        <p>Cargando calendario...</p>
      ) : disponibilidad ? (
        <Calendar disponibilidad={disponibilidad} modoPersonal />
      ) : (
        <p>No hay laboratorios disponibles para mostrar.</p>
      )}
    </section>
  );
}

export default CalendarioReservas;
