import { Router } from 'express';
import * as controller from '../controllers/bloqueos.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', permitirRoles('A', 'D'), controller.crear);
router.delete('/:id', permitirRoles('A'), controller.eliminar);

export default router;
