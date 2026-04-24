// api/solicitudes.js
import axios from "./axios";

// Crear (Público o Privado según decidas en el backend)
export const crearSolicitudRequest = (data) => axios.post("/solicitudes", data);

// Listados
export const obtenerSolicitudesRequest = () => axios.get("/solicitudes");

export const obtenerSolicitudRequest = (id) => axios.get(`/solicitudes/${id}`);

export const obtenerSolicitudesPorPropiedadRequest = (propiedadId) =>
  axios.get(`/solicitudes/propiedad/${propiedadId}`);

// Actualizar Estado
export const actualizarEstadoSolicitudRequest = (id, estado) =>
  axios.put(`/solicitudes/${id}`, { estado });

// Eliminar
export const eliminarSolicitudRequest = (id) => axios.delete(`/solicitudes/${id}`);

// Seguimiento
// Nota: 'data' debe incluir { tipo, nota, proximaAccion }
export const agregarSeguimientoRequest = (id, data) =>
  axios.post(`/solicitudes/${id}/seguimiento`, data);

export const eliminarSeguimientoRequest = (id, index) =>
  axios.delete(`/solicitudes/${id}/seguimiento/${index}`);

