import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor, detenerServidor, peticion, login, diaHabil } from './helpers.js';

const LUNES = diaHabil(6, 0);
const MARTES = diaHabil(6, 1);

let admin;
let docente;
let estudiante;

const puesto = (dia, horarioCodigo, laboratorioCodigo, equipoCodigo) => ({
    dia, motivo: 'Prueba', horarioCodigo, materiaCodigo: 1, laboratorioCodigo, equipoCodigo,
});

before(async () => {
    await iniciarServidor();
    admin = await login('cmendoza');
    docente = await login('rsalazar');
    estudiante = await login('dcordero');
});

after(detenerServidor);

test('el login con contraseña incorrecta responde 401', async () => {
    const { status } = await peticion('POST', '/auth/login', { body: { username: 'cmendoza', contrasenia: 'incorrecta' } });
    assert.equal(status, 401);
});

test('el login con datos que no son texto responde 400', async () => {
    const { status } = await peticion('POST', '/auth/login', { body: { username: 123, contrasenia: 'x' } });
    assert.equal(status, 400);
});

test('la lista de usuarios no expone contraseñas', async () => {
    const { datos } = await peticion('GET', '/usuarios', { token: admin });
    assert.ok(datos.every((usuario) => usuario.contrasenia === undefined));
    assert.ok(!JSON.stringify(datos).includes('$2b$'));
});

test('no se crea un usuario con cédula o contraseña inválidas (400)', async () => {
    const { status } = await peticion('POST', '/usuarios', {
        token: admin,
        body: { cedula: '123', nombre: 'Prueba', username: 'prueba', contrasenia: '1', rol: 'E' },
    });
    assert.equal(status, 400);
});

test('el administrador crea un usuario y la contraseña queda con hash', async () => {
    const creado = await peticion('POST', '/usuarios', {
        token: admin,
        body: { cedula: '0109999999', nombre: 'Usuario Prueba', username: 'uprueba', contrasenia: 'Segura123', rol: 'E' },
    });
    assert.equal(creado.status, 201);

    const sesion = await peticion('POST', '/auth/login', { body: { username: 'uprueba', contrasenia: 'Segura123' } });
    assert.equal(sesion.status, 200);
});

test('no se repite el nombre de usuario (409)', async () => {
    const { status } = await peticion('POST', '/usuarios', {
        token: admin,
        body: { cedula: '0108888888', nombre: 'Otro', username: 'uprueba', contrasenia: 'Segura123', rol: 'E' },
    });
    assert.equal(status, 409);
});

test('el administrador no puede quitarse su rol ni eliminarse (400)', async () => {
    const cambio = await peticion('PUT', '/usuarios/1', { token: admin, body: { rol: 'E' } });
    assert.equal(cambio.status, 400);

    const borrado = await peticion('DELETE', '/usuarios/1', { token: admin });
    assert.equal(borrado.status, 400);
});

test('el administrador edita un laboratorio', async () => {
    const { status, datos } = await peticion('PUT', '/laboratorios/2', { token: admin, body: { nombre: 'Laboratorio Dev' } });
    assert.equal(status, 200);
    assert.equal(datos.nombre, 'Laboratorio Dev');
});

test('no se elimina un laboratorio con equipos (409)', async () => {
    const { status } = await peticion('DELETE', '/laboratorios/5', { token: admin });
    assert.equal(status, 409);
});

test('el administrador crea, edita y elimina una franja horaria', async () => {
    const creada = await peticion('POST', '/horarios', { token: admin, body: { horaInicio: 20, horaFinal: 22 } });
    assert.equal(creada.status, 201);

    const editada = await peticion('PUT', `/horarios/${creada.datos.codigo}`, { token: admin, body: { horaFinal: 21 } });
    assert.equal(editada.datos.horaFinal, 21);

    const eliminada = await peticion('DELETE', `/horarios/${creada.datos.codigo}`, { token: admin });
    assert.equal(eliminada.status, 204);
});

test('no se crea una franja que se cruza con otra (409)', async () => {
    const { status } = await peticion('POST', '/horarios', { token: admin, body: { horaInicio: 8, horaFinal: 10 } });
    assert.equal(status, 409);
});

