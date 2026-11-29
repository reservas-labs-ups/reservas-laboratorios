import { Router } from 'express';
import * as controller from '../controllers/notificaciones.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Todos deben haber iniciado sesión; cada uno ve solo sus notificaciones
router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', permitirRoles('A'), controller.crear);
router.put('/:id', permitirRoles('A'), controller.actualizar);
router.patch('/usuario/:usuarioId/leidas', controller.marcarTodasLeidas);
router.patch('/:id/leida', controller.marcarLeida);
router.delete('/:id', controller.eliminar);

export default router;
