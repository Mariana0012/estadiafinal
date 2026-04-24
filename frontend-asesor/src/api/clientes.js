import API from "./axios";

// CREAR CLIENTE
export const crearCliente = (data) => {
  return API.post("/clientes", data);
};

// OBTENER TODOS LOS CLIENTES
export const obtenerClientes = () => {
  return API.get("/clientes");
};

// OBTENER CLIENTE POR ID
export const obtenerCliente = (id) => {
  return API.get(`/clientes/${id}`);
};

// BUSCAR CLIENTE POR CORREO
export const buscarClientePorCorreo = (correo) => {
  return API.get(`/clientes/buscar?correo=${correo}`);
};