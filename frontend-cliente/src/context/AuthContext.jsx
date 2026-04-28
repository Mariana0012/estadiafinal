import { createContext, useContext, useState, useEffect } from "react";
import {
  loginRequest,
  registerRequest,
  logoutRequest,
  getPerfilRequest,
  updatePerfilRequest // 🔥 Asegúrate de tener esta importación
} from "../api/auth";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= UPDATE USER (PERFIL) =================
  // Esta es la función que te faltaba. Recibe el FormData del componente Perfil.
  const updateUser = async (formData) => {
    try {
      const res = await updatePerfilRequest(formData);
      
      // Actualizamos el estado global con la respuesta del Back (trae el nuevo avatar/datos)
      setUser(res.data);
      
      // Sincronizamos LocalStorage para que al refrescar persistan los cambios
      localStorage.setItem("user", JSON.stringify(res.data));
      
      setErrors([]); 
      return res.data;
    } catch (error) {
      console.error("Error en Context (updateUser):", error);
      const errorMsg = error.response?.data?.message || "Error al actualizar perfil";
      setErrors([errorMsg]);
      throw error; // Lo lanzamos para que el componente maneje el estado de carga/modal
    }
  };

  // ================= LOGIN =================
  const signin = async (data) => {
    try {
      const res = await loginRequest(data);
      setUser(res.data.user);
      setIsAuthenticated(true);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setErrors([]);
    } catch (error) {
      setErrors([error.response?.data?.message || "Error en login"]);
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  // ================= REGISTER =================
  const signup = async (data) => {
    try {
      const res = await registerRequest(data);
      setUser(res.data.user);
      setIsAuthenticated(true);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setErrors([]);
    } catch (error) {
      setErrors([error.response?.data?.message || "Error en registro"]);
    }
  };

  // ================= LOGOUT =================
  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      console.log(error);
    }
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem("user");
  };

  // ================= SESSION CHECK =================
  useEffect(() => {
    const check = async () => {
      try {
        const res = await getPerfilRequest();
        setUser(res.data);
        setIsAuthenticated(true);
      } catch (error) {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };
    check();
  }, []);

  return (
    <AuthContext.Provider value={{
      signin,
      signup,
      logout,
      updateUser, // 🔥 Exportamos la función aquí
      user,
      setUser,
      isAuthenticated,
      errors,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};s