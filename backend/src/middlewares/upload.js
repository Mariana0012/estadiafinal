import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";

// 📂 ruta absoluta a uploads
const uploadPath = path.resolve("src/uploads");

// crear carpeta si no existe
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
  console.log("📁 Carpeta creada:", uploadPath);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log("📂 Guardando en:", uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    console.log("📸 Archivo recibido:", file.originalname);
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});

const fileFilter = (req, file, cb) => {
  console.log("🔍 MIME:", file.mimetype);

  const tipos = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg"
  ];

  if (tipos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.log("❌ RECHAZADO:", file.mimetype);
    cb(new Error("Solo imágenes"), false);
  }
};

export const upload = multer({ storage, fileFilter });