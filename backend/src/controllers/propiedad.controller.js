import Propiedad from "../models/propiedad.js";
import Propietario from "../models/Propietario.js";
import mongoose from "mongoose";
import Solicitud from "../models/Solicitud.js";

// ================= HELPERS =================
const parseNumber = (val) => {
  if (val === undefined || val === null) return null;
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
    const { titulo, tipo, descripcion, precio, propietarioId } = req.body;

    if (!titulo || !tipo || !descripcion || precio == null) {
      return res.status(400).json({
        ok: false,
        msg: "Campos obligatorios faltantes"
      });
    }

    if (!propietarioId || !mongoose.Types.ObjectId.isValid(propietarioId)) {
      return res.status(400).json({
        ok: false,
        msg: "Propietario inválido"
      });
    }

    const propietario = await Propietario.findById(propietarioId);
    if (!propietario) {
      return res.status(404).json({
        ok: false,
        msg: "El propietario no existe"
      });
    }

    const imagenes = req.files?.map((f) => f.filename) || [];

    const nueva = new Propiedad({
      titulo,
      tipo,
      descripcion,
      ubicacion: {
        calle: req.body.calle,
        numero: req.body.numero,
        colonia: req.body.colonia,
        fraccionamiento: req.body.fraccionamiento,
        codigoPostal: req.body.codigoPostal,
        ciudad: req.body.ciudad,
        estado: req.body.estado,
        linkMaps: req.body.linkMaps
      },
      precio: parseNumber(precio),
      recamaras: Number(req.body.recamaras) || 0,
      banos: Number(req.body.banos) || 0,
      estacionamientos: Number(req.body.estacionamientos) || 0,
      metrosTerreno: Number(req.body.metrosTerreno) || 0,
      metrosConstruccion: Number(req.body.metrosConstruccion) || 0,
      amenidades: parseArray(req.body.amenidades),
      creditos: parseArray(req.body.creditos),
      caracteristicasPersonalizadas: parseArray(req.body.caracteristicasPersonalizadas),
      imagenes,
      propietario: propietarioId,
      asesor: req.user.id
    });

    const guardada = await nueva.save();

    return res.status(201).json({
      ok: true,
      data: guardada
    });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      msg: "Error al crear propiedad",
      error: error.message
    });
  }
};

// ================= OBTENER =================
export const obtenerPropiedades = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filtro = {
      asesor: req.user.id
      // 'eliminado: false' ya no es necesario aquí, el modelo lo filtra solo
    };

    const [data, total] = await Promise.all([
      Propiedad.find(filtro)
        .populate("propietario")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Propiedad.countDocuments({ ...filtro, eliminado: false })
    ]);

    return res.json({
      ok: true,
      data,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });

  } catch {
    return res.status(500).json({
      ok: false,
      msg: "Error al obtener propiedades"
    });
  }
};

// ================= POR ID =================
export const obtenerPropiedadPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    const propiedad = await Propiedad.findOne({
      _id: id,
      asesor: req.user.id
      // 'eliminado: false' removido: el modelo lo maneja
    }).populate("propietario");

    if (!propiedad) {
      return res.status(404).json({
        ok: false,
        msg: "Propiedad no encontrada"
      });
    }

    return res.json({ ok: true, data: propiedad });

  } catch {
    return res.status(500).json({
      ok: false,
      msg: "Error interno"
    });
  }
};

