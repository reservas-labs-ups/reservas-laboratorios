class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const ERRORES_SQLITE = [
    {
        texto: 'FOREIGN KEY constraint failed',
        status: 409,
        mensaje: 'Operación no permitida: el registro está relacionado con otros datos o hace referencia a un código que no existe',
    },
    { texto: 'UNIQUE constraint failed', status: 409, mensaje: 'Ya existe un registro con esos datos' },
    { texto: 'CHECK constraint failed', status: 400, mensaje: 'Alguno de los valores enviados no es válido' },
];

function manejarError(res, error) {
    if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message });
    }

    const errorSqlite = ERRORES_SQLITE.find(({ texto }) => error.message?.includes(texto));
    if (errorSqlite) {
        return res.status(errorSqlite.status).json({ error: errorSqlite.mensaje });
    }

    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
}

export { HttpError, manejarError };
