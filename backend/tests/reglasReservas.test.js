import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor, detenerServidor, peticion, login, diaHabil } from './helpers.js';

const LUNES = diaHabil(4, 0);
const MARTES = diaHabil(4, 1);
const MIERCOLES = diaHabil(4, 2);
const JUEVES = diaHabil(4, 3);
const SABADO = diaHabil(4, 5);

let admin;
let docente;
let docente2;
let estudiante;
let estudiante2;
let estudiante3;
let solicitudId;
let reservaEstudianteId;

const solicitud = (dia, horarioCodigo, laboratorioCodigo) => ({
    cantidadEquipos: 10, dia, motivo: 'Prueba', horarioCodigo, materiaCodigo: 1, laboratorioCodigo,
});
const puesto = (dia, horarioCodigo, laboratorioCodigo, equipoCodigo) => ({
    dia, motivo: 'Prueba', horarioCodigo, materiaCodigo: 1, laboratorioCodigo, equipoCodigo,
});

before(async () => {
    await iniciarServidor();
    admin = await login('cmendoza');
    docente = await login('rsalazar');
    docente2 = await login('landrade');
    estudiante = await login('dcordero');
    estudiante2 = await login('spesantez');
    estudiante3 = await login('mvillavicencio');
});

after(detenerServidor);

test('no se puede reservar en una fecha pasada (400)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud('2026-01-05', 1, 3) });
    assert.equal(status, 400);
});

test('no se puede reservar en fin de semana (400)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: estudiante, body: puesto(SABADO, 1, 3, 57) });
    assert.equal(status, 400);
});

test('no se puede reservar en una franja que no existe (404)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud(MIERCOLES, 99, 3) });
    assert.equal(status, 404);
});

test('no se puede reservar en una franja que el laboratorio no atiende (400)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud(MIERCOLES, 6, 5) });
    assert.equal(status, 400);
});

test('no se puede reservar un laboratorio en mantenimiento (409)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud(LUNES, 1, 1) });
    assert.equal(status, 409);
});

test('no se puede reservar en una franja bloqueada (409)', async () => {
    const bloqueo = await peticion('POST', '/bloqueos', {
        token: admin,
        body: { fecha: LUNES, tipo: 'M', motivo: 'Prueba', horarioCodigo: 2, laboratorioCodigo: 3 },
    });
    assert.equal(bloqueo.status, 201);

    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud(LUNES, 2, 3) });
    assert.equal(status, 409);
});

test('la solicitud del docente queda Pendiente', async () => {
    const { status, datos } = await peticion('POST', '/reservas', { token: docente, body: solicitud(LUNES, 1, 3) });
    assert.equal(status, 201);
    assert.equal(datos.estado, 'P');
    solicitudId = datos.codigo;
});

test('otro docente no puede pedir el mismo laboratorio en la misma franja (409)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente2, body: solicitud(LUNES, 1, 3) });
    assert.equal(status, 409);
});

test('una persona no puede tener dos reservas al mismo tiempo (409)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud(LUNES, 1, 4) });
    assert.equal(status, 409);
});

test('rechazar sin mensaje no se permite (400)', async () => {
    const { status } = await peticion('PATCH', `/reservas/${solicitudId}/rechazar`, { token: admin, body: {} });
    assert.equal(status, 400);
});

test('el administrador aprueba la solicitud con un mensaje', async () => {
    const { status, datos } = await peticion('PATCH', `/reservas/${solicitudId}/aprobar`, {
        token: admin,
        body: { mensaje: 'Laboratorio listo' },
    });
    assert.equal(status, 200);
    assert.equal(datos.estado, 'A');
    assert.equal(datos.mensaje, 'Laboratorio listo');
});

test('el administrador rechaza una solicitud con mensaje', async () => {
    const nueva = await peticion('POST', '/reservas', { token: docente2, body: solicitud(JUEVES, 1, 4) });
    const { status, datos } = await peticion('PATCH', `/reservas/${nueva.datos.codigo}/rechazar`, {
        token: admin,
        body: { mensaje: 'Laboratorio ocupado' },
    });
    assert.equal(status, 200);
    assert.equal(datos.estado, 'R');
    assert.equal(datos.mensaje, 'Laboratorio ocupado');
});

test('un estudiante no puede reservar si el laboratorio está aprobado completo (409)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: estudiante, body: puesto(LUNES, 1, 3, 57) });
    assert.equal(status, 409);
});

test('no se puede reservar un equipo de otro laboratorio (400)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: estudiante, body: puesto(MARTES, 1, 3, 1) });
    assert.equal(status, 400);
});

test('no se puede reservar un equipo dañado (409)', async () => {
    await peticion('PUT', '/equipos/58', { token: admin, body: { estado: 'D' } });
    const { status } = await peticion('POST', '/reservas', { token: estudiante, body: puesto(MARTES, 1, 3, 58) });
    assert.equal(status, 409);
});

test('la reserva del estudiante se aprueba sola', async () => {
    const { status, datos } = await peticion('POST', '/reservas', { token: estudiante, body: puesto(MARTES, 1, 3, 59) });
    assert.equal(status, 201);
    assert.equal(datos.estado, 'A');
    reservaEstudianteId = datos.codigo;
});

test('un equipo ya reservado no se puede volver a reservar (409)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: estudiante2, body: puesto(MARTES, 1, 3, 59) });
    assert.equal(status, 409);
});

test('un docente no puede pedir el laboratorio completo si ya hay puestos reservados (409)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente2, body: solicitud(MARTES, 1, 3) });
    assert.equal(status, 409);
});

test('los equipos disponibles excluyen los reservados y los dañados', async () => {
    const { status, datos } = await peticion('GET', `/equipos/disponibles?laboratorio=3&dia=${MARTES}&horario=1`, {
        token: estudiante2,
    });
    assert.equal(status, 200);
    const codigos = datos.map((equipo) => equipo.codigo);
    assert.ok(!codigos.includes(58));
    assert.ok(!codigos.includes(59));
    assert.ok(codigos.includes(57));
});

test('sin cupo, la siguiente reserva falla (409)', async () => {
    await peticion('PUT', '/laboratorios/4', { token: admin, body: { capacidad: 1 } });

    const primera = await peticion('POST', '/reservas', { token: estudiante, body: puesto(MIERCOLES, 1, 4, 77) });
    assert.equal(primera.status, 201);

    const segunda = await peticion('POST', '/reservas', { token: estudiante2, body: puesto(MIERCOLES, 1, 4, 78) });
    assert.equal(segunda.status, 409);

    await peticion('PUT', '/laboratorios/4', { token: admin, body: { capacidad: 25 } });
});

test('otro usuario no puede cancelar una reserva ajena (403)', async () => {
    const { status } = await peticion('PATCH', `/reservas/${reservaEstudianteId}/cancelar`, { token: estudiante2 });
    assert.equal(status, 403);
});

test('se puede cancelar una reserva que todavía no empieza', async () => {
    const { status, datos } = await peticion('PATCH', `/reservas/${reservaEstudianteId}/cancelar`, { token: estudiante });
    assert.equal(status, 200);
    assert.equal(datos.estado, 'C');
});

test('la reserva aprobada que ya terminó pasa a Finalizada automáticamente', async () => {
    const { status, datos } = await peticion('GET', '/reservas/1', { token: estudiante3 });
    assert.equal(status, 200);
    assert.equal(datos.estado, 'F');
});

test('no se puede cancelar una reserva que ya pasó (400)', async () => {
    const { status } = await peticion('PATCH', '/reservas/1/cancelar', { token: estudiante3 });
    assert.equal(status, 400);
});
