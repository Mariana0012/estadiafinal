import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";

const Registro = () => {
  const { signup, errors, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: "",
    correo: "",
    contrasena: "",
    rol: "administrador"
  });

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await signup(formData);
  };

  return (
    <>
      <div className="auth-wrapper">
        <div className="auth-card">
          <h2>Crear Cuenta</h2>

          {errors.map((error, i) => (
            <div className="auth-error" key={i}>
              {error}
            </div>
          ))}

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="nombre"
              placeholder="Nombre"
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="correo"
              placeholder="Correo electrónico"
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="contrasena"
              placeholder="Contraseña"
              onChange={handleChange}
              required
            />

            <button type="submit">REGISTRAR</button>
          </form>

          <p className="bottom-text">
            ¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Registro;