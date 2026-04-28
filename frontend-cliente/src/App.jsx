import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SolicitudProvider } from "./context/SolicitudContext";
import { PropiedadesProvider } from "./context/PropiedadesContext"; // <--- Vuelve a importarlo

import Catalogo from "./pages/Catalogo";

function App() {
  return (
    <PropiedadesProvider> {/* <--- Envuélvelo todo con el Provider de Propiedades */}
      <SolicitudProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Catalogo />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
      </SolicitudProvider>
    </PropiedadesProvider>
  );
}

export default App;