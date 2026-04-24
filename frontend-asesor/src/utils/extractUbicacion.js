export const extractUbicacion = (texto = "") => {
  if (!texto) {
    return {
      colonia: null,
      fraccionamiento: null,
      zonaGeneral: "desconocido",
      textoLibre: ""
    };
  }

  const lower = texto.toLowerCase();

  // ======================
  // 🔥 LIMPIEZA
  // ======================
  const limpio = lower
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // ======================
  // 🔥 DETECTAR "EN + LUGAR"
  // ======================
  let colonia = null;

  const matchEn = limpio.match(
    /en\s+([a-z\s]{3,40}?)(?:\s+en|\s+con|\s+y|$)/
  );

  if (matchEn) {
    let posible = matchEn[1];

    posible = posible.split(" con ")[0];
    posible = posible.split(" y ")[0];

    const palabras = posible.trim().split(" ").slice(0, 2);

    if (palabras.length >= 2) {
      colonia = toTitleCase(palabras.join(" "));
    }
  }

  // ======================
  // 🔥 FRACCIONAMIENTO
  // ======================
  let fraccionamiento = null;

  const matchFrac = limpio.match(
    /(residencial|fraccionamiento)\s+([a-z\s]{3,40})/
  );

  if (matchFrac) {
    let posible = matchFrac[2];

    posible = posible.split(" con ")[0];
    posible = posible.split(" y ")[0];

    const palabras = posible.trim().split(" ").slice(0, 2);

    fraccionamiento = toTitleCase(palabras.join(" "));
  }

  // ======================
  // 🔥 ZONA
  // ======================
  let zonaGeneral = "desconocido";

  if (lower.includes("sur")) zonaGeneral = "sur";
  if (lower.includes("norte")) zonaGeneral = "norte";
  if (lower.includes("centro")) zonaGeneral = "centro";
  if (lower.includes("oriente")) zonaGeneral = "oriente";
  if (lower.includes("poniente")) zonaGeneral = "poniente";

  return {
    colonia,
    fraccionamiento,
    zonaGeneral,
    textoLibre: texto
  };
};

// ======================
const toTitleCase = (str) => {
  return str
    .toLowerCase()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};