const coloresEstado = {
  Pendiente:    'bg-zinc-700 text-zinc-200 border-zinc-600',
  Contactado:   'bg-blue-800 text-blue-100 border-blue-700',
  'Cita agendada': 'bg-teal-800 text-teal-100 border-teal-700',
  Cerrado:      'bg-gray-700 text-gray-300 border-gray-600',
};

export default function SolicitudItem({ solicitud, onCambiarEstado }) {
  const { _id, cliente, propiedad, mensaje, estado, createdAt } = solicitud;

  const fecha = new Date(createdAt).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-[#1f1f1f] border border-[#2c2c2c] rounded-xl p-5 hover:border-[#444] transition-all">
      <div className="flex justify-between items-start gap-4 mb-4">
        <h3 className="font-semibold text-lg text-white line-clamp-2">
          {propiedad?.titulo || 'Propiedad sin título'}
        </h3>

        <span
          className={`px-3 py-1 text-xs font-medium rounded-full border ${coloresEstado[estado] || 'bg-zinc-700 text-zinc-200 border-zinc-600'}`}
        >
          {estado}
        </span>
      </div>

      <div className="space-y-1.5 text-sm mb-4 text-gray-300">
        <p>
          <span className="font-medium text-gray-400">Cliente:</span>{' '}
          {cliente?.nombre || '—'}
        </p>
        <p>
          <span className="font-medium text-gray-400">Correo:</span>{' '}
          {cliente?.correo || '—'}
        </p>
        {cliente?.telefono && (
          <p>
            <span className="font-medium text-gray-400">Teléfono:</span>{' '}
            {cliente.telefono}
          </p>
        )}
        <p className="text-xs text-gray-500 mt-3">{fecha}</p>
      </div>

      {mensaje && (
        <div className="mb-4 p-4 bg-[#171717] rounded-lg border border-[#333] text-sm text-gray-300 italic">
          {mensaje}
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center text-sm">
        <label className="font-medium text-gray-400">Cambiar estado:</label>
        <select
          value={estado}
          onChange={e => onCambiarEstado(_id, e.target.value)}
          className="bg-[#111] text-white border border-[#444] rounded-lg px-4 py-2 focus:outline-none focus:border-blue-600"
        >
          <option value="Pendiente">Pendiente</option>
          <option value="Contactado">Contactado</option>
          <option value="Cita agendada">Cita agendada</option>
          <option value="Cerrado">Cerrado</option>
        </select>
      </div>
    </div>
  );
}