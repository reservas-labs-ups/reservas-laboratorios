import { Router } from 'express';
import * as controller from '../controllers/notificaciones.controller.js';

const router = Router();

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', controller.crear);
router.put('/:id', controller.actualizar);
router.patch('/usuario/:usuarioId/leidas', controller.marcarTodasLeidas);
router.patch('/:id/leida', controller.marcarLeida);
router.delete('/:id', controller.eliminar);

export default router;
