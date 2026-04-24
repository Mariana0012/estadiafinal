import Propietario from "../models/Propietario.js";
import Propiedad from "../models/propiedad.js";
import mongoose from "mongoose";

// ====================== CREAR ======================
export const crearPropietario = async (req, res) => {
  try {
    const { nombre, correo, telefono } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: "Nombre requerido" });
    }

    const nuevo = new Propietario({
      nombre,
      correo,
      telefono,
      asesorAsignado: req.user.id,
      estado: "activo" // Se crea activo por defecto
    });

    const guardado = await nuevo.save();
    res.status(201).json(guardado);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ====================== OBTENER TODOS ======================
export const obtenerPropietarios = async (req, res) => {
  try {
    const propietarios = await Propietario.find({
      asesorAsignado: req.user.id
    })
      .populate("asesorAsignado", "nombre email")
      .sort({ createdAt: -1 });

    res.json(propietarios);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ====================== OBTENER UNO ======================
export const obtenerPropietario = async (req, res) => {
  try {
    const propietario = await Propietario.findById(req.params.id)
      .populate("asesorAsignado", "nombre email");

    if (!propietario) {
      return res.status(404).json({ message: "No encontrado" });
    }

    res.json(propietario);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ====================== ACTUALIZAR ======================
export const actualizarPropietario = async (req, res) => {
  try {
    const actualizado = await Propietario.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(actualizado);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ====================== CAMBIAR ESTADO (TOGGLE ACTIVO/INACTIVO) ======================
export const eliminarPropietario = async (req, res) => {
  try {
    const propietarioId = req.params.id;

    // 1. Buscamos al propietario actual para conocer su estado previo
    const propietario = await Propietario.findById(propietarioId);
    if (!propietario) return res.status(404).json({ ok: false, message: "No encontrado" });

    // 2. Definimos el nuevo estado (si está activo pasa a inactivo y viceversa)
    const nuevoEstado = propietario.estado === "activo" ? "inactivo" : "activo";

    // 3. Validación de seguridad: Si se va a desactivar, checar propiedades
    if (nuevoEstado === "inactivo") {
      const count = await Propiedad.countDocuments({
        propietario: propietarioId
      });

      if (count > 0) {
        return res.status(400).json({
          ok: false,
          message: "No puedes desactivar un propietario con propiedades activas"
        });
      }
    }

    // 4. Aplicamos el cambio de estado dinámico
    const actualizado = await Propietario.findByIdAndUpdate(
      propietarioId,
      { estado: nuevoEstado },
      { new: true }
    ).populate("asesorAsignado", "nombre email");

    res.json({ ok: true, data: actualizado });

  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
};

// ====================== 🔥 RECALCULAR ESTADO (PRO) ======================
export const recalcularEstadoPropietario = async (propietarioId) => {
  try {
    const count = await Propiedad.countDocuments({
      propietario: propietarioId
    });

    await Propietario.findByIdAndUpdate(propietarioId, {
      estado: count > 0 ? "activo" : "inactivo"
    });

  } catch (error) {
    console.error("Error recalculando estado:", error);
  }
};