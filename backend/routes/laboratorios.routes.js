import { Router } from 'express';
import * as controller from '../controllers/laboratorios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';
import { subirFoto } from '../middlewares/subirFoto.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', permitirRoles('A'), controller.crear);
router.put('/:id', permitirRoles('A'), controller.actualizar);
router.post('/:id/foto', permitirRoles('A'), subirFoto, controller.actualizarFoto);
router.delete('/:id', permitirRoles('A'), controller.eliminar);
router.get('/:id/disponibilidad', controller.disponibilidad);

export default router;