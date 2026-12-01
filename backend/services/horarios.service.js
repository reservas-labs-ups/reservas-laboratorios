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
    if (!horario) throw new HttpError(404, 'Horario no encontrado');
    return horario;
}

export { obtenerTodos, obtenerPorId };
