import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Registro from "./pages/Registro";

import Dashboard from "./pages/Dashboard";
import Propiedades from "./pages/Propiedades";
import Clientes from "./pages/Clientes";
import Seguimiento from "./pages/Seguimiento";
import NuevaPropiedad from "./pages/NuevaPropiedad";
import MisSolicitudes from "./pages/MisSolicitudes";
import Propietarios from "./pages/Propietarios";

// 🔥 NUEVO
import Perfil from "./pages/Perfil";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>

        <Toaster position="top-right" />

        <Routes>

          {/* AUTH */}
          <Route path="/" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* PROTEGIDAS */}
          <Route element={<ProtectedRoute />}>

            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/propiedades" element={<Propiedades />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/seguimiento" element={<Seguimiento />} />
            <Route path="/nueva-propiedad" element={<NuevaPropiedad />} />
            <Route path="/mis-solicitudes" element={<MisSolicitudes />} />
            <Route path="/propietarios" element={<Propietarios />} />
            <Route path="/perfil" element={<Perfil />} />

          </Route>

          <Route path="*" element={<div style={{ padding: 40 }}>404</div>} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;