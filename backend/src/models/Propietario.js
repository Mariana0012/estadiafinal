import mongoose from "mongoose";

const historialSchema = new mongoose.Schema({
  fecha: { type: Date, default: Date.now },
  accion: String,
  cambios: Object
}, { _id: false });

const propietarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  correo: { type: String, trim: true, lowercase: true },
  telefono: { type: String, trim: true },
  estado: {
    type: String,
    enum: ["activo", "inactivo"],
    default: "activo"
  },
  eliminado: {
    type: Boolean,
    default: false
  },
  historial: {
    type: [historialSchema],
    default: []
  }
}, {
  timestamps: true,
  versionKey: false
});

const Propietario = mongoose.models.Propietario || mongoose.model("Propietario", propietarioSchema);
export default Propietario;