test('el administrador define las franjas de atención de un laboratorio', async () => {
    const { status, datos } = await peticion('PUT', '/laboratorios/4/horarios', { token: admin, body: { horarios: [1, 2, 3] } });
    assert.equal(status, 200);
    assert.deepEqual(datos.map((horario) => horario.codigo), [1, 2, 3]);

    const reserva = await peticion('POST', '/reservas', { token: estudiante, body: puesto(LUNES, 4, 4, 80) });
    assert.equal(reserva.status, 400);
});

test('un bloqueo cancela las reservas activas de esa franja', async () => {
    const reserva = await peticion('POST', '/reservas', { token: estudiante, body: puesto(LUNES, 2, 3, 61) });
    assert.equal(reserva.status, 201);

    await peticion('POST', '/bloqueos', {
        token: admin,
        body: { fecha: LUNES, tipo: 'M', motivo: 'Mantenimiento', horarioCodigo: 2, laboratorioCodigo: 3 },
    });

    const { datos } = await peticion('GET', `/reservas/${reserva.datos.codigo}`, { token: estudiante });
    assert.equal(datos.estado, 'C');
});

test('marcar un equipo como dañado cancela sus reservas futuras', async () => {
    const reserva = await peticion('POST', '/reservas', { token: estudiante, body: puesto(MARTES, 1, 3, 62) });
    await peticion('PUT', '/equipos/62', { token: admin, body: { estado: 'D' } });

    const { datos } = await peticion('GET', `/reservas/${reserva.datos.codigo}`, { token: estudiante });
    assert.equal(datos.estado, 'C');
});

test('la incidencia arreglada deja el equipo operativo y notifica al usuario', async () => {
    const creada = await peticion('POST', '/incidencias', {
        token: estudiante,
        body: { descripcion: 'La pantalla no enciende', prioridad: 'A', equipoCodigo: 62 },
    });
    assert.equal(creada.status, 201);

    const gestionada = await peticion('PATCH', `/incidencias/${creada.datos.codigo}`, { token: admin, body: { estado: 'A' } });
    assert.equal(gestionada.datos.estado, 'A');
    assert.equal(gestionada.datos.estadoEquipo, 'O');

    const { datos } = await peticion('GET', '/notificaciones', { token: estudiante });
    assert.ok(datos.some((notificacion) => notificacion.mensaje.includes('arreglada')));
});

test('cada usuario solo ve sus notificaciones y puede marcarlas como leídas', async () => {
    const ajena = await peticion('GET', '/notificaciones/1', { token: estudiante });
    assert.equal(ajena.status, 403);

    await peticion('PATCH', '/notificaciones/usuario/7/leidas', { token: estudiante });
    const { datos } = await peticion('GET', '/notificaciones/no-leidas', { token: estudiante });
    assert.equal(datos.total, 0);
});

test('poner un laboratorio en mantenimiento cancela sus reservas futuras', async () => {
    const reserva = await peticion('POST', '/reservas', { token: docente, body: {
        cantidadEquipos: 10, dia: MARTES, motivo: 'Práctica', horarioCodigo: 3, materiaCodigo: 1, laboratorioCodigo: 5,
    } });
    await peticion('PUT', '/laboratorios/5', { token: admin, body: { estado: 'M' } });

    const { datos } = await peticion('GET', `/reservas/${reserva.datos.codigo}`, { token: docente });
    assert.equal(datos.estado, 'C');
});

test('el reporte de ocupación pondera los puestos reservados', async () => {
    const { status, datos } = await peticion('GET', `/reportes/ocupacion?desde=${LUNES}&hasta=${MARTES}`, { token: admin });
    assert.equal(status, 200);
    assert.equal(datos.length, 5);
    assert.ok(datos.every((laboratorio) => laboratorio.porcentaje >= 0 && laboratorio.porcentaje <= 100));
});

test('el reporte de equipos con más incidencias ordena de mayor a menor', async () => {
    const { datos } = await peticion('GET', '/reportes/equipos-incidencias', { token: admin });
    const cantidades = datos.map((equipo) => equipo.incidencias);
    assert.deepEqual(cantidades, [...cantidades].sort((a, b) => b - a));
});
