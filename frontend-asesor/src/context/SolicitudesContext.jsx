import { createContext, useContext, useState, useEffect } from "react";
import {
  obtenerSolicitudesRequest,
  actualizarEstadoSolicitudRequest,
  agregarSeguimientoRequest
} from "../api/solicitudes";

export const SolicitudesContext = createContext();

export const useSolicitudes = () => {
  const context = useContext(SolicitudesContext);
  if (!context) {
    throw new Error("useSolicitudes debe usarse dentro de un provider");
  }
  return context;
};

export function SolicitudesProvider({ children }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const normalize = (e) => e?.toLowerCase().trim();

  // 🔥 FETCH TODAS
  const fetchSolicitudes = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await obtenerSolicitudesRequest();
      if (res.data?.ok) {
        setSolicitudes(res.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.msg || "Error servidor");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  // 🔥 CAMBIAR ESTADO
  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      const res = await actualizarEstadoSolicitudRequest(id, nuevoEstado);
      if (res.data?.ok) {
        // Reemplazamos la solicitud con la que viene del servidor (ya poblada)
        setSolicitudes((prev) =>
          prev.map((s) => (s._id === id ? res.data.data : s))
        );
      }
    } catch (err) {
      console.error("Error al cambiar estado:", err);
    }
  };

  // 🔥 AGREGAR SEGUIMIENTO
  const agregarSeguimiento = async (id, datosSeguimiento) => {
    try {
      const res = await agregarSeguimientoRequest(id, datosSeguimiento);
      if (res.data?.ok) {
        // El backend ahora devuelve la solicitud completa con populate
        setSolicitudes((prev) =>
          prev.map((s) => (s._id === id ? res.data.data : s))
        );
        return true;
      }
    } catch (err) {
      console.error("ERROR seguimiento:", err);
      throw err;
    }
  };

  return (
    <SolicitudesContext.Provider
      value={{
        solicitudes,
        loading,
        error,
        fetchSolicitudes,
        cambiarEstado,
        agregarSeguimiento,
      }}
    >
      {children}
    </SolicitudesContext.Provider>
  );
}