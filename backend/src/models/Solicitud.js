import mongoose from "mongoose";

// 🔹 Subdocumento de seguimiento
const SeguimientoSchema = new mongoose.Schema({
  fecha: {
    type: Date,
    default: Date.now
  },
  comentario: {
    type: String,
    trim: true
  }
});

// 🔹 Solicitud CRM
const SolicitudSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true
    },

    correo: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    telefono: {
      type: String,
      required: true,
      trim: true
    },

    mensaje: {
      type: String,
      trim: true
    },

    propiedadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Propiedad",
      required: true
    },

    // 🔥 CRM PIPELINE CORREGIDO
    estado: {
      type: String,
      enum: ["nuevo", "contactado", "visita", "cerrado"],
      default: "nuevo"
    },

    seguimiento: [SeguimientoSchema],

    proximaAccion: {
      fecha: Date,
      descripcion: String
    },

    asignadoA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Asesor",
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Solicitud", SolicitudSchema);