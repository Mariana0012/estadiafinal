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

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pages: 1,
    limit: 10
  });

  // ================= HELPERS =================

  const parseJSONSafe = (value) => {
    try {
      return typeof value === "string" ? JSON.parse(value) : value;
    } catch {
      return value;
    }
  };

  // 🔥 LIMPIA FORM DATA (CLAVE)
  const cleanFormData = (formData) => {
    if (!(formData instanceof FormData)) return;

    for (let [key, value] of formData.entries()) {
      if (value === "" || value === "undefined" || value === null) {
        formData.delete(key);
      }
    }
  };

  // 🔥 NORMALIZA ARRAYS
  const normalizeFormDataArrays = (formData) => {
    if (!(formData instanceof FormData)) return;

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

  // 🔥 NORMALIZA UBICACIÓN (ALINEADO CON BACK)
  const normalizeUbicacion = (formData) => {
    if (!(formData instanceof FormData)) return;

    const campos = [
      "calle",
      "numero",
      "colonia",
      "fraccionamiento",
      "codigoPostal",
      "ciudad",
      "estado",
      "linkMaps"
    ];

    const hasUbicacion = campos.some((c) => formData.get(c));

    if (!hasUbicacion) return;

    // backend arma ubicacion, aquí solo evitamos ruido
    campos.forEach((campo) => {
      const val = formData.get(campo);
      if (!val) formData.delete(campo);
    });
  };

  const prepareFormData = (formData) => {
    cleanFormData(formData);
    normalizeFormDataArrays(formData);
    normalizeUbicacion(formData);
  };

  // ================= GET ALL =================
  const getPropiedades = async (params = {}) => {
    try {
      setLoading(true);

      const res = await getPropiedadesRequest(params);

      if (res?.data?.ok) {
        setPropiedades(res.data.data || []);
        setPagination(res.data.pagination || {});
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

  // ================= GET BY ID =================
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

  // ================= CREATE =================
  const createPropiedad = async (formData) => {
    try {
      prepareFormData(formData);

      const res = await createPropiedadRequest(formData);

      if (res?.data?.ok) {
        // 🔥 opción segura: recargar desde backend
        await getPropiedades({ page: 1 });
      }

      return res.data;

    } catch (error) {
      console.error("Error createPropiedad:", error);
      throw error.response?.data || error;
    }
  };

  // ================= UPDATE =================
  const updatePropiedad = async (id, formData) => {
    try {
      prepareFormData(formData);

      const res = await updatePropiedadRequest(id, formData);

      if (res?.data?.ok) {
        setPropiedades((prev) =>
          prev.map((p) => (p._id === id ? res.data.data : p))
        );

        if (propiedadActual?._id === id) {
          setPropiedadActual(res.data.data);
        }
      }

      return res.data;

    } catch (error) {
      console.error("Error updatePropiedad:", error);
      throw error.response?.data || error;
    }
  };

  // ================= DELETE =================
  const deletePropiedad = async (id) => {
    try {
      const res = await deletePropiedadRequest(id);

      if (res?.data?.ok) {
        // 🔥 evitar inconsistencias con paginación
        await getPropiedades({ page: pagination.page });
      }

      return res.data;

    } catch (error) {
      console.error("Error deletePropiedad:", error);
      return error.response?.data || { ok: false };
    }
  };

  // ================= FILTRAR =================
  const filtrarPropiedades = async (params = {}) => {
    try {
      setLoading(true);

      const res = await filtrarPropiedadesRequest(params);

      if (res?.data?.ok) {
        setPropiedades(res.data.data || []);
        setPagination(res.data.pagination || {});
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
        pagination,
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