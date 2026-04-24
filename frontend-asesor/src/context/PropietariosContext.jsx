import { createContext, useContext, useState } from "react";
import {
  crearPropietarioRequest,
  getPropietariosRequest,
  getPropietarioRequest,
  updatePropietarioRequest,
  deletePropietarioRequest
} from "../api/propietarios";

const PropietariosContext = createContext();

export const usePropietarios = () => {
  const context = useContext(PropietariosContext);
  if (!context) {
    throw new Error("usePropietarios debe usarse dentro de un Provider");
  }
  return context;
};

export function PropietariosProvider({ children }) {
  const [propietarios, setPropietarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [propietarioActual, setPropietarioActual] = useState(null);

  // ======================
  // NORMALIZAR (ligero, backend manda estado real)
  // ======================
  const normalizePropietario = (p) => ({
    ...p,
    propiedades: Array.isArray(p.propiedades) ? p.propiedades : [],
    asesorAsignado: p.asesorAsignado || null,
    estado: p.estado || "inactivo"
  });

  // ======================
  // GET ALL
  // ======================
  const getPropietarios = async () => {
    try {
      setLoading(true);
      const res = await getPropietariosRequest();

      if (Array.isArray(res?.data)) {
        setPropietarios(res.data.map(normalizePropietario));
      } else {
        setPropietarios([]);
      }

    } catch (error) {
      console.error("Error getPropietarios:", error);
      setPropietarios([]);
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // CREATE
  // ======================
  const createPropietario = async (propietario) => {
    try {
      const res = await crearPropietarioRequest(propietario);

      if (res?.data) {
        const nuevo = normalizePropietario(res.data);
        setPropietarios((prev) => [nuevo, ...prev]);
      }

      return res.data;

    } catch (error) {
      console.error("Error createPropietario:", error);
      throw error;
    }
  };

  // ======================
  // GET ONE
  // ======================
  const getPropietario = async (id) => {
    try {
      const res = await getPropietarioRequest(id);

      if (res?.data) {
        const data = normalizePropietario(res.data);
        setPropietarioActual(data);
        return data;
      }

    } catch (error) {
      console.error("Error getPropietario:", error);
    }
  };

  // ======================
  // UPDATE
  // ======================
  const updatePropietario = async (id, propietario) => {
    try {
      const res = await updatePropietarioRequest(id, propietario);

      if (res?.data) {
        const actualizado = normalizePropietario(res.data);

        setPropietarios((prev) =>
          prev.map((p) =>
            p._id === id ? actualizado : p
          )
        );

        if (propietarioActual?._id === id) {
          setPropietarioActual(actualizado);
        }
      }

      return res.data;

    } catch (error) {
      console.error("Error updatePropietario:", error);
      throw error;
    }
  };

  // ======================
  // DELETE (SOFT con validación real backend)
  // ======================
  const deletePropietario = async (id) => {
    try {
      const res = await deletePropietarioRequest(id);

      // 🔥 CASO ÉXITO
      if (res?.data?.ok) {
        const actualizado = normalizePropietario(res.data.data);

        setPropietarios((prev) =>
          prev.map((p) =>
            p._id === id ? actualizado : p
          )
        );

        if (propietarioActual?._id === id) {
          setPropietarioActual(actualizado);
        }

        return { ok: true };
      }

      // 🔥 CASO ERROR CONTROLADO (ej: tiene propiedades)
      if (res?.response?.data) {
        return {
          ok: false,
          message: res.response.data.message
        };
      }

      return { ok: false };

    } catch (error) {
      console.error("Error deletePropietario:", error);

      return {
        ok: false,
        message:
          error?.response?.data?.message ||
          "Error al desactivar propietario"
      };
    }
  };

  return (
    <PropietariosContext.Provider
      value={{
        propietarios,
        loading,
        propietarioActual,
        getPropietarios,
        createPropietario,
        getPropietario,
        updatePropietario,
        deletePropietario
      }}
    >
      {children}
    </PropietariosContext.Provider>
  );
}