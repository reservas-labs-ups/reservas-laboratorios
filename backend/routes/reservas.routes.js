import { Router } from 'express';
import * as controller from '../controllers/reservas.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/resumen', permitirRoles('A'), controller.obtenerResumen);
router.get('/:id', controller.obtener);
router.post('/', controller.crear);
router.patch('/:id/cancelar', controller.cancelar);
router.patch('/:id/aprobar', permitirRoles('A'), controller.aprobar);
router.patch('/:id/rechazar', permitirRoles('A'), controller.rechazar);
router.delete('/:id', permitirRoles('A'), controller.eliminar);

export default router;
