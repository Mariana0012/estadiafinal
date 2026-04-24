import { useState } from "react";
import SolicitudModal from "./SolicitudModal";
import { MapPin, BedDouble, Bath, Ruler } from "lucide-react";

const API_URL = "http://localhost:3000";
const FALLBACK_IMG = "https://via.placeholder.com/600x400";

const PropiedadCard = ({ propiedad }) => {
  const [abrirModal, setAbrirModal] = useState(false);
  const [index, setIndex] = useState(0);

  // 🔥 FIX IMÁGENES
  const imagenes = propiedad.imagenes?.length
    ? propiedad.imagenes.map((img) =>
        img.startsWith("http") ? img : `${API_URL}/uploads/${img}`
      )
    : [FALLBACK_IMG];

  const next = () => setIndex((i) => (i + 1) % imagenes.length);
  const prev = () =>
    setIndex((i) => (i === 0 ? imagenes.length - 1 : i - 1));

  // 🔥 UBICACIÓN DINÁMICA REAL
  const u = propiedad.ubicacion || {};

  const ubicacion = [
    u.calle,
    u.colonia,
    u.fraccionamiento,
    u.ciudad,
    u.estado
  ]
    .filter(Boolean)
    .join(", ") || "Durango";

  // 🔥 AMENIDAD DESTACADA
  const amenidadDestacada = propiedad.amenidades?.find(a => a.destacada);

  return (
    <div className="bg-[#0f0f0f] rounded-2xl overflow-hidden border border-[#1f1f1f] hover:border-[#3a3a3a] transition flex flex-col">

      {/* 🔥 BANNER AMENIDAD */}
      {amenidadDestacada && (
        <div className="bg-gradient-to-r from-[#0a5] to-[#0f7] text-black text-xs font-semibold px-3 py-1">
          ✨ {amenidadDestacada.nombre.toUpperCase()}
        </div>
      )}

      {/* ================= IMAGEN ================= */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={imagenes[index]}
          className="absolute w-full h-full object-cover blur-2xl scale-110 opacity-40"
          onError={(e) => (e.target.src = FALLBACK_IMG)}
        />

        <img
          src={imagenes[index]}
          className="relative w-full h-full object-contain"
          onError={(e) => (e.target.src = FALLBACK_IMG)}
        />

        {imagenes.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 px-2 py-1 rounded text-white">
              ‹
            </button>
            <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 px-2 py-1 rounded text-white">
              ›
            </button>
          </>
        )}
      </div>

      {/* ================= CONTENIDO ================= */}
      <div className="p-6 flex flex-col flex-grow">

        {/* PRECIO */}
        {propiedad.precio && (
          <h2 className="text-2xl font-bold text-white mb-1">
            ${Number(propiedad.precio).toLocaleString()} MXN
          </h2>
        )}

        {/* TITULO */}
        <h3 className="text-lg font-semibold text-gray-200 mb-2">
          {propiedad.titulo || "Propiedad"}
        </h3>

        {/* 📍 UBICACION */}
        <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
          <MapPin size={16} />
          <span>{ubicacion}</span>
        </div>

        {/* 📊 ICONOS */}
        <div className="flex gap-4 text-gray-300 text-sm mb-4">

          {(propiedad.metrosTerreno || propiedad.metrosConstruccion) && (
            <div className="flex items-center gap-1">
              <Ruler size={16} />
              <span>
                {propiedad.metrosConstruccion || propiedad.metrosTerreno} m²
              </span>
            </div>
          )}

          {propiedad.recamaras && (
            <div className="flex items-center gap-1">
              <BedDouble size={16} />
              <span>{propiedad.recamaras}</span>
            </div>
          )}

          {propiedad.banos && (
            <div className="flex items-center gap-1">
              <Bath size={16} />
              <span>{propiedad.banos}</span>
            </div>
          )}
        </div>

        {/* 🔥 AMENIDADES (chips) */}
        {propiedad.amenidades?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {propiedad.amenidades.slice(0, 3).map((a, i) => (
              <span
                key={i}
                className={`text-xs px-2 py-1 rounded-md border ${
                  a.destacada
                    ? "bg-[#0a5] text-black border-[#0a5]"
                    : "bg-[#1a1a1a] text-gray-300 border-[#333]"
                }`}
              >
                {a.nombre}
              </span>
            ))}
          </div>
        )}

        {/* DESCRIPCION */}
        {propiedad.descripcion && (
          <p className="text-gray-500 text-sm mb-6 line-clamp-3">
            {propiedad.descripcion}
          </p>
        )}

        {/* BOTON */}
        <div className="mt-auto">
          <button
            onClick={() => setAbrirModal(true)}
            className="w-full bg-white text-black hover:bg-gray-200 py-3 rounded-lg font-semibold transition"
          >
            Me interesa
          </button>
        </div>
      </div>

      {/* MODAL */}
      {abrirModal && (
        <SolicitudModal
          propiedad={propiedad}
          cerrar={() => setAbrirModal(false)}
        />
      )}
    </div>
  );
};

export default PropiedadCard;