// src/api/propiedades.js
import axios from "./axios";

// ====================== GET TODAS (PAGINADO) ======================
export const getPropiedadesRequest = (params) =>
  axios.get("/propiedades", { params });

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
export const updatePropiedadRequest = (id, formData) =>
  axios.put(`/propiedades/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

// ====================== DELETE ======================
export const deletePropiedadRequest = (id) =>
  axios.delete(`/propiedades/${id}`);

// ====================== FILTRAR (PAGINADO) ======================
export const filtrarPropiedadesRequest = (params) =>
  axios.get("/propiedades/filtros", { params });