import { Router } from 'express';
import * as controller from '../controllers/auth.controller.js';
import { verificarToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', controller.login);
router.get('/perfil', verificarToken, controller.perfil);

export default router;
