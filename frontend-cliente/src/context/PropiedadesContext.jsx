import { createContext, useContext, useState, useEffect } from "react";

import {
  getPropiedadesRequest,
  getPropiedadRequest,
  createPropiedadRequest,
  deletePropiedadRequest,
  updatePropiedadRequest,
  filtrarPropiedadesRequest
} from "../api/propiedades";

import { extractUbicacion } from "../utils/extractUbicacion";

const PropiedadesContext = createContext();

export const usePropiedades = () => {
  const context = useContext(PropiedadesContext);
  if (!context) throw new Error("usePropiedades debe usarse dentro del Provider");
  return context;
};

export function PropiedadesProvider({ children }) {
  const [propiedades, setPropiedades] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 MENSAJES
  const [mensajeExito, setMensajeExito] = useState(null);
  const [mensajeError, setMensajeError] = useState(null);

  // 🔥 NUEVO: detectar cuando no hay resultados
  const [sinResultados, setSinResultados] = useState(false);

  const [ubicacionPreview, setUbicacionPreview] = useState(null);

  // ======================
  // GET ALL
  // ======================
  const getPropiedades = async () => {
    setLoading(true);
    setSinResultados(false);

    try {
      const res = await getPropiedadesRequest();
      const data = res.data?.data || [];

      setPropiedades(data);

      if (data.length === 0) {
        setSinResultados(true);
      }

    } catch (err) {
      console.error(err);
      setMensajeError("Error al cargar propiedades");
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // FILTROS (🔥 FIX REAL)
  // ======================
  const filtrarPropiedades = async (filtros) => {
    setLoading(true);
    setSinResultados(false);

    try {
      const params = {};

      Object.keys(filtros).forEach((key) => {
        const val = filtros[key];

        if (val === "" || val === null || val === undefined) return;

        if (key === "minPrecio" || key === "maxPrecio") {
          params[key] = String(val).replace(/,/g, "").replace(/\./g, "");
          return;
        }

        params[key] = val;
      });

      console.log("🔥 FILTROS ENVIADOS:", params);

      const res = await filtrarPropiedadesRequest(params);

      const data = res.data?.data || [];

      console.log("🔥 RESULTADOS:", data);

      setPropiedades(data);

      if (data.length === 0) {
        setSinResultados(true);
      }

    } catch (err) {
      console.error(err);
      setMensajeError("Error al aplicar filtros");
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // UBICACIÓN
  // ======================
  const analizarUbicacion = (formData) => {
    const data = Object.fromEntries(formData.entries());

    const textoCompleto =
      `${data.calle || data.direccion || ""} ${data.colonia || ""} ${data.fraccionamiento || ""} ${data.descripcion || ""}`.trim();

    const resultado = extractUbicacion(textoCompleto);

    setUbicacionPreview(resultado);
    return resultado;
  };

  // ======================
  // GET ONE
  // ======================
  const getPropiedad = async (id) => {
    try {
      const res = await getPropiedadRequest(id);
      return res.data?.data || null;
    } catch (err) {
      console.error(err);
      setMensajeError("Error al obtener propiedad");
      return null;
    }
  };

  // ======================
  // VALIDACIÓN
  // ======================
  const validarPropiedad = (data) => {
    if (!data.titulo || !data.tipo || !data.descripcion) {
      return "titulo, tipo y descripción son obligatorios";
    }

    const tipo = String(data.tipo || "").trim().toLowerCase();

    if (!["casa", "departamento", "terreno"].includes(tipo)) {
      return "Tipo inválido";
    }

    const precio = Number(
      String(data.precio || "")
        .replace(/,/g, "")
        .replace(/\s/g, "")
    );

    if (isNaN(precio) || precio <= 0) {
      return "Precio inválido";
    }

    return null;
  };

  // ======================
  // CREATE
  // ======================
  const createPropiedad = async (formData) => {
    setLoading(true);
    setMensajeError(null);
    setMensajeExito(null);

    try {
      const data = Object.fromEntries(formData.entries());

      const tipoLimpio = String(data.tipo || "")
        .trim()
        .toLowerCase();

      formData.set("tipo", tipoLimpio);

      const error = validarPropiedad(data);
      if (error) throw new Error(error);

      formData.set("precio", String(data.precio || "").replace(/,/g, ""));

      ["creditos", "amenidades", "caracteristicasPersonalizadas"].forEach((key) => {
        if (!data[key]) return;

        try {
          const value =
            typeof data[key] === "string"
              ? JSON.parse(data[key])
              : data[key];

          if (Array.isArray(value)) {
            formData.set(key, JSON.stringify(value));
          }
        } catch {}
      });

      analizarUbicacion(formData);

      const res = await createPropiedadRequest(formData);

      setMensajeExito("Propiedad creada correctamente");
      await getPropiedades();

      return res.data;

    } catch (err) {
      console.error(err);

      setMensajeError(
        err.response?.data?.msg ||
        err.message ||
        "Error al crear propiedad"
      );

      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // DELETE
  // ======================
  const deletePropiedad = async (id) => {
    setMensajeError(null);
    setMensajeExito(null);

    try {
      await deletePropiedadRequest(id);
      setPropiedades((prev) => prev.filter((p) => p._id !== id));
      setMensajeExito("Propiedad eliminada correctamente");
    } catch (err) {
      console.error(err);
      setMensajeError(err.response?.data?.msg || "No se pudo eliminar");
      throw err;
    }
  };

  // ======================
  // UPDATE
  // ======================
  const updatePropiedad = async (id, formData) => {
    setLoading(true);
    setMensajeError(null);
    setMensajeExito(null);

    try {
      const data = Object.fromEntries(formData.entries());

      const tipoLimpio = String(data.tipo || "")
        .trim()
        .toLowerCase();

      formData.set("tipo", tipoLimpio);

      const error = validarPropiedad(data);
      if (error) throw new Error(error);

      formData.set("precio", String(data.precio || "").replace(/,/g, ""));

      ["creditos", "amenidades", "caracteristicasPersonalizadas"].forEach((key) => {
        if (!data[key]) return;

        try {
          const value =
            typeof data[key] === "string"
              ? JSON.parse(data[key])
              : data[key];

          if (Array.isArray(value)) {
            formData.set(key, JSON.stringify(value));
          }
        } catch {}
      });

      await updatePropiedadRequest(id, formData);

      setMensajeExito("Propiedad actualizada correctamente");
      await getPropiedades();

    } catch (err) {
      console.error(err);
      setMensajeError(err.message || "No se pudo actualizar");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getPropiedades();
  }, []);

  return (
    <PropiedadesContext.Provider
      value={{
        propiedades,
        loading,
        sinResultados,

        mensajeExito,
        mensajeError,

        getPropiedades,
        filtrarPropiedades,
        getPropiedad,
        createPropiedad,
        deletePropiedad,
        updatePropiedad,

        analizarUbicacion,
        ubicacionPreview
      }}
    >
      {children}
    </PropiedadesContext.Provider>
  );
}