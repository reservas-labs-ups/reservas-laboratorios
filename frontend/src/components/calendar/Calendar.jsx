const nombresEstado = {
  libre: "Libre",
  bloqueada: "Bloqueado",
  reservada: "Reservado",
};

function etiquetaDia(fecha) {
  return new Date(`${fecha}T00:00:00`).toLocaleDateString("es-EC", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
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
              <th>
                {String(horario.horaInicio).padStart(2, "0")}:00–
                {String(horario.horaFinal).padStart(2, "0")}:00
              </th>
              {dias.map((dia) => {
                const franja = franjas.find(
                  (item) =>
                    item.dia === dia && item.horarioCodigo === horario.codigo,
                );
                const esBloqueada = franja?.estado === "bloqueada";
                const eventos = franja?.reservas ?? [];
                const mostrarFranja =
                  !modoPersonal || esBloqueada || eventos.length > 0;
                return (
                  <td key={dia}>
                    {!mostrarFranja ? (
                      <div
                        className="celda-calendario celda-vacia"
                        aria-label="Sin eventos"
                      />
                    ) : franja ? (
                      <div
                        className={`celda-calendario ${esBloqueada ? "estado-bloqueada" : eventos.length ? "estado-reservada" : `estado-${franja.estado}`}`}
                      >
                        {esBloqueada ? (
                          <>
                            <strong>
                              Bloqueado
                              {franja.bloqueoTipo
                                ? ` · ${franja.bloqueoTipo === "C" ? "Clase fija" : franja.bloqueoTipo === "M" ? "Mantenimiento" : "Feriado"}`
                                : ""}
                            </strong>
                            <span>{franja.motivo}</span>
                          </>
                        ) : eventos.length ? (
                          eventos.map((evento) => (
                            <div
                              className="evento-calendario"
                              key={evento.codigo}
                            >
                              <strong>
                                {modoPersonal ? "Mi reserva" : evento.usuario}
                              </strong>
                              <span>{evento.motivo}</span>
                              {evento.materia && <span>{evento.materia}</span>}
                              <span>
                                {evento.equipo ||
                                  `Laboratorio completo · ${evento.cantidadEquipos} equipos`}
                              </span>
                              <small>
                                {evento.estado === "P"
                                  ? "Pendiente"
                                  : "Aprobada"}
                              </small>
                            </div>
                          ))
                        ) : (
                          <>
                            <strong>
                              {nombresEstado[franja.estado] ?? franja.estado}
                            </strong>
                            {franja.motivo && <span>{franja.motivo}</span>}
                            {franja.estado === "libre" && !modoPersonal && (
                              <span>{franja.cuposLibres} cupos libres</span>
                            )}
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="celda-calendario sin-datos">
                        Sin datos
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {!horarios.length && <p>No hay horarios registrados para mostrar.</p>}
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
