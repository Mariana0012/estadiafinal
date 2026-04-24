import Asesor from "../models/asesor.model.js";
import { TOKEN_SECRET } from "../config.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createAccessToken } from "../libs/jtw.js";

// ================= REGISTER =================
export const register = async (req, res) => {
  try {
    const { nombre, correo, telefono, rol, password } = req.body;

    if (!nombre || !correo || !telefono || !password) {
      return res.status(400).json({ message: "Faltan campos obligatorios" });
    }

    const existe = await Asesor.findOne({ correo });
    if (existe) {
      return res.status(400).json({ message: "El correo ya está registrado" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newAsesor = new Asesor({
      nombre,
      correo,
      telefono,
      rol,
      password: passwordHash
    });

    const asesorSaved = await newAsesor.save();

    const token = await createAccessToken({ id: asesorSaved._id });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.status(201).json({
      message: "Usuario creado correctamente",
      token,
      user: {
        id: asesorSaved._id,
        nombre: asesorSaved.nombre,
        correo: asesorSaved.correo,
        telefono: asesorSaved.telefono,
        rol: asesorSaved.rol,
        avatar: asesorSaved.avatar || ""
      }
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================= LOGIN =================
export const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ message: "Faltan credenciales" });
    }

    const asesorFound = await Asesor.findOne({ correo });

    if (!asesorFound) {
      return res.status(400).json({ message: "Usuario no encontrado" });
    }

    const isMatch = await bcrypt.compare(password, asesorFound.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Contraseña incorrecta" });
    }

    const token = await createAccessToken({ id: asesorFound._id });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.json({
      message: "Login exitoso",
      token,
      user: {
        id: asesorFound._id,
        nombre: asesorFound.nombre,
        correo: asesorFound.correo,
        telefono: asesorFound.telefono,
        rol: asesorFound.rol,
        avatar: asesorFound.avatar || ""
      }
    });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================= PERFIL =================
export const perfil = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: "No autenticado" });
    }

    const asesorFound = await Asesor.findById(req.user.id).select("-password");

    if (!asesorFound) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json(asesorFound);

  } catch (error) {
    console.error("ERROR PERFIL:", error);
    return res.status(500).json({ message: error.message });
  }
};

// ================= UPDATE PERFIL =================

// ================= UPDATE PERFIL =================
export const updatePerfil = async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ message: "No autenticado" });

    const { nombre, correo, telefono } = req.body;

  
    const updated = await Asesor.findByIdAndUpdate(
      req.user.id,
      { nombre, correo, telefono },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ message: "Usuario no encontrado" });

    return res.json(updated);
  } catch (error) {
    console.error("UPDATE PERFIL ERROR:", error);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

// ================= GET USERS =================
export const getUsers = async (req, res) => {
  try {
    const users = await Asesor.find().select("-password");
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================= GET USER =================
export const getUser = async (req, res) => {
  try {
    const user = await Asesor.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json(user);

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================= DELETE USER =================
export const deleteUser = async (req, res) => {
  try {
    const user = await Asesor.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json({ message: "Usuario eliminado" });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================= LOGOUT =================
export const logout = (req, res) => {
  try {
    res.cookie("token", "", {
      httpOnly: true,
      expires: new Date(0)
    });

    return res.json({ message: "Sesión cerrada correctamente" });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ================= VERIFY TOKEN =================
export const verifyToken = async (req, res) => {
  try {
    const token =
      req.cookies?.token ||
      req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, TOKEN_SECRET);

    const asesorFound = await Asesor.findById(decoded.id).select("-password");

    if (!asesorFound) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.json(asesorFound);

  } catch (error) {
    return res.status(401).json({ message: "Token no válido" });
  }
};