import mongoose from "mongoose";

const PropiedadSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },

    tipo: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    descripcion: { type: String, required: true, trim: true },
    descripcionOriginal: { type: String, default: "" },

    ubicacion: {
      calle: { type: String, trim: true, default: null },
      numero: { type: String, trim: true, default: null },
      colonia: { type: String, default: null },
      fraccionamiento: { type: String, default: null },
      codigoPostal: { type: String, trim: true, default: null },
      ciudad: { type: String, default: "Durango" },
      estado: { type: String, default: "Durango" },
      zonaGeneral: { type: String, default: "desconocido" },
      descripcionLibre: { type: String, default: null },
      linkMaps: { type: String, trim: true, default: null }
    },

    precio: { type: Number, required: true, min: 0 },

    recamaras: { type: Number, default: 0 },
    banos: { type: Number, default: 0 },
    estacionamientos: { type: Number, default: 0 },
    metrosTerreno: { type: Number, default: 0 },
    metrosConstruccion: { type: Number, default: 0 },

    amenidades: { type: [String], default: [] },
    creditos: { type: [String], default: [] },
    caracteristicasPersonalizadas: { type: [String], default: [] },
    imagenes: { type: [String], default: [] },

    estado: { type: String, default: "Durango" },

    // 🔥 CRM PROPIEDAD (CORREGIDO)
    crmEstado: {
      type: String,
      enum: ["disponible", "en_negociacion", "vendida"],
      default: "disponible"
    },

    visitas: { type: Number, default: 0 },
    interesados: { type: Number, default: 0 },
    estadoSistema: { type: String, default: "activa" },

    // 🔥 RELACIONES
    propietario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Propietario",
      required: true
    },

    asesor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Asesor",
      required: true
    },

    historialCambios: [
      {
        fecha: { type: Date, default: Date.now },
        accion: String,
        cambios: Object
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Propiedad =
  mongoose.models.Propiedad || mongoose.model("Propiedad", PropiedadSchema);

export default Propiedad;