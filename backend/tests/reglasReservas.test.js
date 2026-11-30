import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { peticion, login } from './helpers.js';

const LUNES = '2027-03-01';
const MARTES = '2027-03-02';
const MIERCOLES = '2027-03-03';

let admin;
let docente;      // rsalazar
let docente2;     // landrade
let estudiante;   // dcordero
let estudiante2;  // spesantez
let estudiante3;  // mvillavicencio
let solicitudId;
let reservaEstudianteId;

const solicitud = (dia, horarioCodigo, laboratorioCodigo) => ({
    cantidadEquipos: 10, dia, motivo: 'Prueba', horarioCodigo, materiaCodigo: 1, laboratorioCodigo,
});
const puesto = (dia, horarioCodigo, laboratorioCodigo, equipoCodigo) => ({
    dia, motivo: 'Prueba', horarioCodigo, materiaCodigo: 1, laboratorioCodigo, equipoCodigo,
});

before(async () => {
    admin = await login('cmendoza');
    docente = await login('rsalazar');
    docente2 = await login('landrade');
    estudiante = await login('dcordero');
    estudiante2 = await login('spesantez');
    estudiante3 = await login('mvillavicencio');
});

test('no se puede reservar en una fecha pasada (400)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud('2026-01-05', 1, 3) });
    assert.equal(status, 400);
});

test('no se puede reservar en una franja que no existe (404)', async () => {
    const { status } = await peticion('POST', '/reservas', { token: docente, body: solicitud(MIERCOLES, 99, 3) });
    assert.equal(status, 404);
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

test('el administrador aprueba la solicitud', async () => {
    const { status, datos } = await peticion('PATCH', `/reservas/${solicitudId}/aprobar`, { token: admin });
    assert.equal(status, 200);
    assert.equal(datos.estado, 'A');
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

test('sin cupo, la siguiente reserva falla (409)', async () => {
    await peticion('PUT', '/laboratorios/4', { token: admin, body: { capacidad: 1 } });

    const primera = await peticion('POST', '/reservas', { token: estudiante, body: puesto(MIERCOLES, 1, 4, 77) });
    assert.equal(primera.status, 201);

    const segunda = await peticion('POST', '/reservas', { token: estudiante2, body: puesto(MIERCOLES, 1, 4, 78) });
    assert.equal(segunda.status, 409);

    await peticion('PUT', '/laboratorios/4', { token: admin, body: { capacidad: 25 } });
});

test('se puede cancelar una reserva que todavía no empieza', async () => {
    const { status, datos } = await peticion('PATCH', `/reservas/${reservaEstudianteId}/estado`, {
        token: estudiante,
        body: { estado: 'C' },
    });
    assert.equal(status, 200);
    assert.equal(datos.estado, 'C');
});

test('no se puede cancelar una reserva que ya pasó (400)', async () => {
    const { status } = await peticion('PATCH', '/reservas/1/estado', { token: estudiante3, body: { estado: 'C' } });
    assert.equal(status, 400);
});