import axios from "./axios";

// 🔹 Crear propietario
export const crearPropietarioRequest = (data) =>
  axios.post("/propietarios", data);

// 🔹 Obtener todos
export const getPropietariosRequest = () =>
  axios.get("/propietarios");

// 🔹 Obtener uno
export const getPropietarioRequest = (id) =>
  axios.get(`/propietarios/${id}`);

// 🔹 Actualizar
export const updatePropietarioRequest = (id, data) =>
  axios.put(`/propietarios/${id}`, data);

// 🔹 Eliminar (soft delete)
export const deletePropietarioRequest = (id) =>
  axios.delete(`/propietarios/${id}`);