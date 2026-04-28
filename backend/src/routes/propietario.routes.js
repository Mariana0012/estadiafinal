import { Router } from "express";
import {
  crearPropietario,
  obtenerPropietarios,
  obtenerPropietario,
  actualizarPropietario, // <-- Importada
  toggleEstadoPropietario,
  archivarPropietario,
  restaurarPropietario,
} from "../controllers/propietario.controller.js";
import { authRequired } from "../middlewares/validateToken.js";
console.log("--- ARCHIVO DE RUTAS DE PROPIETARIOS CARGADO ---");
const router = Router();
console.log("--- ARCHIVO DE RUTAS DE PROPIETARIOS CARGADO ---");
// Como app.use ya puso "/api/propietarios", aquí solo usas "/" o "/:id"
router.get("/", authRequired, obtenerPropietarios);
router.post("/", authRequired, crearPropietario);

router.get("/:id", authRequired, obtenerPropietario);
router.put("/:id", authRequired, actualizarPropietario);

// AQUÍ ESTABA EL DETALLE: Quita la palabra "propietarios" de la ruta
router.patch("/:id/toggle", authRequired, toggleEstadoPropietario);
router.patch("/:id/archivar", authRequired, archivarPropietario);
router.patch("/:id/restaurar", authRequired, restaurarPropietario);

export default router;