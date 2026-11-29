import db from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';

const SELECT_HORARIO = `
    SELECT
        hor_codigo AS codigo,
        hor_hora_inicio AS horaInicio,
        hor_hora_final AS horaFinal
    FROM LAB_HORARIOS
`;

function obtenerTodos() {
    return db.prepare(`${SELECT_HORARIO} ORDER BY hor_hora_inicio`).all();
}

function obtenerPorId(id) {
    const horario = db.prepare(`${SELECT_HORARIO} WHERE hor_codigo = ?`).get(id);
    if (!horario) {
        throw new HttpError(404, 'Horario no encontrado');
    }
    return horario;
}

// hora no puede ser mayor o igual a hora fin
function validarRango(horaInicio, horaFinal) {
    if (horaInicio >= horaFinal) {
        throw new HttpError(400, 'La hora de inicio debe ser menor que la hora final');
    }
    if (horaInicio < 0 || horaFinal > 24) {
        throw new HttpError(400, 'Las horas deben estar entre 0 y 24');
    }
}

function crear({ horaInicio, horaFinal }) {
    validarRango(Number(horaInicio), Number(horaFinal));

    const resultado = db
        .prepare('INSERT INTO LAB_HORARIOS (hor_hora_inicio, hor_hora_final) VALUES (?, ?)')
        .run(Number(horaInicio), Number(horaFinal));

    return obtenerPorId(resultado.lastInsertRowid);
}

function actualizar(id, { horaInicio, horaFinal }) {
    const actual = obtenerPorId(id);

// valida lo nuevo con lo actual
    const nuevoInicio = horaInicio !== undefined ? Number(horaInicio) : actual.horaInicio;
    const nuevoFinal = horaFinal !== undefined ? Number(horaFinal) : actual.horaFinal;
    validarRango(nuevoInicio, nuevoFinal);

    db.prepare('UPDATE LAB_HORARIOS SET hor_hora_inicio = ?, hor_hora_final = ? WHERE hor_codigo = ?')
        .run(nuevoInicio, nuevoFinal, id);

    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_HORARIOS WHERE hor_codigo = ?').run(id);
}

export { obtenerTodos, obtenerPorId, crear, actualizar, eliminar };