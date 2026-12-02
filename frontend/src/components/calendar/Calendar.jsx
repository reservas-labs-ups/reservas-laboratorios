import { ESTADOS_RESERVA } from "../../utils/estados.js";
import { textoFranja } from "../../utils/fechas.js";

const NOMBRES_ESTADO = { libre: "Libre", bloqueada: "Bloqueado", reservada: "Reservado" };
const TIPOS_BLOQUEO = { C: "Clase fija", M: "Mantenimiento", F: "Feriado" };

function etiquetaDia(fecha) {
  return new Date(`${fecha}T00:00:00`).toLocaleDateString("es-EC", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function Evento({ evento, modoPersonal }) {
  return (
    <div className="evento-calendario">
      <strong>{modoPersonal ? "Mi reserva" : evento.usuario}</strong>
      {evento.materia && <span>{evento.materia}</span>}
      <span>{evento.equipo ? `Equipo ${evento.equipo}` : "Laboratorio completo"}</span>
      <small>{ESTADOS_RESERVA[evento.estado].nombre}</small>
    </div>
  );
}

function Celda({ franja, modoPersonal }) {
  if (!franja) {
    return <div className="celda-calendario sin-datos">Sin datos</div>;
  }

  if (franja.estado === "bloqueada") {
    return (
      <div className="celda-calendario estado-bloqueada">
        <strong>
          Bloqueado{franja.bloqueoTipo ? ` · ${TIPOS_BLOQUEO[franja.bloqueoTipo]}` : ""}
        </strong>
        <span>{franja.motivo}</span>
      </div>
    );
  }

  const claseEstado = franja.reservas.length ? "estado-reservada" : `estado-${franja.estado}`;

  return (
    <div className={`celda-calendario ${claseEstado}`}>
      {franja.reservas.map((evento) => (
        <Evento key={evento.codigo} evento={evento} modoPersonal={modoPersonal} />
      ))}
      <strong>{NOMBRES_ESTADO[franja.estado]}</strong>
      {franja.motivo && <span>{franja.motivo}</span>}
      {franja.estado === "libre" && <span>{franja.cuposLibres} cupos libres</span>}
    </div>
  );
}

function Calendar({ disponibilidad, modoPersonal = false }) {
  const { dias = [], horarios = [], franjas = [] } = disponibilidad ?? {};

  return (
    <div className="calendario-tabla-wrap">
      <table className="calendario-tabla">
        <thead>
          <tr>
            <th>Horario</th>
            {dias.map((dia) => (
              <th key={dia}>{etiquetaDia(dia)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {horarios.map((horario) => (
            <tr key={horario.codigo}>
              <th>{textoFranja(horario)}</th>
              {dias.map((dia) => (
                <td key={dia}>
                  <Celda
                    franja={franjas.find((item) => item.dia === dia && item.horarioCodigo === horario.codigo)}
                    modoPersonal={modoPersonal}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!horarios.length && <p>Este laboratorio no tiene franjas de atención registradas.</p>}
      <div className="leyenda-calendario">
        <span>
          <i className="leyenda-libre" />
          Libre
        </span>
        <span>
          <i className="leyenda-reservado" />
          Reservado
        </span>
        <span>
          <i className="leyenda-bloqueado" />
          Bloqueado
        </span>
      </div>
    </div>
  );
}

export default Calendar;
