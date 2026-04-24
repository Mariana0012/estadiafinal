// routes/solicitud.routes.js
import { Router } from "express";
import {
  crearSolicitud,
  obtenerSolicitudes,
  obtenerSolicitudPorId,
  obtenerSolicitudesPorPropiedad,
  actualizarEstadoSolicitud,
  eliminarSolicitud,
  agregarSeguimiento,
  eliminarSeguimiento
} from "../controllers/solicitud.controller.js";
import { authRequired } from "../middlewares/validateToken.js";

const router = Router();


router.post("/", crearSolicitud); 

/* RUTAS PROTEGIDAS PARA EL CRM */
router.get("/", authRequired, obtenerSolicitudes);
router.get("/:id", authRequired, obtenerSolicitudPorId);
router.get("/propiedad/:propiedadId", authRequired, obtenerSolicitudesPorPropiedad);
router.put("/:id", authRequired, actualizarEstadoSolicitud);
router.delete("/:id", authRequired, eliminarSolicitud);

// Seguimiento
router.post("/:id/seguimiento", authRequired, agregarSeguimiento);
router.delete("/:id/seguimiento/:index", authRequired, eliminarSeguimiento);

export default router;