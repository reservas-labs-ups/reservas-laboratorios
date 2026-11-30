import db from "../../database/connection.js";
import { HttpError } from "../utils/errores.js";

const SELECT_RESERVA = `
    SELECT
        r.res_codigo AS codigo,
        r.res_estado AS estado,
        r.res_cantidad_equipos AS cantidadEquipos,
        r.res_dia AS dia,
        r.res_motivo AS motivo,
        r.hor_codigo AS horarioCodigo,
        h.hor_hora_inicio AS horaInicio,
        h.hor_hora_final AS horaFinal,
        r.usu_codigo AS usuarioCodigo,
        u.usu_nombre AS usuario,
        u.usu_rol AS rolUsuario,
        r.mat_codigo AS materiaCodigo,
        m.mat_nombre AS materia,
        r.lab_codigo AS laboratorioCodigo,
        l.lab_ubicacion AS laboratorio
    FROM LAB_RESERVAS r
    JOIN LAB_HORARIOS h ON h.hor_codigo = r.hor_codigo
    JOIN LAB_USUARIOS u ON u.usu_codigo = r.usu_codigo
    JOIN LAB_MATERIAS m ON m.mat_codigo = r.mat_codigo
    JOIN LAB_LABORATORIOS l ON l.lab_codigo = r.lab_codigo
`;

function obtenerTodas({ usuario, laboratorio, estado, dia } = {}) {
  const condiciones = [];
  const valores = [];

  if (usuario) {
    condiciones.push("r.usu_codigo = ?");
    valores.push(Number(usuario));
  }
  if (laboratorio) {
    condiciones.push("r.lab_codigo = ?");
    valores.push(Number(laboratorio));
  }
  if (estado) {
    condiciones.push("r.res_estado = ?");
    valores.push(estado);
  }
  if (dia) {
    condiciones.push("r.res_dia = ?");
    valores.push(dia);
  }

  const where = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "";
  return db
    .prepare(
      `${SELECT_RESERVA} ${where} ORDER BY r.res_dia DESC, h.hor_hora_inicio`,
    )
    .all(...valores);
}

function obtenerPorId(id) {
  const reserva = db
    .prepare(`${SELECT_RESERVA} WHERE r.res_codigo = ?`)
    .get(id);
  if (!reserva) {
    throw new HttpError(404, "Reserva no encontrada");
  }
  return reserva;
}

function crear({
  cantidadEquipos,
  dia,
  motivo,
  horarioCodigo,
  usuarioCodigo,
  materiaCodigo,
  laboratorioCodigo,
}) {
  const resultado = db
    .prepare(
      `
            INSERT INTO LAB_RESERVAS
                (res_estado, res_cantidad_equipos, res_dia, res_motivo, hor_codigo, usu_codigo, mat_codigo, lab_codigo)
            VALUES ('P', ?, ?, ?, ?, ?, ?, ?)
        `,
    )
    .run(
      Number(cantidadEquipos),
      dia,
      motivo,
      Number(horarioCodigo),
      Number(usuarioCodigo),
      Number(materiaCodigo),
      Number(laboratorioCodigo),
    );

  return obtenerPorId(resultado.lastInsertRowid);
}

function actualizar(
  id,
  {
    cantidadEquipos,
    dia,
    motivo,
    horarioCodigo,
    materiaCodigo,
    laboratorioCodigo,
  },
) {
  obtenerPorId(id);

  const aNumero = (valor) => (valor !== undefined ? Number(valor) : null);

  db.prepare(
    `
        UPDATE LAB_RESERVAS SET
            res_cantidad_equipos = COALESCE(?, res_cantidad_equipos),
            res_dia = COALESCE(?, res_dia),
            res_motivo = COALESCE(?, res_motivo),
            hor_codigo = COALESCE(?, hor_codigo),
            mat_codigo = COALESCE(?, mat_codigo),
            lab_codigo = COALESCE(?, lab_codigo)
        WHERE res_codigo = ?
    `,
  ).run(
    aNumero(cantidadEquipos),
    dia ?? null,
    motivo ?? null,
    aNumero(horarioCodigo),
    aNumero(materiaCodigo),
    aNumero(laboratorioCodigo),
    id,
  );

  return obtenerPorId(id);
}

function cambiarEstado(id, estado) {
  obtenerPorId(id);
  db.prepare("UPDATE LAB_RESERVAS SET res_estado = ? WHERE res_codigo = ?").run(
    estado,
    id,
  );
  return obtenerPorId(id);
}

function eliminar(id) {
  obtenerPorId(id);
  db.prepare("DELETE FROM LAB_RESERVAS WHERE res_codigo = ?").run(id);
}

function obtenerResumen() {
  const resultados = db
    .prepare(
      `
        SELECT res_estado AS estado, COUNT(*) AS cantidad
        FROM LAB_RESERVAS
        GROUP BY res_estado
    `,
    )
    .all();

  const resumen = {
    pendientes: 0,
    aprobadas: 0,
    rechazadas: 0,
  };

  for (const reserva of resultados) {
    if (reserva.estado === "P") {
      resumen.pendientes = reserva.cantidad;
    }
    if (reserva.estado === "A") {
      resumen.aprobadas = reserva.cantidad;
    }
    if (reserva.estado === "R") {
      resumen.rechazadas = reserva.cantidad;
    }
  }

  return resumen;
}

export {
  obtenerTodas,
  obtenerPorId,
  crear,
  actualizar,
  cambiarEstado,
  eliminar,
  obtenerResumen,
};
