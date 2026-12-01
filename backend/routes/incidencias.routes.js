import { Router } from 'express';
import * as controller from '../controllers/incidencias.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', controller.crear);
router.put('/:id', permitirRoles('A'), controller.actualizar);
router.patch('/:id', permitirRoles('A'), controller.gestionar);
router.delete('/:id', permitirRoles('A'), controller.eliminar);

export default router;
