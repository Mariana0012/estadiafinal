import mongoose from "mongoose";

const propietarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  correo: {
    type: String,
    trim: true
  },
  telefono: {
    type: String,
    trim: true
  },

  asesorAsignado: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Asesor",
    required: true
  },

  propiedades: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Propiedad"
    }
  ],

  estado: {
    type: String,
    enum: ["activo", "inactivo"],
    default: "activo"
  }
}, {
  timestamps: true
});

export default mongoose.model("Propietario", propietarioSchema);