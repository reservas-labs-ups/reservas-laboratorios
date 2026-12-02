import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CARPETA_BACKEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTRASENIA = 'Admin123';
const PUERTO = 3500 + (process.pid % 1000);
const API = `http://127.0.0.1:${PUERTO}/api`;
const DB_PATH = path.join(os.tmpdir(), `reservas-test-${process.pid}.db`);

let servidor;

async function esperarServidor() {
    for (let intento = 0; intento < 50; intento++) {
        try {
            await fetch(`${API}/laboratorios`);
            return;
        } catch {
            await new Promise((resolver) => setTimeout(resolver, 100));
        }
    }
    throw new Error('El servidor de pruebas no respondió');
}

async function iniciarServidor() {
    const env = { ...process.env, DB_PATH, PORT: String(PUERTO), JWT_SECRET: 'clave-de-pruebas' };
    execFileSync(process.execPath, ['../database/reset.js'], { cwd: CARPETA_BACKEND, env, stdio: 'ignore' });
    servidor = spawn(process.execPath, ['src/index.js'], { cwd: CARPETA_BACKEND, env, stdio: 'ignore' });
    await esperarServidor();
}

async function detenerServidor() {
    servidor.kill();
    await once(servidor, 'exit');
    for (const sufijo of ['', '-wal', '-shm']) {
        fs.rmSync(`${DB_PATH}${sufijo}`, { force: true });
    }
}

async function peticion(metodo, ruta, { token, body } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const respuesta = await fetch(`${API}${ruta}`, {
        method: metodo,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);
    return { status: respuesta.status, datos };
}

async function login(username) {
    const { status, datos } = await peticion('POST', '/auth/login', {
        body: { username, contrasenia: CONTRASENIA },
    });
    if (status !== 200) {
        throw new Error(`No se pudo iniciar sesión con ${username}`);
    }
    return datos.token;
}

function diaHabil(semanas, diaDeLaSemana = 0) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + ((8 - fecha.getDay()) % 7 || 7) + semanas * 7 + diaDeLaSemana);
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export { iniciarServidor, detenerServidor, peticion, login, diaHabil };
