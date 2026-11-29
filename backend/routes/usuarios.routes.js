import { Router } from 'express';
import * as controller from '../controllers/usuarios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Solo el administrador gestiona usuarios
router.use(verificarToken, permitirRoles('A'));

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', controller.crear);
router.put('/:id', controller.actualizar);
router.delete('/:id', controller.eliminar);

export default router;
