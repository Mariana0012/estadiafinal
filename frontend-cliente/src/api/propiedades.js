import axios from "./api";

// ====================== GET ======================
export const getPropiedadesRequest = () =>
  axios.get("/propiedades");

export const getPropiedadRequest = (id) =>
  axios.get(`/propiedades/${id}`);

// ====================== DELETE ======================
export const deletePropiedadRequest = (id) =>
  axios.delete(`/propiedades/${id}`);

// ====================== UPDATE ======================
// ⚠️ IMPORTANTE: soporta imágenes (multipart)
export const updatePropiedadRequest = (id, formData) =>
  axios.put(`/propiedades/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

// ====================== CREATE ======================
export const createPropiedadRequest = (formData) =>
  axios.post("/propiedades", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

// ====================== FILTROS ======================
// 🔥 AHORA SOPORTA "q" (búsqueda inteligente nueva)
export const filtrarPropiedadesRequest = (params) =>
  axios.get("/propiedades/filtros", { params });