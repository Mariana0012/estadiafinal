import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { PropiedadesProvider } from "./context/PropiedadesContext";
import { ClienteProvider } from "./context/ClienteContext";
import { SolicitudesProvider } from "./context/SolicitudesContext";
import { PropietariosProvider } from "./context/PropietariosContext";
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <PropiedadesProvider>
      <ClienteProvider>
        <SolicitudesProvider>
            <PropietariosProvider>
             <App />
            </PropietariosProvider>
        </SolicitudesProvider>
      </ClienteProvider>
    </PropiedadesProvider>
  </StrictMode>
);