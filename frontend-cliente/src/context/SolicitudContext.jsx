import { createContext, useContext, useState } from "react";
import API from "../api/api";

const SolicitudContext = createContext();

export const useSolicitud = () => {
  return useContext(SolicitudContext);
};

export const SolicitudProvider = ({ children }) => {

  const [mensajeExito, setMensajeExito] = useState(null);

  // =========================
  // 🔥 CHECAR SI YA ENVIO
  // =========================
  const yaEnvioSolicitud = (propiedadId) => {
    const solicitudes =
      JSON.parse(localStorage.getItem("solicitudes_enviadas")) || [];

    return solicitudes.includes(propiedadId);
  };

  // =========================
  // 🔥 GUARDAR LOCAL
  // =========================
  const guardarSolicitudLocal = (propiedadId) => {
    const solicitudes =
      JSON.parse(localStorage.getItem("solicitudes_enviadas")) || [];

    if (!solicitudes.includes(propiedadId)) {
      solicitudes.push(propiedadId);
      localStorage.setItem(
        "solicitudes_enviadas",
        JSON.stringify(solicitudes)
      );
    }
  };

  // =========================
  // 🚀 ENVIAR
  // =========================
  const enviarSolicitud = async (data) => {

    // 🔥 BLOQUEO FRONTEND
    if (yaEnvioSolicitud(data.propiedadId)) {
      throw {
        msg: "Ya enviaste una solicitud para esta propiedad"
      };
    }

    try {

      const res = await API.post("/solicitudes", data);

      setMensajeExito(res.data.message);

      // 🔥 GUARDAR LOCAL
      guardarSolicitudLocal(data.propiedadId);

      return res.data;

    } catch (error) {

      console.error(error);

      throw error.response?.data || { message: "Error al enviar solicitud" };

    }

  };

  return (
    <SolicitudContext.Provider
      value={{
        enviarSolicitud,
        mensajeExito,
        yaEnvioSolicitud // 👈 IMPORTANTE
      }}
    >
      {children}
    </SolicitudContext.Provider>
  );

};