import { Router } from "express";
import * as controller from "../controllers/reservas.controller.js";
import {
  verificarToken,
  permitirRoles,
} from "../middlewares/auth.middleware.js";

const router = Router();

// Todos deben haber iniciado sesión; docentes y estudiantes solo ven y modifican sus reservas
router.use(verificarToken);

router.get("/", controller.listar);
router.get("/resumen", controller.obtenerResumen);
router.get("/:id", controller.obtener);
router.post("/", controller.crear);
router.put("/:id", controller.actualizar);
router.patch("/:id/estado", controller.cambiarEstado);
router.delete("/:id", permitirRoles("A"), controller.eliminar);

export default router;
