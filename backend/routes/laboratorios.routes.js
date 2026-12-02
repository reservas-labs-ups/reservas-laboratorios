import { Router } from 'express';
import * as controller from '../controllers/laboratorios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';
import { subirFoto } from '../middlewares/subirFoto.middleware.js';

const router = Router();

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.get('/:id/disponibilidad', controller.disponibilidad);
router.post('/', permitirRoles('A'), controller.crear);
router.put('/:id', permitirRoles('A'), controller.actualizar);
router.put('/:id/horarios', permitirRoles('A'), controller.asignarHorarios);
router.post('/:id/foto', permitirRoles('A'), subirFoto, controller.actualizarFoto);
router.delete('/:id', permitirRoles('A'), controller.eliminar);

export default router;
