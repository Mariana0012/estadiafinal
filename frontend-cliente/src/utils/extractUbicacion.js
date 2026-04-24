export const extractUbicacion = (texto = "") => {
  const lower = texto.toLowerCase();

  let fraccionamiento = null;

  const matchFrac = lower.match(
    /residencial\s+[a-z0-9\s]+|fraccionamiento\s+[a-z0-9\s]+/i
  );

  if (matchFrac) {
    fraccionamiento = matchFrac[0]
      .replace(/residencial/i, "")
      .replace(/fraccionamiento/i, "")
      .trim();
  }

  let colonia = null;

  if (lower.includes("colonia")) {
    const matchCol = lower.match(/colonia\s+[a-z0-9\s]+/i);
    if (matchCol) {
      colonia = matchCol[0].replace(/colonia/i, "").trim();
    }
  }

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