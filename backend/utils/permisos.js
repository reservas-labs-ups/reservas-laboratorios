import { HttpError } from './errores.js';

const esAdmin = (usuario) => usuario.rol === 'A';

// Un usuario solo puede tocar sus propios registros; el admin puede tocar todos
function verificarPropietario(usuario, usuarioCodigoDelRegistro) {
    if (!esAdmin(usuario) && usuario.codigo !== usuarioCodigoDelRegistro) {
        throw new HttpError(403, 'No tiene permisos sobre este registro');
    }
}

export { esAdmin, verificarPropietario };
