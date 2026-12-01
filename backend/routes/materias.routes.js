import { Router } from 'express';
import * as controller from '../controllers/materias.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(verificarToken);
router.get('/', controller.listar);

export default router;
