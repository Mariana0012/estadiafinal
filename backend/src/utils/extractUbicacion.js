// utils/extractUbicacion.js

// ==========================
// 🔥 NORMALIZAR TEXTO
// ==========================
const normalize = (text = "") =>
  text
    .toLowerCase()
    .normalize("NFD") // quitar acentos
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// ==========================
// 🔥 EXTRAER POSIBLES UBICACIONES
// ==========================
const extraerCandidatos = (text) => {
  const patrones = [
    /(?:en|ubicado en|cerca de|por|zona)\s+([a-z\s]{3,})/gi,
    /colonia\s+([a-z\s]{3,})/gi,
    /fraccionamiento\s+([a-z\s]{3,})/gi,
    /residencial\s+([a-z\s]{3,})/gi
  ];

  const resultados = [];

  patrones.forEach((regex) => {
    let match;
    while ((match = regex.exec(text)) !== null) {
      resultados.push(match[1].trim());
    }
  });

  return resultados;
};

// ==========================
// 🔥 LIMPIAR FRASES BASURA
// ==========================
const limpiarCandidato = (txt) => {
  if (!txt) return null;

  // cortar frases largas
  const palabras = txt.split(" ").slice(0, 3); // máximo 3 palabras

  const limpio = palabras.join(" ").trim();

  // evitar cosas basura tipo "contamos con"
  if (
    limpio.includes("contamos") ||
    limpio.includes("cerca") ||
    limpio.includes("privadas") ||
    limpio.length < 3
  ) {
    return null;
  }

  return limpio;
};

// ==========================
// 🔥 DETECTAR ZONA
// ==========================
const detectarZona = (text) => {
  if (text.includes("norte")) return "norte";
  if (text.includes("sur")) return "sur";
  if (text.includes("centro")) return "centro";
  if (text.includes("oriente")) return "oriente";
  if (text.includes("poniente")) return "poniente";
  return "desconocido";
};

// ==========================
// 🚀 FUNCIÓN PRINCIPAL
// ==========================
export const extractUbicacion = (texto = "") => {
  const limpio = normalize(texto);

  const candidatos = extraerCandidatos(limpio)
    .map(limpiarCandidato)
    .filter(Boolean);

  // 🔥 tomar el primero válido
  const mejor = candidatos.length > 0 ? candidatos[0] : null;

  return {
    colonia: mejor,
    fraccionamiento: mejor,
    zonaGeneral: detectarZona(limpio),
    textoLibre: texto
  };
};