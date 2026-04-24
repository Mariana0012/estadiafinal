import { Mail, Phone, User } from "lucide-react";

const ClienteCard = ({ cliente }) => {

  return (

    <div className="bg-gray-900 rounded-2xl border border-gray-800 hover:border-gray-700 transition p-6">

      {/* Avatar */}

      <div className="flex items-center gap-4 mb-4">

        <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center">
          <User size={20} className="text-gray-400" />
        </div>

        <div>
          <h3 className="font-semibold text-lg">
            {cliente.nombre}
          </h3>

          <p className="text-xs text-gray-500">
            Cliente registrado
          </p>
        </div>

      </div>


      {/* Información */}

      <div className="space-y-2 text-sm">

        <div className="flex items-center gap-2 text-gray-400">
          <Mail size={16} />
          {cliente.correo}
        </div>

        <div className="flex items-center gap-2 text-gray-400">
          <Phone size={16} />
          {cliente.telefono}
        </div>

      </div>


      {/* Botón */}

      <button
        className="w-full mt-6 bg-gray-800 hover:bg-gray-700 py-2 rounded-lg text-sm font-semibold transition"
      >
        Ver historial
      </button>

    </div>

  );

};

export default ClienteCard;