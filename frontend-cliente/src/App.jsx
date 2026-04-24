import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { PropiedadesProvider } from "./context/PropiedadesContext";
import { SolicitudProvider } from "./context/SolicitudContext";
import { AuthProvider } from "./context/AuthContext";

// 🔥 Páginas
import Catalogo from "./pages/Catalogo";
import Propiedades from "./pages/Propiedades";
import NuevaPropiedad from "./pages/NuevaPropiedad";
import Propietarios from "./pages/Propietarios"; // 👈 NUEVO
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

// 🔥 Layout
import Layout from "./components/Layout";

// 🔥 Ruta protegida
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <PropiedadesProvider>
        <SolicitudProvider>
          <BrowserRouter>
            <Routes>

              {/* 🔓 PUBLICAS */}
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Catalogo />} />

              {/* 🔐 PRIVADAS */}
              <Route element={<ProtectedRoute />}>
                
                <Route
                  path="/dashboard"
                  element={
                    <Layout>
                      <Dashboard />
                    </Layout>
                  }
                />

                <Route
                  path="/propiedades"
                  element={
                    <Layout>
                      <Propiedades />
                    </Layout>
                  }
                />

                <Route
                  path="/nueva-propiedad"
                  element={
                    <Layout>
                      <NuevaPropiedad />
                    </Layout>
                  }
                />

                {/* 🔥 NUEVA RUTA */}
                <Route
                  path="/propietarios"
                  element={
                    <Layout>
                      <Propietarios />
                    </Layout>
                  }
                />

              </Route>

              {/* 🔄 REDIRECT */}
              <Route path="*" element={<Navigate to="/" />} />

            </Routes>
          </BrowserRouter>
        </SolicitudProvider>
      </PropiedadesProvider>
    </AuthProvider>
  );
}

export default App;