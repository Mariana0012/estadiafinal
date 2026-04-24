import axios from "./axios";

export const loginRequest = (data) => axios.post("/auth/login", data);
export const registerRequest = (data) => axios.post("/auth/register", data);
export const logoutRequest = () => axios.post("/auth/logout");
export const verifyTokenRequest = () => axios.get("/auth/verify");
export const getPerfilRequest = () => axios.get("/auth/perfil");

// 🔥 Enviamos 'data' como objeto simple (JSON)
export const updatePerfilRequest = (data) => axios.put("/auth/perfil", data);