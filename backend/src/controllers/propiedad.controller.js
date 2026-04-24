import Propiedad from "../models/propiedad.js";
import Propietario from "../models/Propietario.js";
import mongoose from "mongoose";

// 🔥 IMPORTANTE
import { recalcularEstadoPropietario } from "./propietario.controller.js";

// ================= HELPERS =================
const parseNumber = (val) => {
  if (!val) return null;
  const cleaned = String(val).replace(/,/g, "");
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
};

const parseArray = (val) => {
  if (!val) return [];
  try {
    return typeof val === "string" ? JSON.parse(val) : val;
  } catch {
    return [];
  }
};

// ================= CREAR =================
export const crearPropiedad = async (req, res) => {
  try {
    const imagenes = req.files?.map(f => f.filename) || [];

    const {
      titulo,
      tipo,
      descripcion,
      calle,
      numero,
      colonia,
      fraccionamiento,
      codigoPostal,
      ciudad,
      estado,
      linkMaps,
      precio,
      recamaras,
      banos,
      estacionamientos,
      metrosTerreno,
      metrosConstruccion,
      amenidades,
      creditos,
      propietarioId
    } = req.body;

    if (!propietarioId || !mongoose.Types.ObjectId.isValid(propietarioId)) {
      return res.status(400).json({
        ok: false,
        msg: "propietarioId inválido"
      });
    }

    const nueva = new Propiedad({
      titulo,
      tipo,
      descripcion,

      ubicacion: {
        calle,
        numero,
        colonia,
        fraccionamiento,
        codigoPostal,
        ciudad,
        estado,
        linkMaps
      },

      precio: parseNumber(precio),
      recamaras: Number(recamaras) || 0,
      banos: Number(banos) || 0,
      estacionamientos: Number(estacionamientos) || 0,
      metrosTerreno: Number(metrosTerreno) || 0,
      metrosConstruccion: Number(metrosConstruccion) || 0,

      amenidades: parseArray(amenidades),
      creditos: parseArray(creditos),

      imagenes,

      propietario: propietarioId,
      asesor: req.user.id,
      crmEstado: "disponible"
    });

    const guardada = await nueva.save();

    await Propietario.findByIdAndUpdate(propietarioId, {
      $push: { propiedades: guardada._id }
    });

    // 🔥 MEJORA: recalcular seguro con count (evita errores de sync)
    await recalcularEstadoPropietario(propietarioId);

    return res.status(201).json({
      ok: true,
      data: guardada
    });

  } catch (error) {
    console.error("💥 ERROR CREAR:", error);
    return res.status(500).json({ ok: false });
  }
};

// ================= OBTENER =================
export const obtenerPropiedades = async (req, res) => {
  try {
    const data = await Propiedad.find()
      .populate("propietario")
      .populate("asesor")
      .sort({ createdAt: -1 });

    return res.json({ ok: true, data });

  } catch {
    return res.status(500).json({ ok: false });
  }
};

// ================= POR ID =================
export const obtenerPropiedadPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false });
    }

    const data = await Propiedad.findById(id)
      .populate("propietario")
      .populate("asesor");

    return res.json({ ok: true, data });

  } catch {
    return res.status(500).json({ ok: false });
  }
};

// ================= UPDATE =================
export const actualizarPropiedad = async (req, res) => {
  try {
    const { id } = req.params;

    const imagenes = req.files?.map(f => f.filename) || [];

    const propiedadActual = await Propiedad.findById(id);

    const updateData = {
      ...req.body
    };

    if (req.body.precio) {
      updateData.precio = parseNumber(req.body.precio);
    }

    if (req.body.amenidades) {
      updateData.amenidades = parseArray(req.body.amenidades);
    }

    if (req.body.creditos) {
      updateData.creditos = parseArray(req.body.creditos);
    }

    if (imagenes.length > 0) {
      updateData.imagenes = imagenes;
    }

    const data = await Propiedad.findByIdAndUpdate(id, updateData, {
      new: true
    });

    // 🔥 SI CAMBIA DE PROPIETARIO
    if (
      req.body.propietario &&
      propiedadActual?.propietario?.toString() !== req.body.propietario
    ) {
      const viejo = propiedadActual.propietario;
      const nuevo = req.body.propietario;

      await Propietario.findByIdAndUpdate(viejo, {
        $pull: { propiedades: id }
      });

      await Propietario.findByIdAndUpdate(nuevo, {
        $push: { propiedades: id }
      });

      await recalcularEstadoPropietario(viejo);
      await recalcularEstadoPropietario(nuevo);
    }

    return res.json({ ok: true, data });

  } catch (error) {
    console.error("💥 ERROR UPDATE:", error);
    return res.status(500).json({ ok: false });
  }
};

// ================= DELETE =================
export const eliminarPropiedad = async (req, res) => {
  try {
    const { id } = req.params;

    const propiedad = await Propiedad.findById(id);

    if (!propiedad) {
      return res.status(404).json({ ok: false });
    }

    await Propietario.findByIdAndUpdate(propiedad.propietario, {
      $pull: { propiedades: id }
    });

    await Propiedad.findByIdAndDelete(id);

    await recalcularEstadoPropietario(propiedad.propietario);

    return res.json({ ok: true });

  } catch (error) {
    console.error("💥 ERROR DELETE:", error);
    return res.status(500).json({ ok: false });
  }
};

// ================= FILTRAR =================
export const filtrarPropiedades = async (req, res) => {
  try {
    const { q, tipo, recamaras, banos, minPrecio, maxPrecio } = req.query;

    const filtros = {};

    if (q) {
      const palabras = q.trim().split(/\s+/);

      filtros.$and = palabras.map((p) => ({
        $or: [
          { titulo: { $regex: p, $options: "i" } },
          { descripcion: { $regex: p, $options: "i" } },
          { "ubicacion.colonia": { $regex: p, $options: "i" } },
          { "ubicacion.fraccionamiento": { $regex: p, $options: "i" } },
          { "ubicacion.calle": { $regex: p, $options: "i" } }
        ]
      }));
    }

    if (tipo) filtros.tipo = tipo;

    if (recamaras) {
      filtros.recamaras = recamaras === "3" ? { $gte: 3 } : Number(recamaras);
    }

    if (banos) {
      filtros.banos = banos === "3" ? { $gte: 3 } : Number(banos);
    }

    if (minPrecio || maxPrecio) {
      filtros.precio = {};
      if (minPrecio) filtros.precio.$gte = Number(minPrecio);
      if (maxPrecio) filtros.precio.$lte = Number(maxPrecio);
    }

    const data = await Propiedad.find(filtros).sort({ createdAt: -1 });

    return res.json({ ok: true, data });

  } catch (error) {
    console.error("💥 ERROR FILTROS:", error);
    return res.status(500).json({ ok: false });
  }
};