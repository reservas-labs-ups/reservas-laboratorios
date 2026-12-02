import * as laboratoriosService from '../services/laboratorios.service.js';
import * as horariosService from '../services/horarios.service.js';
import * as disponibilidadService from '../services/disponibilidad.service.js';
import { HttpError, manejarError } from '../utils/errores.js';
import {
    obtenerId,
    validarRequeridos,
    validarOpcion,
    validarEntero,
    validarTexto,
    validarFecha,
} from '../utils/validaciones.js';
import { ESTADOS_LABORATORIO } from '../utils/constantes.js';
import { borrarFoto, rutaPublicaFoto } from '../middlewares/subirFoto.middleware.js';

function validarDatos(datos) {
    validarTexto(datos.nombre, 'nombre', 1, 100);
    validarTexto(datos.ubicacion, 'ubicacion', 1, 100);
    validarTexto(datos.software, 'software', 1, 255);
    validarEntero(datos.capacidad, 'capacidad', 1);
    validarOpcion(datos.estado, ESTADOS_LABORATORIO, 'estado');
}

function listar(req, res) {
    try {
        validarOpcion(req.query.estado, ESTADOS_LABORATORIO, 'estado');
        res.json(laboratoriosService.obtenerTodos(req.query));
    } catch (error) {
        manejarError(res, error);
    }
}

function obtener(req, res) {
    try {
        res.json(laboratoriosService.obtenerPorId(obtenerId(req)));
    } catch (error) {
        manejarError(res, error);
    }
}

function crear(req, res) {
    try {
        const datos = req.body ?? {};
        validarRequeridos(datos, ['nombre', 'ubicacion', 'capacidad', 'software']);
        validarDatos(datos);
        res.status(201).json(laboratoriosService.crear(datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function actualizar(req, res) {
    try {
        const datos = req.body ?? {};
        validarDatos(datos);
        res.json(laboratoriosService.actualizar(obtenerId(req), datos));
    } catch (error) {
        manejarError(res, error);
    }
}

function eliminar(req, res) {
    try {
        const id = obtenerId(req);
        const { foto } = laboratoriosService.obtenerPorId(id);
        laboratoriosService.eliminar(id);
        borrarFoto(foto);
        res.status(204).send();
    } catch (error) {
        manejarError(res, error);
    }
}

function disponibilidad(req, res) {
    try {
        validarRequeridos(req.query, ['semana']);
        validarFecha(req.query.semana, 'semana');
        res.json(disponibilidadService.disponibilidadSemanal(obtenerId(req), req.query.semana, req.usuario));
    } catch (error) {
        manejarError(res, error);
    }
}

function actualizarFoto(req, res) {
    const nuevaFoto = rutaPublicaFoto(req.file.filename);
    try {
        const id = obtenerId(req);
        const { foto: fotoAnterior } = laboratoriosService.obtenerPorId(id);
        const laboratorio = laboratoriosService.actualizar(id, { foto: nuevaFoto });
        borrarFoto(fotoAnterior);
        res.json(laboratorio);
    } catch (error) {
        borrarFoto(nuevaFoto);
        manejarError(res, error);
    }
}

function asignarHorarios(req, res) {
    try {
        const { horarios } = req.body ?? {};
        if (!Array.isArray(horarios)) {
            throw new HttpError(400, 'El campo horarios debe ser una lista de códigos');
        }
        horarios.forEach((codigo) => validarEntero(codigo, 'horarios', 1));

        const id = obtenerId(req);
        laboratoriosService.obtenerPorId(id);
        res.json(horariosService.asignarALaboratorio(id, horarios));
    } catch (error) {
        manejarError(res, error);
    }
}

export { listar, obtener, crear, actualizar, eliminar, disponibilidad, actualizarFoto, asignarHorarios };
