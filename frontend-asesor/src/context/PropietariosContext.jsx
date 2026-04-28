import { createContext, useContext, useState } from "react";
import {
  crearPropietarioRequest,
  getPropietariosRequest,
  getPropietarioRequest,
  updatePropietarioRequest,
  toggleEstadoPropietarioRequest,
  archivarPropietarioRequest,
  restaurarPropietarioRequest
} from "../api/propietarios";

const PropietariosContext = createContext();

export const usePropietarios = () => {
  const ctx = useContext(PropietariosContext);
  if (!ctx) throw new Error("usePropietarios debe usarse dentro del Provider");
  return ctx;
};

export function PropietariosProvider({ children }) {
  const [propietarios, setPropietarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [propietarioActual, setPropietarioActual] = useState(null);
  const [pagination, setPagination] = useState({});

  // Asegura que los datos tengan valores por defecto
  const normalize = (p) => ({
    ...p,
    estado: p.estado ?? "inactivo",
    eliminado: p.eliminado ?? false
  });

  // ================= GET ALL =================
  const getPropietarios = async (params = {}) => {
    try {
      setLoading(true);
      const res = await getPropietariosRequest(params);

      if (res?.data?.ok) {
        setPropietarios(res.data.data.map(normalize));
        setPagination(res.data.pagination);
      }
    } catch (error) {
      console.error("Error al obtener propietarios:", error);
    } finally {
      setLoading(false);
    }
  };

  // ================= CREATE =================
  const createPropietario = async (data) => {
    try {
      const res = await crearPropietarioRequest(data);
      if (res?.data?.ok) {
        setPropietarios((prev) => [normalize(res.data.data), ...prev]);
      }
      return res.data;
    } catch (error) {
      return {
        ok: false,
        msg: error?.response?.data?.msg || "Error al crear"
      };
    }
  };

  // ================= GET ONE =================
  const getPropietario = async (id, params = {}) => {
    try {
      const res = await getPropietarioRequest(id, params);
      if (res?.data?.ok) {
        const data = normalize(res.data.data);
        setPropietarioActual(data);
        return data;
      }
    } catch (error) {
      console.error("Error al obtener propietario:", error);
    }
  };

  // ================= UPDATE =================
  const updatePropietario = async (id, data) => {
    try {
      const res = await updatePropietarioRequest(id, data);
      if (res?.data?.ok) {
        const actualizado = normalize(res.data.data);
        setPropietarios((prev) =>
          prev.map((p) => (p._id === id ? actualizado : p))
        );
      }
      return res.data;
    } catch (error) {
      return {
        ok: false,
        msg: error?.response?.data?.msg || "Error al actualizar"
      };
    }
  };

  // ================= TOGGLE ESTADO =================
  const toggleEstado = async (id) => {
    try {
      const res = await toggleEstadoPropietarioRequest(id);
      if (res?.data?.ok) {
        const actualizado = normalize(res.data.data);
        setPropietarios((prev) =>
          prev.map((p) => (p._id === id ? actualizado : p))
        );
      }
      return res.data;
    } catch (error) {
      return {
        ok: false,
        msg: error?.response?.data?.msg || "Error al cambiar estado"
      };
    }
  };

  // ================= ARCHIVAR =================
  const archivar = async (id) => {
    try {
      const res = await archivarPropietarioRequest(id);
      if (res?.data?.ok) {
        // Al archivar, lo quitamos de la lista actual (Activos/Inactivos)
        setPropietarios((prev) => prev.filter((p) => p._id !== id));
      }
      return res.data;
    } catch (error) {
      console.error("Error al archivar:", error);
    }
  };

  // ================= RESTAURAR =================
  const restaurar = async (id) => {
    try {
      const res = await restaurarPropietarioRequest(id);
      if (res?.data?.ok) {
        // Al restaurar, lo quitamos de la lista de Archivados
        setPropietarios((prev) => prev.filter((p) => p._id !== id));
      }
      return res.data;
    } catch (error) {
      console.error("Error al restaurar:", error);
    }
  };

  return (
    <PropietariosContext.Provider
      value={{
        propietarios,
        loading,
        propietarioActual,
        pagination,
        getPropietarios,
        createPropietario,
        getPropietario,
        updatePropietario,
        toggleEstado,
        archivar,
        restaurar
      }}
    >
      {children}
    </PropietariosContext.Provider>
  );
}