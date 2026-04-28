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
    crmEstado: {
      type: String,
      enum: ["disponible", "en_negociacion", "vendida", "cancelada"],
      default: "disponible"
    },
    estadoSistema: {
      type: String,
      enum: ["activa", "inactiva", "eliminada"],
      default: "activa"
    },
    eliminado: {
      type: Boolean,
      default: false
    },
    visitas: { type: Number, default: 0 },
    interesados: { type: Number, default: 0 },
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
        accion: { type: String, required: true },
        cambios: { type: mongoose.Schema.Types.Mixed },
        usuario: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Asesor",
          default: null
        }
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
);

PropiedadSchema.index({ crmEstado: 1 });
PropiedadSchema.index({ estadoSistema: 1 });
PropiedadSchema.index({ asesor: 1 });
PropiedadSchema.index({ propietario: 1 });

// CORRECCIÓN: Quitamos el parámetro 'next' para evitar el TypeError
PropiedadSchema.pre(/^find/, function () {
  this.where({ eliminado: false });
});


const Propiedad = mongoose.models.Propiedad || mongoose.model("Propiedad", PropiedadSchema);

export default Propiedad;