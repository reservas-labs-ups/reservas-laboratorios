
const API = process.env.API_URL ?? 'http://127.0.0.1:3000/api';
const CONTRASENIA = 'Admin123';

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

export { peticion, login };