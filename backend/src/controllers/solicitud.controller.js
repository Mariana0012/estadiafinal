import Solicitud from "../models/Solicitud.js";
import Propiedad from "../models/propiedad.js";
import mongoose from "mongoose";

const normalize = (e) => e?.toLowerCase().trim();

// ====================== CREAR ======================
export const crearSolicitud = async (req, res) => {
  try {
    let { nombre, correo, telefono, mensaje, propiedadId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(propiedadId)) {
      return res.status(400).json({ ok: false, msg: "propiedadId inválido" });
    }

    // 🔥 NORMALIZACIÓN REAL
    nombre = nombre?.trim();
    correo = normalize(correo);
    telefono = telefono?.trim();

    if (!nombre || !correo || !telefono || !propiedadId) {
      return res.status(400).json({
        ok: false,
        msg: "Faltan campos obligatorios"
      });
    }

    if (!nombre.includes(" ")) {
      return res.status(400).json({
        ok: false,
        msg: "Ingresa nombre completo"
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) {
      return res.status(400).json({
        ok: false,
        msg: "Correo inválido"
      });
    }

    if (telefono.length < 10) {
      return res.status(400).json({
        ok: false,
        msg: "Teléfono inválido"
      });
    }

    // 🔥🚫 BLOQUEO REAL DE DUPLICADOS (MEJORADO)
    const existe = await Solicitud.findOne({
      propiedadId,
      $or: [
        { correo: normalize(correo) },
        { telefono }
      ]
    });

    if (existe) {
      return res.status(400).json({
        ok: false,
        msg: "Ya enviaste una solicitud para esta propiedad"
      });
    }

    // 🚫 anti spam (1 solicitud por minuto)
    const haceUnMinuto = new Date(Date.now() - 60 * 1000);

    const spam = await Solicitud.findOne({
      correo,
      createdAt: { $gte: haceUnMinuto }
    });

    if (spam) {
      return res.status(429).json({
        ok: false,
        msg: "Espera un momento antes de enviar otra solicitud"
      });
    }

    const nuevaSolicitud = new Solicitud({
      nombre,
      correo,
      telefono,
      mensaje,
      propiedadId
    });

    const guardado = await nuevaSolicitud.save();

    // 🔥 incrementar interesados en propiedad
    await Propiedad.findByIdAndUpdate(propiedadId, {
      $inc: { interesados: 1 }
    });

    return res.status(201).json({
      ok: true,
      message: "Solicitud enviada correctamente",
      data: guardado
    });

  } catch (error) {
    console.error("💥 ERROR crearSolicitud:", error);
    return res.status(500).json({
      ok: false,
      msg: "Error al crear solicitud"
    });
  }
};

// ====================== GET TODAS ======================
export const obtenerSolicitudes = async (req, res) => {
  try {
    const solicitudes = await Solicitud.find()
      .populate("propiedadId", "titulo precio ubicacion imagenes")
      .sort({ createdAt: -1 });

    return res.json({ ok: true, data: solicitudes });
  } catch (error) {
    console.error("💥 ERROR obtenerSolicitudes:", error);
    return res.status(500).json({ ok: false });
  }
};

// ====================== GET POR ID ======================
export const obtenerSolicitudPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    const solicitud = await Solicitud.findById(id)
      .populate("propiedadId", "titulo precio ubicacion imagenes");

    if (!solicitud) {
      return res.status(404).json({ ok: false, msg: "No encontrada" });
    }

    return res.json({ ok: true, data: solicitud });

  } catch (error) {
    console.error("💥 ERROR getById:", error);
    return res.status(500).json({ ok: false });
  }
};

// ====================== POR PROPIEDAD ======================
export const obtenerSolicitudesPorPropiedad = async (req, res) => {
  try {
    const { propiedadId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(propiedadId)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    const solicitudes = await Solicitud.find({ propiedadId })
      .populate("propiedadId", "titulo precio ubicacion imagenes") // 🔥 Corregido: Ahora trae la propiedad
      .sort({ createdAt: -1 });

    return res.json({ ok: true, data: solicitudes });

  } catch (error) {
    console.error("💥 ERROR:", error);
    return res.status(500).json({ ok: false });
  }
};

// ====================== ACTUALIZAR ESTADO ======================
export const actualizarEstadoSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    // Nota: Asegúrate que estos coincidan con el enum de tu Modelo
    const estadosValidos = [
      "nuevo",
      "contactado",
      "visita",
      "cerrado"
    ];

    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        ok: false,
        msg: "Estado inválido"
      });
    }

    const solicitud = await Solicitud.findByIdAndUpdate(
      id,
      { estado: normalize(estado) },
      { new: true }
    ).populate("propiedadId", "titulo precio ubicacion imagenes"); // 🔥 Corregido: Populate añadido

    return res.json({ ok: true, data: solicitud });

  } catch (error) {
    console.error("💥 ERROR estado:", error);
    return res.status(500).json({ ok: false });
  }
};

// ====================== ELIMINAR ======================
export const eliminarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    await Solicitud.findByIdAndDelete(id);

    return res.json({ ok: true, msg: "Eliminada" });

  } catch (error) {
    console.error("💥 ERROR delete:", error);
    return res.status(500).json({ ok: false });
  }
};

// ====================== SEGUIMIENTO CRM (CORREGIDO) ======================
export const agregarSeguimiento = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, nota, proximaAccion } = req.body;

    if (!tipo || !nota) {
      return res.status(400).json({ ok: false, msg: "Tipo y nota requeridos" });
    }

    const solicitud = await Solicitud.findById(id);

    if (!solicitud) {
      return res.status(404).json({ ok: false, msg: "Solicitud no encontrada" });
    }

    // Agregar al array de seguimiento
    solicitud.seguimiento.push({
      comentario: `[${tipo.toUpperCase()}] ${nota}`, 
      fecha: new Date()
    });

    // Lógica de estados sincronizada con el Modelo
    if (["llamada", "whatsapp", "email"].includes(tipo)) {
      solicitud.estado = "contactado";
    }
    if (tipo === "visita") {
      solicitud.estado = "visita"; 
    }

    if (proximaAccion?.fecha) {
      solicitud.proximaAccion = {
        fecha: new Date(proximaAccion.fecha),
        descripcion: proximaAccion.descripcion || ""
      };
    }

    await solicitud.save();

    // 🔥 Poblar la propiedad antes de enviar la respuesta
    const solicitudPoblada = await Solicitud.findById(id)
      .populate("propiedadId", "titulo precio ubicacion imagenes")
      .populate("asignadoA", "nombre");

    return res.json({ ok: true, data: solicitudPoblada });

  } catch (error) {
    console.error("💥 ERROR seguimiento:", error);
    return res.status(500).json({ ok: false });
  }
};

// ====================== ELIMINAR SEGUIMIENTO ======================
export const eliminarSeguimiento = async (req, res) => {
  try {
    const { id, index } = req.params;

    const solicitud = await Solicitud.findById(id);

    if (!solicitud) {
      return res.status(404).json({ ok: false, msg: "No encontrada" });
    }

    if (!solicitud.seguimiento[index]) {
      return res.status(400).json({ ok: false, msg: "Index inválido" });
    }

    solicitud.seguimiento.splice(index, 1);

    await solicitud.save();

    // También poblamos aquí para mantener consistencia en el frontend
    const solicitudPoblada = await Solicitud.findById(id)
      .populate("propiedadId", "titulo precio ubicacion imagenes");

    return res.json({ ok: true, data: solicitudPoblada });

  } catch (error) {
    console.error("💥 ERROR delete seguimiento:", error);
    return res.status(500).json({ ok: false });
  }
};