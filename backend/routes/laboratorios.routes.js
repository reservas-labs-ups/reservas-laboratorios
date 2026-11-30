import { Router } from 'express';
import * as controller from '../controllers/laboratorios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', permitirRoles('A'), controller.crear);
router.put('/:id', permitirRoles('A'), controller.actualizar);
router.delete('/:id', permitirRoles('A'), controller.eliminar);
router.get('/:id/disponibilidad', controller.disponibilidad);

export default router;