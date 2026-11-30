import { Router } from 'express';
import * as controller from '../controllers/incidencias.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', controller.crear);
router.patch('/:id', permitirRoles('A'), controller.gestionar);

export default router;