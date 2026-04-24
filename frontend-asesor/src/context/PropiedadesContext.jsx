import { createContext, useContext, useState } from "react";
import {
  getPropiedadesRequest,
  createPropiedadRequest,
  updatePropiedadRequest,
  deletePropiedadRequest,
  filtrarPropiedadesRequest,
  getPropiedadByIdRequest
} from "../api/propiedades";

const PropiedadesContext = createContext();

export const usePropiedades = () => {
  const context = useContext(PropiedadesContext);
  if (!context) throw new Error("usePropiedades debe usarse dentro del Provider");
  return context;
};

export const PropiedadesProvider = ({ children }) => {
  const [propiedades, setPropiedades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [propiedadActual, setPropiedadActual] = useState(null);

  // ======================
  // HELPERS
  // ======================
  const parseJSONSafe = (value) => {
    try {
      return typeof value === "string" ? JSON.parse(value) : value;
    } catch {
      return value;
    }
  };

  const normalizeFormDataArrays = (formData) => {
    ["amenidades", "creditos", "caracteristicasPersonalizadas"].forEach((key) => {
      const val = formData.get(key);
      if (val) {
        const parsed = parseJSONSafe(val);
        if (Array.isArray(parsed)) {
          formData.set(key, JSON.stringify(parsed));
        }
      }
    });
  };

  // ======================
  // GET ALL
  // ======================
  const getPropiedades = async () => {
    try {
      setLoading(true);
      const res = await getPropiedadesRequest();

      if (res?.data?.ok) {
        setPropiedades(res.data.data || []);
      } else {
        setPropiedades([]);
      }

    } catch (error) {
      console.error("Error getPropiedades:", error);
      setPropiedades([]);
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // GET BY ID
  // ======================
  const getPropiedadById = async (id) => {
    try {
      const res = await getPropiedadByIdRequest(id);

      if (res?.data?.ok) {
        setPropiedadActual(res.data.data);
        return res.data.data;
      }

    } catch (error) {
      console.error("Error getPropiedadById:", error);
    }
  };

  // ======================
  // CREATE
  // ======================
  const createPropiedad = async (formData) => {
    try {
      normalizeFormDataArrays(formData);

      const res = await createPropiedadRequest(formData);

      if (res?.data?.ok) {
        // 🔥 el backend ya devuelve todo actualizado
        setPropiedades((prev) => [res.data.data, ...prev]);
      }

      return res.data;

    } catch (error) {
      console.error("Error createPropiedad:", error);
      throw error;
    }
  };

  // ======================
  // UPDATE
  // ======================
  const updatePropiedad = async (id, formData) => {
    try {
      normalizeFormDataArrays(formData);

      const res = await updatePropiedadRequest(id, formData);

      if (res?.data?.ok) {
        setPropiedades((prev) =>
          prev.map((p) => (p._id === id ? res.data.data : p))
        );

        // 🔥 sincronizar vista detalle si está abierta
        if (propiedadActual?._id === id) {
          setPropiedadActual(res.data.data);
        }
      }

      return res.data;

    } catch (error) {
      console.error("Error updatePropiedad:", error);
      throw error;
    }
  };

  // ======================
  // DELETE
  // ======================
  const deletePropiedad = async (id) => {
    try {
      const res = await deletePropiedadRequest(id);

      if (res?.data?.ok) {
        setPropiedades((prev) => prev.filter((p) => p._id !== id));

        // 🔥 limpiar vista si era la actual
        if (propiedadActual?._id === id) {
          setPropiedadActual(null);
        }
      }

      return res.data;

    } catch (error) {
      console.error("Error deletePropiedad:", error);
      return { ok: false };
    }
  };

  // ======================
  // FILTRAR
  // ======================
  const filtrarPropiedades = async (params) => {
    try {
      setLoading(true);
      const res = await filtrarPropiedadesRequest(params);

      if (res?.data?.ok) {
        setPropiedades(res.data.data || []);
      } else {
        setPropiedades([]);
      }

    } catch (error) {
      console.error("Error filtrarPropiedades:", error);
      setPropiedades([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PropiedadesContext.Provider
      value={{
        propiedades,
        loading,
        propiedadActual,
        getPropiedades,
        getPropiedadById,
        createPropiedad,
        updatePropiedad,
        deletePropiedad,
        filtrarPropiedades
      }}
    >
      {children}
    </PropiedadesContext.Provider>
  );
};