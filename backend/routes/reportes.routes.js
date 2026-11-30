import { Router } from 'express';
import * as controller from '../controllers/reportes.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(verificarToken, permitirRoles('A'));

router.get('/ocupacion', controller.ocupacion);
router.get('/equipos-incidencias', controller.equiposIncidencias);

export default router;