import * as authService from '../services/auth.service.js';
import * as usuariosService from '../services/usuarios.service.js';
import { HttpError, manejarError } from '../utils/errores.js';

function verificarToken(req, res, next) {
    try {
        const [tipo, token] = (req.headers.authorization ?? '').split(' ');

        if (tipo !== 'Bearer' || !token) {
            throw new HttpError(401, 'Debe iniciar sesión para acceder a este recurso');
        }

        const datosToken = authService.verificarToken(token);

        // Se consulta la BD para usar el rol actual: si el admin cambió el rol
        // o eliminó al usuario, el token viejo deja de servir
        req.usuario = usuariosService.obtenerPorId(datosToken.codigo);
        next();
    } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
            return manejarError(res, new HttpError(401, 'El usuario de la sesión ya no existe'));
        }
        manejarError(res, error);
    }
}

// Se usa después de verificarToken: permitirRoles('A') o permitirRoles('D', 'E')
function permitirRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.usuario?.rol)) {
            return manejarError(res, new HttpError(403, 'No tiene permisos para realizar esta acción'));
        }
        next();
    };
}

export { verificarToken, permitirRoles };
