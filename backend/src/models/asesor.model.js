import mongoose from "mongoose";

const asesorSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  correo: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  telefono: {
    type: String,
    required: true,
    trim: true
  },
  rol: {
    type: String,
    default: "asesor"
  },
  password: {
    type: String,
    required: true
  },

 
  avatar: {
    type: String,
    default: ""
  }

}, {
  timestamps: true
});

export default mongoose.model("Asesor", asesorSchema);