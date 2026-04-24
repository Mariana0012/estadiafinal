import { Router } from "express";
import {
  register, login, logout, verifyToken, perfil, updatePerfil
} from "../controllers/auth.controller.js";
import { authRequired } from "../middlewares/validator.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/verify", verifyToken);
router.get("/perfil", authRequired, perfil);


router.put("/perfil", authRequired, updatePerfil);

export default router;