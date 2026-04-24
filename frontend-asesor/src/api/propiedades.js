// src/api/propiedades.js
import axios from "./axios";

// ====================== GET TODAS ======================
export const getPropiedadesRequest = () =>
  axios.get("/propiedades", {
    headers: {
      "Cache-Control": "no-cache"
    }
  });

// ====================== GET POR ID ======================
export const getPropiedadByIdRequest = (id) =>
  axios.get(`/propiedades/${id}`);

// ====================== CREATE ======================
export const createPropiedadRequest = (formData) =>
  axios.post("/propiedades", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
// ====================== UPDATE ======================
export const updatePropiedadRequest = (id, data) =>
  axios.put(`/propiedades/${id}`, data); // 🔥 SIN HEADERS

// ====================== DELETE ======================
export const deletePropiedadRequest = (id) =>
  axios.delete(`/propiedades/${id}`);

// ====================== FILTRAR ======================
export const filtrarPropiedadesRequest = (params) =>
  axios.get("/propiedades/filtros", { params });