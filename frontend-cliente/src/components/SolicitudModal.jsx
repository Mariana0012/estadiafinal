import { useState } from "react";
import { useSolicitud } from "../context/SolicitudContext";
import { User, Mail, Phone, MessageSquare, X, CheckCircle } from "lucide-react";

const SolicitudModal = ({ propiedad, cerrar }) => {
  const { enviarSolicitud, yaEnvioSolicitud } = useSolicitud();

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    mensaje: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError(null);

    // 🔥 BLOQUEO INMEDIATO FRONT
    if (yaEnvioSolicitud(propiedad._id)) {
      setError("Ya enviaste una solicitud para esta propiedad");
      return;
    }

    if (!form.nombre.includes(" ")) {
      setError("Ingresa tu nombre completo");
      return;
    }

    if (form.telefono.length < 10) {
      setError("Teléfono inválido");
      return;
    }

    try {
      await enviarSolicitud({
        ...form,
        propiedadId: propiedad._id
      });

      setSuccess(true);

      setTimeout(() => {
        cerrar();
      }, 2500);

    } catch (error) {
      setError(error.msg || error.message || "Error al enviar solicitud");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">

      {/* ✅ ALERTA ÉXITO */}
      {success && (
        <div className="absolute inset-0 flex items-center justify-center z-50">
          <div className="bg-[#111111] border border-[#2a2a2a] text-white px-8 py-6 rounded-xl shadow-2xl flex items-center gap-4">
            
            <CheckCircle size={26} className="text-gray-300" />

            <div>
              <p className="font-semibold text-lg">
                Solicitud enviada
              </p>
              <p className="text-sm text-gray-400">
                Un asesor se pondrá en contacto contigo.
              </p>
            </div>

          </div>
        </div>
      )}

      {/* MODAL */}
      <div className="bg-[#0f0f0f] border border-[#1f1f1f] rounded-2xl w-full max-w-lg p-8 relative">

        <button
          onClick={cerrar}
          className="absolute top-4 right-4 text-gray-500 hover:text-white"
        >
          <X size={20} />
        </button>

        <h2 className="text-2xl font-bold mb-2 text-white">
          ¡Me interesa esta propiedad!
        </h2>

        <p className="text-gray-400 text-sm mb-6">
          Completa el formulario y un asesor se pondrá en contacto contigo.
        </p>

        {/* 🔥 ERROR VISUAL */}
        {error && (
          <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-2 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div className="flex items-center gap-3 bg-black border border-[#1f1f1f] rounded-lg px-4 py-3">
            <User size={18} className="text-gray-500" />
            <input
              type="text"
              name="nombre"
              placeholder="Nombre completo"
              onChange={handleChange}
              required
              className="bg-transparent w-full outline-none text-gray-200 placeholder-gray-500"
            />
          </div>

          <div className="flex items-center gap-3 bg-black border border-[#1f1f1f] rounded-lg px-4 py-3">
            <Mail size={18} className="text-gray-500" />
            <input
              type="email"
              name="correo"
              placeholder="Correo electrónico"
              onChange={handleChange}
              required
              className="bg-transparent w-full outline-none text-gray-200 placeholder-gray-500"
            />
          </div>

          <div className="flex items-center gap-3 bg-black border border-[#1f1f1f] rounded-lg px-4 py-3">
            <Phone size={18} className="text-gray-500" />
            <input
              type="text"
              name="telefono"
              placeholder="Teléfono"
              onChange={handleChange}
              required
              className="bg-transparent w-full outline-none text-gray-200 placeholder-gray-500"
            />
          </div>

          <div className="flex gap-3 bg-black border border-[#1f1f1f] rounded-lg px-4 py-3">
            <MessageSquare size={18} className="text-gray-500 mt-1" />
            <textarea
              name="mensaje"
              placeholder="Mensaje"
              onChange={handleChange}
              rows="3"
              className="bg-transparent w-full outline-none text-gray-200 placeholder-gray-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">

            <button
              type="submit"
              className="flex-1 bg-white text-black hover:bg-gray-200 py-3 rounded-lg font-semibold transition"
            >
              Enviar solicitud
            </button>

            <button
              type="button"
              onClick={cerrar}
              className="flex-1 border border-[#2a2a2a] hover:bg-[#1a1a1a] py-3 rounded-lg font-semibold transition text-white"
            >
              Cancelar
            </button>

          </div>

        </form>

      </div>
    </div>
  );
};

export default SolicitudModal;