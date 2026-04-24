import { useEffect } from "react";
import { usePropiedades } from "../context/PropiedadesContext";
import PropiedadCard from "../components/PropiedadCard";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";

const Catalogo = () => {

  const {
    propiedades,
    loading,
    getPropiedades
  } = usePropiedades();

  useEffect(() => {
    getPropiedades();
  }, []);

  return (
    <div className="bg-black min-h-screen text-white">

      <Navbar />

      {/* HERO */}
      <div className="bg-black border-b border-gray-800 pt-10 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <Hero />
        </div>
      </div>

      {/* LISTADO */}
      <div className="max-w-7xl mx-auto px-6 py-14">

        {loading ? (
          <p className="text-center text-gray-400">
            Buscando propiedades...
          </p>
        ) : propiedades.length === 0 ? (
          <div className="text-center text-gray-400">
            <p className="text-lg">
              😕 No se encontraron resultados
            </p>
            <p className="text-sm mt-2">
              Intenta nuevamente
            </p>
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