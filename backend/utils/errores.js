// Error con código HTTP para que el controller sepa qué status devolver
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Respuesta única para todos los errores de los controllers
function manejarError(res, error) {
    if (error instanceof HttpError) {
        return res.status(error.status).json({ error: error.message });
    }

    // SQLite lanza este mensaje cuando se rompe una llave foránea:
    // al borrar un registro que otros usan o al referenciar un código que no existe
    if (error.message?.includes('FOREIGN KEY constraint failed')) {
        return res.status(409).json({
            error: 'Operación no permitida: el registro está relacionado con otros datos o hace referencia a un código que no existe',
        });
    }

    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
}

export { HttpError, manejarError };