// ================= UPDATE =================
export const actualizarPropiedad = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    const propiedad = await Propiedad.findOne({
      _id: id,
      asesor: req.user.id
      // 'eliminado: false' removido: el modelo lo maneja
    });

    if (!propiedad) {
      return res.status(404).json({
        ok: false,
        msg: "Propiedad no encontrada"
      });
    }

    const updateData = { ...req.body };

    // ===== NUMÉRICOS =====
    if (req.body.precio != null) updateData.precio = parseNumber(req.body.precio);
    if (req.body.recamaras) updateData.recamaras = Number(req.body.recamaras);
    if (req.body.banos) updateData.banos = Number(req.body.banos);
    if (req.body.estacionamientos) updateData.estacionamientos = Number(req.body.estacionamientos);
    if (req.body.metrosTerreno) updateData.metrosTerreno = Number(req.body.metrosTerreno);
    if (req.body.metrosConstruccion) updateData.metrosConstruccion = Number(req.body.metrosConstruccion);

    // ===== ARRAYS =====
    if (req.body.amenidades) updateData.amenidades = parseArray(req.body.amenidades);
    if (req.body.creditos) updateData.creditos = parseArray(req.body.creditos);
    if (req.body.caracteristicasPersonalizadas) {
      updateData.caracteristicasPersonalizadas = parseArray(req.body.caracteristicasPersonalizadas);
    }

    // ===== UBICACIÓN =====
    if (
      req.body.calle ||
      req.body.numero ||
      req.body.colonia ||
      req.body.fraccionamiento
    ) {
      updateData.ubicacion = {
        calle: req.body.calle,
        numero: req.body.numero,
        colonia: req.body.colonia,
        fraccionamiento: req.body.fraccionamiento,
        codigoPostal: req.body.codigoPostal,
        ciudad: req.body.ciudad,
        estado: req.body.estado,
        linkMaps: req.body.linkMaps
      };
    }

    // ===== IMÁGENES =====
    if (req.files?.length > 0) {
      const nuevas = req.files.map((f) => f.filename);
      const total = (propiedad.imagenes?.length || 0) + nuevas.length;

      if (total > 15) {
        return res.status(400).json({
          ok: false,
          msg: "Máximo 15 imágenes por propiedad"
        });
      }

      updateData.imagenes = [
        ...(propiedad.imagenes || []),
        ...nuevas
      ];
    }

    // ===== APLICAR CAMBIOS =====
    Object.assign(propiedad, updateData);

    // ===== HISTORIAL =====
    propiedad.historialCambios.push({
      accion: "actualizacion",
      cambios: updateData,
      usuario: req.user.id
    });

    await propiedad.save();

    return res.json({
      ok: true,
      data: propiedad
    });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      msg: "Error al actualizar",
      error: error.message
    });
  }
};

// ================= DELETE =================
export const eliminarPropiedad = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ ok: false, msg: "ID inválido" });
    }

    const propiedad = await Propiedad.findOne({
      _id: id,
      asesor: req.user.id
    });

    if (!propiedad) {
      return res.status(404).json({
        ok: false,
        msg: "Propiedad no encontrada"
      });
    }

    const tieneSolicitudes = await Solicitud.findOne({
      $or: [{ propiedadId: id }, { propiedad: id }]
    });

    if (tieneSolicitudes) {
      return res.status(400).json({
        ok: false,
        msg: "No se puede eliminar: existen solicitudes relacionadas"
      });
    }

    propiedad.eliminado = true;
    propiedad.estadoSistema = "eliminada";

    await propiedad.save();

    return res.json({
      ok: true,
      msg: "Propiedad eliminada correctamente"
    });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      msg: "Error al eliminar",
      error: error.message
    });
  }
};

// ================= FILTRAR =================
export const filtrarPropiedades = async (req, res) => {
  try {
    const { q, tipo, recamaras, banos, minPrecio, maxPrecio } = req.query;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filtros = {
      asesor: req.user.id
      // 'eliminado: false' removido aquí también
    };

    if (q) {
      const palabras = q.trim().split(/\s+/);
      filtros.$and = palabras.map((p) => ({
        $or: [
          { titulo: { $regex: p, $options: "i" } },
          { descripcion: { $regex: p, $options: "i" } },
          { "ubicacion.colonia": { $regex: p, $options: "i" } },
          { "ubicacion.fraccionamiento": { $regex: p, $options: "i" } }
        ]
      }));
    }

    if (tipo) filtros.tipo = tipo;

    if (recamaras) {
      const rec = Number(recamaras);
      filtros.recamaras = rec === 3 ? { $gte: 3 } : rec;
    }

    if (banos) {
      const b = Number(banos);
      filtros.banos = b === 3 ? { $gte: 3 } : b;
    }

    if (minPrecio || maxPrecio) {
      filtros.precio = {};
      if (minPrecio) filtros.precio.$gte = Number(minPrecio);
      if (maxPrecio) filtros.precio.$lte = Number(maxPrecio);
    }

    const [data, total] = await Promise.all([
      Propiedad.find(filtros)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Propiedad.countDocuments({ ...filtros, eliminado: false })
    ]);

    return res.json({
      ok: true,
      data,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      }
    });

  } catch (error) {
    return res.status(500).json({
      ok: false,
      msg: "Error al filtrar",
      error: error.message
    });
  }
};