import { useState } from "react";
import { registerRequest } from "../api/auth";
import { useNavigate } from "react-router-dom";

function Register() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registerRequest({ nombre, correo, contrasena, rol:"administrador" });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Error");
    }
  };

  return (
    <div style={{display:"flex",justifyContent:"center",alignItems:"center",height:"100vh"}}>
      <form onSubmit={handleSubmit} className="form-container">
        <h2>Registro</h2>
        <input placeholder="Nombre" onChange={e=>setNombre(e.target.value)} />
        <input placeholder="Correo" onChange={e=>setCorreo(e.target.value)} />
        <input type="password" placeholder="Contraseña" onChange={e=>setContrasena(e.target.value)} />
        <button>Registrar</button>
        {error && <p>{error}</p>}
        <p>¿Ya tienes cuenta? <span className="link" onClick={()=>navigate("/")}>Login</span></p>
      </form>
    </div>
  );
}

export default Register;