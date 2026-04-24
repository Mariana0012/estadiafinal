import { Search } from "lucide-react";
import { useState } from "react";
import { usePropiedades } from "../context/PropiedadesContext";

export default function Hero() {
  const { filtrarPropiedades, getPropiedades, loading } = usePropiedades();

  const [filtros, setFiltros] = useState({
    q: "",
    tipo: "",
    recamaras: "",
    banos: "",
    minPrecio: "",
    maxPrecio: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFiltros((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePrecio = (value) => {
    if (value === "1") {
      setFiltros(f => ({ ...f, minPrecio: 500000, maxPrecio: 1000000 }));
    } else if (value === "2") {
      setFiltros(f => ({ ...f, minPrecio: 1000000, maxPrecio: 2000000 }));
    } else if (value === "3") {
      setFiltros(f => ({ ...f, minPrecio: 2000000, maxPrecio: "" }));
    } else {
      setFiltros(f => ({ ...f, minPrecio: "", maxPrecio: "" }));
    }
  };

  const handleBuscar = () => {
    const filtrosLimpios = {};

    Object.keys(filtros).forEach((key) => {
      if (filtros[key] !== "" && filtros[key] !== null) {
        filtrosLimpios[key] = filtros[key];
      }
    });

    if (Object.keys(filtrosLimpios).length === 0) {
      return getPropiedades();
    }

    filtrarPropiedades(filtrosLimpios);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleBuscar();
    }
  };

  const limpiarFiltros = () => {
    setFiltros({
      q: "",
      tipo: "",
      recamaras: "",
      banos: "",
      minPrecio: "",
      maxPrecio: ""
    });

    getPropiedades();
  };

  return (
    <section className="bg-black pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">

        <p className="text-gray-400 mb-6">
          Todas nuestras propiedades en <span className="text-white font-semibold">Durango</span>
        </p>

        <div className="bg-[#0f0f0f] border border-[#1f1f1f] rounded-xl p-6">

          <div className="grid md:grid-cols-4 gap-4 mb-4">

            <input
              type="text"
              name="q"
              placeholder="Colonia, calle..."
              value={filtros.q}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              className="bg-black border border-[#1f1f1f] rounded-lg px-4 py-3 text-gray-200"
            />

            <select name="tipo" value={filtros.tipo} onChange={handleChange} className="bg-black border rounded-lg px-4 py-3">
              <option value="">Tipo</option>
              <option value="casa">Casa</option>
              <option value="departamento">Departamento</option>
              <option value="terreno">Terreno</option>
            </select>

            <select name="recamaras" value={filtros.recamaras} onChange={handleChange} className="bg-black border rounded-lg px-4 py-3">
              <option value="">Recámaras</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3+</option>
            </select>

            <button onClick={handleBuscar} disabled={loading} className="bg-white text-black rounded-lg py-3">
              {loading ? "Buscando..." : "Buscar"}
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <select name="banos" value={filtros.banos} onChange={handleChange} className="bg-black border rounded-lg px-4 py-3">
              <option value="">Baños</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3+</option>
            </select>

            <select onChange={(e) => handlePrecio(e.target.value)} className="bg-black border rounded-lg px-4 py-3">
              <option value="">Precio</option>
              <option value="1">$500k - $1M</option>
              <option value="2">$1M - $2M</option>
              <option value="3">$2M+</option>
            </select>

            <button onClick={limpiarFiltros} className="bg-gray-800 rounded-lg py-3">
              Limpiar
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}