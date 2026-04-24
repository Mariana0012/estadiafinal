import useSolicitudesAsesor from '../hooks/useSolicitudesAsesor';
import SolicitudItem from '../components/solicitud/SolicitudItem';

export default function SolicitudesAsesor() {
  const { solicitudes, cargando, error, actualizarEstado, recargar } = useSolicitudesAsesor();

  const handleCambiarEstado = async (id, nuevoEstado) => {
    if (!window.confirm(`¿Cambiar estado a "${nuevoEstado}"?`)) return;

    try {
      await actualizarEstado(id, nuevoEstado);
    } catch (err) {
      alert(err.message || 'No se pudo cambiar el estado');
    }
  };

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando solicitudes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="bg-white border border-red-200 rounded-lg p-8 max-w-lg text-center">
          <h2 className="text-xl font-semibold text-red-700 mb-3">Error</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={recargar}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Intentar de nuevo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Mis Solicitudes</h1>
            <p className="text-gray-600 mt-1">
              Solicitudes de clientes para las propiedades que tienes asignadas
            </p>
          </div>

          <button
            onClick={recargar}
            className="px-5 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium transition flex items-center gap-2"
          >
            <span>↻</span> Actualizar
          </button>
        </div>

        {solicitudes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-700 mb-3">
              No tienes solicitudes por el momento
            </h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Cuando un cliente solicite información de alguna propiedad tuya, aparecerá aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {solicitudes.map(solicitud => (
              <SolicitudItem
                key={solicitud._id}
                solicitud={solicitud}
                onCambiarEstado={handleCambiarEstado}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}