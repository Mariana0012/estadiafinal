import { Router } from "express";
import {
  crearPropietario,
  obtenerPropietarios,
  obtenerPropietario,
  actualizarPropietario,
  eliminarPropietario
} from "../controllers/propietario.controller.js";

import { authRequired } from "../middlewares/validateToken.js";

const router = Router();

router.post("/", authRequired, crearPropietario);
router.get("/", authRequired, obtenerPropietarios);
router.get("/:id", authRequired, obtenerPropietario);
router.put("/:id", authRequired, actualizarPropietario);
router.delete("/:id", authRequired, eliminarPropietario);

export default router;