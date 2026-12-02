import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor, detenerServidor, peticion, login, diaHabil } from './helpers.js';

let admin;
let docente;
let estudiante;

before(async () => {
    await iniciarServidor();
    admin = await login('cmendoza');
    docente = await login('rsalazar');
    estudiante = await login('dcordero');
});

after(detenerServidor);

test('sin token responde 401', async () => {
    const { status } = await peticion('GET', '/laboratorios');
    assert.equal(status, 401);
});

test('con un token inválido responde 401', async () => {
    const { status } = await peticion('GET', '/laboratorios', { token: 'token-falso' });
    assert.equal(status, 401);
});

test('un estudiante no puede crear laboratorios', async () => {
    const { status } = await peticion('POST', '/laboratorios', {
        token: estudiante,
        body: { nombre: 'X', ubicacion: 'X', capacidad: 10, software: 'X' },
    });
    assert.equal(status, 403);
});

test('un docente no puede aprobar reservas', async () => {
    const { status } = await peticion('PATCH', '/reservas/6/aprobar', { token: docente });
    assert.equal(status, 403);
});

test('un docente no puede crear bloqueos de mantenimiento', async () => {
    const { status } = await peticion('POST', '/bloqueos', {
        token: docente,
        body: { fecha: diaHabil(4), tipo: 'M', motivo: 'Mantenimiento' },
    });
    assert.equal(status, 403);
});

test('un estudiante no puede ver la lista de usuarios', async () => {
    const { status } = await peticion('GET', '/usuarios', { token: estudiante });
    assert.equal(status, 403);
});

test('un estudiante no puede ver reportes', async () => {
    const { status } = await peticion('GET', '/reportes/equipos-incidencias', { token: estudiante });
    assert.equal(status, 403);
});

test('un estudiante no puede gestionar incidencias', async () => {
    const { status } = await peticion('PATCH', '/incidencias/1', { token: estudiante, body: { estado: 'R' } });
    assert.equal(status, 403);
});

test('el administrador sí puede ver la lista de usuarios', async () => {
    const { status } = await peticion('GET', '/usuarios', { token: admin });
    assert.equal(status, 200);
});

test('un estudiante solo ve sus propias reservas', async () => {
    const { status, datos } = await peticion('GET', '/reservas', { token: estudiante });
    assert.equal(status, 200);
    assert.ok(datos.every((reserva) => reserva.usuarioCodigo === 7));
});

test('un estudiante no puede ver el resumen de reservas', async () => {
    const { status } = await peticion('GET', '/reservas/resumen', { token: estudiante });
    assert.equal(status, 403);
});

test('un docente no puede crear franjas horarias', async () => {
    const { status } = await peticion('POST', '/horarios', { token: docente, body: { horaInicio: 20, horaFinal: 22 } });
    assert.equal(status, 403);
});

test('un estudiante no puede ver reservas de otros usuarios', async () => {
    const { status } = await peticion('GET', '/reservas/1', { token: estudiante });
    assert.equal(status, 403);
});
