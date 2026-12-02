import { HttpError } from './errores.js';

// Lee el :id de la URL y verifica que sea un entero positivo
function obtenerId(req, nombreParametro = 'id') {
    const id = Number(req.params[nombreParametro]);
    if (!Number.isInteger(id) || id <= 0) {
        throw new HttpError(400, `El parámetro ${nombreParametro} debe ser un número entero positivo`);
    }
    return id;
}

// Verifica que vengan todos los campos obligatorios en el body
function validarRequeridos(datos, campos) {
    const faltantes = campos.filter(
        (campo) => datos[campo] === undefined || datos[campo] === null || datos[campo] === ''
    );
    if (faltantes.length > 0) {
        throw new HttpError(400, `Faltan campos obligatorios: ${faltantes.join(', ')}`);
    }
}

// Si el campo viene, debe ser uno de los valores permitidos
function validarOpcion(valor, opciones, campo) {
    if (valor !== undefined && !opciones.includes(valor)) {
        throw new HttpError(400, `El campo ${campo} debe ser uno de: ${opciones.join(', ')}`);
    }
}

// Si el campo viene, debe ser un entero mayor o igual al mínimo
function validarEntero(valor, campo, minimo = 0) {
    if (valor !== undefined && (!Number.isInteger(Number(valor)) || Number(valor) < minimo)) {
        throw new HttpError(400, `El campo ${campo} debe ser un entero mayor o igual a ${minimo}`);
    }
}

function validarTexto(valor, campo, minimo = 1, maximo = 255) {
    if (valor === undefined) return;
    if (typeof valor !== 'string' || valor.trim().length < minimo || valor.trim().length > maximo) {
        throw new HttpError(400, `El campo ${campo} debe tener entre ${minimo} y ${maximo} caracteres`);
    }
}

// Si el campo viene, debe tener formato YYYY-MM-DD y ser una fecha real
function validarFecha(valor, campo) {
    if (valor === undefined) return;
    const formatoValido = /^\d{4}-\d{2}-\d{2}$/.test(valor);
    const fecha = new Date(`${valor}T00:00:00`);
    if (!formatoValido || Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== valor) {
        throw new HttpError(400, `El campo ${campo} debe ser una fecha válida con formato YYYY-MM-DD`);
    }
}

export { obtenerId, validarRequeridos, validarOpcion, validarEntero, validarTexto, validarFecha };
