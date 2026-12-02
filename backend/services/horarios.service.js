import db, { transaccion } from '../../database/connection.js';
import { HttpError } from '../utils/errores.js';
import { obtenerReservasFuturas } from './cancelaciones.service.js';

const SELECT_HORARIO = `
    SELECT
        h.hor_codigo AS codigo,
        h.hor_hora_inicio AS horaInicio,
        h.hor_hora_final AS horaFinal
    FROM LAB_HORARIOS h
`;

function obtenerTodos({ laboratorio } = {}) {
    if (laboratorio) {
        return db
            .prepare(`
                ${SELECT_HORARIO}
                JOIN LAB_ATENCION a ON a.hor_codigo = h.hor_codigo
                WHERE a.lab_codigo = ?
                ORDER BY h.hor_hora_inicio
            `)
            .all(Number(laboratorio));
    }
    return db.prepare(`${SELECT_HORARIO} ORDER BY h.hor_hora_inicio`).all();
}

function obtenerPorId(id) {
    const horario = db.prepare(`${SELECT_HORARIO} WHERE h.hor_codigo = ?`).get(id);
    if (!horario) throw new HttpError(404, 'Horario no encontrado');
    return horario;
}

function atiendeLaboratorio(laboratorioCodigo, horarioCodigo) {
    return Boolean(
        db.prepare('SELECT 1 FROM LAB_ATENCION WHERE lab_codigo = ? AND hor_codigo = ?').get(laboratorioCodigo, horarioCodigo)
    );
}

function validarFranja(horaInicio, horaFinal, idExcluido = 0) {
    if (horaInicio >= horaFinal) {
        throw new HttpError(400, 'La hora de inicio debe ser menor que la hora final');
    }

    const cruce = db
        .prepare(`
            SELECT 1 FROM LAB_HORARIOS
            WHERE hor_codigo <> ? AND hor_hora_inicio < ? AND ? < hor_hora_final
        `)
        .get(idExcluido, horaFinal, horaInicio);

    if (cruce) throw new HttpError(409, 'La franja se cruza con otra franja existente');
}

function crear({ horaInicio, horaFinal }) {
    validarFranja(Number(horaInicio), Number(horaFinal));

    return transaccion(() => {
        const { lastInsertRowid } = db
            .prepare('INSERT INTO LAB_HORARIOS (hor_hora_inicio, hor_hora_final) VALUES (?, ?)')
            .run(Number(horaInicio), Number(horaFinal));

        db.prepare('INSERT INTO LAB_ATENCION (lab_codigo, hor_codigo) SELECT lab_codigo, ? FROM LAB_LABORATORIOS').run(lastInsertRowid);

        return obtenerPorId(lastInsertRowid);
    });
}

function actualizar(id, { horaInicio, horaFinal }) {
    const actual = obtenerPorId(id);
    const inicio = Number(horaInicio ?? actual.horaInicio);
    const final = Number(horaFinal ?? actual.horaFinal);

    validarFranja(inicio, final, id);

    if (obtenerReservasFuturas({ horarioCodigo: id }).length) {
        throw new HttpError(409, 'No se puede modificar una franja que tiene reservas activas');
    }

    db.prepare('UPDATE LAB_HORARIOS SET hor_hora_inicio = ?, hor_hora_final = ? WHERE hor_codigo = ?').run(inicio, final, id);
    return obtenerPorId(id);
}

function eliminar(id) {
    obtenerPorId(id);
    db.prepare('DELETE FROM LAB_HORARIOS WHERE hor_codigo = ?').run(id);
}

function asignarALaboratorio(laboratorioCodigo, horarios) {
    const codigos = [...new Set(horarios.map(Number))];
    codigos.forEach(obtenerPorId);

    const quitados = obtenerTodos({ laboratorio: laboratorioCodigo }).filter((horario) => !codigos.includes(horario.codigo));
    const conReservas = quitados.some(
        (horario) => obtenerReservasFuturas({ laboratorioCodigo, horarioCodigo: horario.codigo }).length
    );
    if (conReservas) {
        throw new HttpError(409, 'No se puede quitar una franja que tiene reservas activas en este laboratorio');
    }

    return transaccion(() => {
        db.prepare('DELETE FROM LAB_ATENCION WHERE lab_codigo = ?').run(laboratorioCodigo);
        const insertar = db.prepare('INSERT INTO LAB_ATENCION (lab_codigo, hor_codigo) VALUES (?, ?)');
        for (const codigo of codigos) insertar.run(laboratorioCodigo, codigo);
        return obtenerTodos({ laboratorio: laboratorioCodigo });
    });
}

export { obtenerTodos, obtenerPorId, atiendeLaboratorio, crear, actualizar, eliminar, asignarALaboratorio };
