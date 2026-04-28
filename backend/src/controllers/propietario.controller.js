import Propietario from "../models/propietario.js";
import Propiedad from "../models/propiedad.js";

// ================= RESPUESTAS SIMPLIFICADAS =================
const sendOk = (res, data, message = "", extra = {}) => {
  return res.status(200).json({ ok: true, data, message, ...extra });
};

const sendError = (res, code, message, extra = {}) => {
  return res.status(code).json({ ok: false, message, ...extra });
};

// ================= OBTENER TODOS =================
export const obtenerPropietarios = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const filtros = {};

    // --- CAMBIO SOLICITADO AQUÍ ---
    if (req.query.incluirEliminados === "true") {
      // Pestaña Archivados: SOLO mostramos los eliminados
      filtros.eliminado = true;
    } else {
      // Pestañas Activos/Inactivos: SOLO mostramos los NO eliminados
      filtros.eliminado = { $ne: true };

      // Filtro de estado opcional (solo si no es archivado)
      if (req.query.estado && ["activo", "inactivo"].includes(req.query.estado)) {
        filtros.estado = req.query.estado;
      }
    }
    // ------------------------------

    if (req.query.q && req.query.q.length >= 2) {
      filtros.nombre = { $regex: req.query.q, $options: "i" };
    }

    const [data, total] = await Promise.all([
      Propietario.find(filtros)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Propietario.countDocuments(filtros),
    ]);

    return sendOk(res, data, "Lista obtenida", {
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ================= CREAR =================
export const crearPropietario = async (req, res) => {
  try {
    const { nombre, correo } = req.body;
    
    // VALIDACIÓN DE EXISTENCIA
    const existe = await Propietario.findOne({ correo: correo.toLowerCase() });
    if (existe) {
      return sendError(res, 400, "Ya existe un propietario registrado con ese correo");
    }

    if (!nombre || !correo) {
      return sendError(res, 400, "El nombre y el correo son obligatorios");
    }

    const nuevo = new Propietario({
      ...req.body,
      estado: "activo",
      historial: [{ accion: "CREADO", fecha: new Date(), cambios: req.body }],
    });

    const saved = await nuevo.save();
    return sendOk(res, saved, "Creado correctamente");
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ================= ACTUALIZAR =================
export const actualizarPropietario = async (req, res) => {
  try {
    const { id } = req.params;
    
    const actualizado = await Propietario.findByIdAndUpdate(
      id,
      { 
        $set: req.body,
        $push: { historial: { accion: "ACTUALIZADO", fecha: new Date(), cambios: req.body } }
      },
      { new: true, runValidators: true }
    );

    if (!actualizado) return sendError(res, 404, "No encontrado");

    return sendOk(res, actualizado, "Actualizado correctamente");
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ================= TOGGLE ESTADO =================
export const toggleEstadoPropietario = async (req, res) => {
  try {
    const p = await Propietario.findById(req.params.id);
    if (!p || p.eliminado) return sendError(res, 404, "No encontrado");

    const nuevoEstado = p.estado === "activo" ? "inactivo" : "activo";

    if (nuevoEstado === "inactivo") {
      const count = await Propiedad.countDocuments({ propietario: p._id });
      if (count > 0) {
        return sendError(res, 400, "No se puede desactivar: tiene propiedades vinculadas");
      }
    }

    p.estado = nuevoEstado;
    p.historial.push({
      accion: "ESTADO_CAMBIO",
      fecha: new Date(),
      cambios: { estado: nuevoEstado },
    });
    await p.save();

    return sendOk(res, p, `Estado cambiado a ${nuevoEstado}`);
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

// ================= OBTENER UNO / ARCHIVAR / RESTAURAR =================
export const obtenerPropietario = async (req, res) => {
  try {
    const p = await Propietario.findById(req.params.id);
    return p ? sendOk(res, p) : sendError(res, 404, "No encontrado");
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const archivarPropietario = async (req, res) => {
  try {
    const p = await Propietario.findByIdAndUpdate(
      req.params.id,
      {
        eliminado: true,
        $push: { historial: { accion: "ARCHIVADO", fecha: new Date() } },
      },
      { new: true }
    );
    return p ? sendOk(res, p, "Archivado") : sendError(res, 404, "No encontrado");
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};

export const restaurarPropietario = async (req, res) => {
  try {
    const p = await Propietario.findByIdAndUpdate(
      req.params.id,
      {
        eliminado: false,
        $push: { historial: { accion: "RESTAURADO", fecha: new Date() } },
      },
      { new: true }
    );
    return p ? sendOk(res, p, "Restaurado") : sendError(res, 404, "No encontrado");
  } catch (error) {
    return sendError(res, 500, error.message);
  }
};