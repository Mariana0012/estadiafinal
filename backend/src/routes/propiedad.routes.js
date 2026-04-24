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

/*  PUBLICO  */
router.get("/", obtenerPropiedades);
router.get("/filtros", filtrarPropiedades);
router.get("/:id", obtenerPropiedadPorId);

/* PRIVADO  */
router.post("/", authRequired, upload.array("imagenes", 15), crearPropiedad);
router.put("/:id", authRequired, upload.array("imagenes", 15), actualizarPropiedad);
router.delete("/:id", authRequired, eliminarPropiedad);

export default router;