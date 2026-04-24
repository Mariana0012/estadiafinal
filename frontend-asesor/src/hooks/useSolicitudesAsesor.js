import { useState, useEffect } from 'react';
import { obtenerMisSolicitudes, cambiarEstadoSolicitud } from '../api/apiSolicitudes';

export default function useSolicitudesAsesor() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarSolicitudes = async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await obtenerMisSolicitudes();
      if (res.success) {
        setSolicitudes(res.solicitudes || []);
      } else {
        setError(res.message || 'Respuesta inválida del servidor');
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        'No se pudieron cargar las solicitudes. Intenta más tarde.'
      );
    } finally {
      setCargando(false);
    }
  };

  const actualizarEstado = async (id, estado) => {
    try {
      const res = await cambiarEstadoSolicitud(id, estado);
      if (res.success) {
        setSolicitudes(prev =>
          prev.map(s => (s._id === id ? { ...s, estado: res.solicitud.estado } : s))
        );
      }
      return res;
    } catch (err) {
      console.error(err);
      throw new Error(err.response?.data?.message || 'No se pudo actualizar el estado');
    }
  };

  useEffect(() => {
    cargarSolicitudes();
  }, []);

  return {
    solicitudes,
    cargando,
    error,
    actualizarEstado,
    recargar: cargarSolicitudes,
  };
}