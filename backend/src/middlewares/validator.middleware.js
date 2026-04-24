import jwt from "jsonwebtoken";
import { TOKEN_SECRET } from "../config.js";
import Asesor from "../models/asesor.model.js";

export const authRequired = async (req, res, next) => {
  try {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "No autorizado, sesión requerida" });
    }

    jwt.verify(token, TOKEN_SECRET, async (err, user) => {
      if (err) return res.status(401).json({ message: "Token inválido" });

      const asesor = await Asesor.findById(user.id).select("-password");
      if (!asesor) return res.status(404).json({ message: "Usuario no encontrado" });

      req.user = {
        id: asesor._id,
        nombre: asesor.nombre,
        rol: asesor.rol
      };

      next();
    });
  } catch (error) {
    return res.status(500).json({ message: "Error en servidor" });
  }
};