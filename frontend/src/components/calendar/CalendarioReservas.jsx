import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { obtenerDisponibilidad, obtenerLaboratorios } from "../../services/laboratorioService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { ROLES } from "../../utils/roles.js";
import { fechaLocal, inicioSemana, sumarDias } from "../../utils/fechas.js";
import Calendar from "./Calendar.jsx";
import "./calendar.css";

function CalendarioReservas({ laboratorioInicial = "" }) {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === ROLES.ADMIN;
  const [laboratorios, setLaboratorios] = useState([]);
  const [laboratorioElegido, setLaboratorioElegido] = useState(laboratorioInicial);
  const [semana, setSemana] = useState(() => inicioSemana(fechaLocal()));
  const [disponibilidad, setDisponibilidad] = useState(null);
  const [error, setError] = useState("");

  const laboratorioCodigo = laboratorioElegido || String(laboratorios[0]?.codigo ?? "");

  useEffect(() => {
    obtenerLaboratorios()
      .then(setLaboratorios)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!laboratorioCodigo) return;
    obtenerDisponibilidad(laboratorioCodigo, semana)
      .then((datos) => {
        setDisponibilidad(datos);
        setError("");
      })
      .catch((err) => setError(err.message));
  }, [laboratorioCodigo, semana]);

  return (
    <section className="calendario-reservas-panel">
      <header className="calendario-reservas-header">
        <CalendarDays />
        <div>
          <h2>Calendario semanal</h2>
          <p>
            {esAdmin
              ? "Franjas libres, reservadas y bloqueadas con el detalle de cada reserva."
              : "Franjas libres, reservadas y bloqueadas. Solo se muestra el detalle de tus reservas."}
          </p>
        </div>
      </header>
      <div className="calendario-controles">
        <label>
          Laboratorio
          <select value={laboratorioCodigo} onChange={(evento) => setLaboratorioElegido(evento.target.value)}>
            {laboratorios.map((laboratorio) => (
              <option key={laboratorio.codigo} value={laboratorio.codigo}>
                {laboratorio.nombre}
              </option>
            ))}
          </select>
        </label>
        <div className="navegacion-semana">
          <button type="button" aria-label="Semana anterior" onClick={() => setSemana(sumarDias(semana, -7))}>
            <ChevronLeft />
          </button>
          <span>Semana del {semana}</span>
          <button type="button" aria-label="Semana siguiente" onClick={() => setSemana(sumarDias(semana, 7))}>
            <ChevronRight />
          </button>
        </div>
      </div>
      {error && (
        <p className="horarios-mensaje error" role="alert">
          {error}
        </p>
      )}
      {disponibilidad ? <Calendar disponibilidad={disponibilidad} modoPersonal={!esAdmin} /> : !error && <p>Cargando calendario...</p>}
    </section>
  );
}

export default CalendarioReservas;
