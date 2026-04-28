import { Router } from "express";
import {
  crearPropiedad,
  obtenerPropiedades,
  obtenerPropiedadPorId,
  actualizarPropiedad,
  eliminarPropiedad,
  filtrarPropiedades
} from "../controllers/propiedad.controller.js";

import { upload } from "../middlewares/upload.js";
import { authRequired } from "../middlewares/validateToken.js";

const router = Router();

// ================= GET =================
router.get("/", authRequired, obtenerPropiedades);
router.get("/filtros", authRequired, filtrarPropiedades);
router.get("/:id", authRequired, obtenerPropiedadPorId);

// ================= POST =================
router.post(
  "/",
  authRequired,
  upload.array("imagenes", 15),
  crearPropiedad
);

// ================= PUT =================
router.put(
  "/:id",
  authRequired,
  upload.array("imagenes", 15),
  actualizarPropiedad
);

// ================= DELETE =================
router.delete("/:id", authRequired, eliminarPropiedad);

export default router;