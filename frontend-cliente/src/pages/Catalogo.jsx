import { useEffect } from "react";
import { usePropiedades } from "../context/PropiedadesContext";
import PropiedadCard from "../components/PropiedadCard";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";

const Catalogo = () => {
  const { propiedades, loading, getPropiedades } = usePropiedades();

  useEffect(() => {
    getPropiedades();
  }, []);

  return (
    <div className="bg-black min-h-screen text-white">
      <Navbar />

      {/* SECCIÓN HERO */}
      <div className="bg-black border-b border-gray-800 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <Hero />
        </div>
      </div>

      {/* LISTADO DE PROPIEDADES */}
      <div className="max-w-7xl mx-auto px-6 py-14">
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <p className="text-gray-400 animate-pulse">Buscando propiedades...</p>
          </div>
        ) : propiedades.length === 0 ? (
          <div className="text-center text-gray-400 py-20">
            <p className="text-2xl">😕</p>
            <p className="text-lg mt-2">No se encontraron propiedades disponibles.</p>
            <p className="text-sm text-gray-500 mt-1">Vuelve a intentarlo más tarde.</p>
          </div>
        ) : (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {propiedades.map((propiedad) => (
              <PropiedadCard
                key={propiedad._id}
                propiedad={propiedad}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Catalogo;