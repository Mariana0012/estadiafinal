import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const { signin, errors, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    correo: "",
    password: "", 
  });

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated]);

  const handleChange = (e) =>
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(" LOGIN DATA:", formData);
    await signin(formData);
  };

  return (
    <>
      <div className="auth-wrapper">
        <div className="auth-card">

          {/* 👤 ICONO AGREGADO */}
          <div className="user-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="8" r="4" strokeWidth="1.2" />
              <path
                strokeWidth="1.2"
                strokeLinecap="round"
                d="M4 20c2.5-4 13.5-4 16 0"
              />
            </svg>
          </div>

          <h2>Iniciar Sesión</h2>

          {errors.map((error, i) => (
            <div className="auth-error" key={i}>
              {error}
            </div>
          ))}

          <form onSubmit={handleSubmit}>
            {/* EMAIL */}
            <div className="input-group">
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 6l9 6 9-6M4 6h16v12H4z"
                  />
                </svg>
              </span>
              <input
                type="email"
                name="correo"
                placeholder="Correo electrónico"
                onChange={handleChange}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="input-group">
              <span className="icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="9"
                    rx="2"
                    strokeWidth="1.2"
                  />
                  <path
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    d="M8 11V8a4 4 0 118 0v3"
                  />
                </svg>
              </span>
              <input
                type="password"
                name="password"
                placeholder="Contraseña"
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit">Login</button>
          </form>
        </div>
      </div>

      <style>{`
        * {
          box-sizing: border-box;
        }

        html, body, #root {
          height: 100%;
          margin: 0;
          font-family: system-ui, -apple-system, sans-serif;
        }

        .auth-wrapper {
          position: fixed; 
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: linear-gradient(135deg, #0f0f0f, #1a1a1a);
        }

        .auth-card {
          width: 100%;
          max-width: 360px;
          padding: 35px 28px;
          border-radius: 16px;
          background: rgba(160,160,160,0.08);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255,255,255,0.05);
          box-shadow: 0 15px 40px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* 👤 ESTILO DEL ICONO */
        .user-icon {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: rgba(200,200,200,0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
          border: 1px solid rgba(255,255,255,0.05);
        }

        .user-icon svg {
          width: 24px;
          height: 24px;
          color: #cfcfcf;
        }

        h2 {
          color: #e5e5e5;
          margin-bottom: 22px;
          font-weight: 500;
        }

        form {
          width: 100%;
        }

        .input-group {
          width: 100%;
          position: relative;
          margin-bottom: 16px;
        }

        .icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 17px;
          height: 17px;
          color: #9a9a9a;
        }

        input {
          width: 100%;
          padding: 12px 12px 12px 38px;
          border-radius: 8px;
          border: none;
          background: rgba(200,200,200,0.08);
          color: #ddd;
          outline: none;
          font-size: 14px;
        }

        input::placeholder {
          color: #888;
        }

        button {
          width: 100%;
          margin-top: 8px;
          padding: 12px;
          border-radius: 8px;
          border: none;
          background: rgba(200,200,200,0.12);
          color: #ddd;
          font-weight: 500;
          cursor: pointer;
          transition: 0.2s;
        }

        button:hover {
          background: rgba(200,200,200,0.18);
        }

        .auth-error {
          width: 100%;
          background: rgba(255,80,80,0.12);
          color: #ff7a7a;
          padding: 8px;
          border-radius: 6px;
          margin-bottom: 10px;
          font-size: 12px;
          text-align: center;
        }
      `}</style>
    </>
  );
};

export default Login;