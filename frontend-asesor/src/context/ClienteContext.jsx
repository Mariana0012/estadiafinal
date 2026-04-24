import { createContext, useContext, useState } from "react";
import {
  crearCliente,
  obtenerClientes,
  buscarClientePorCorreo
} from "../api/clientes";

const ClienteContext = createContext();

export const useClientes = () => useContext(ClienteContext);

export const ClienteProvider = ({ children }) => {

  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);

  // OBTENER TODOS
  const cargarClientes = async () => {

    try {

      setLoading(true);

      const res = await obtenerClientes();

      setClientes(res.data.clientes);

    } catch (error) {

      console.error("Error cargando clientes", error);

    } finally {

      setLoading(false);

    }

  };

  // CREAR CLIENTE
  const registrarCliente = async (cliente) => {

    try {

      const res = await crearCliente(cliente);

      await cargarClientes();

      return res.data;

    } catch (error) {

      throw error.response?.data || error;

    }

  };

  // BUSCAR POR CORREO
  const buscarPorCorreo = async (correo) => {

    try {

      const res = await buscarClientePorCorreo(correo);

      return res.data.cliente;

    } catch (error) {

      return null;

    }

  };

  return (
    <ClienteContext.Provider
      value={{
        clientes,
        loading,
        cargarClientes,
        registrarCliente,
        buscarPorCorreo
      }}
    >
      {children}
    </ClienteContext.Provider>
  );

};