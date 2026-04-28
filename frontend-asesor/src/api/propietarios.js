import axios from "./axios";

export const getPropietariosRequest = (params) =>
  axios.get("/propietarios", { params });

export const getPropietarioRequest = (id, params) =>
  axios.get(`/propietarios/${id}`, { params });

export const crearPropietarioRequest = (data) =>
  axios.post("/propietarios", data);

export const updatePropietarioRequest = (id, data) =>
  axios.put(`/propietarios/${id}`, data);

// Ajustado para que coincida con el backend corregido
export const toggleEstadoPropietarioRequest = (id) =>
  axios.patch(`/propietarios/${id}/toggle`);

export const archivarPropietarioRequest = (id) =>
  axios.patch(`/propietarios/${id}/archivar`);

export const restaurarPropietarioRequest = (id) =>
  axios.patch(`/propietarios/${id}/restaurar`);