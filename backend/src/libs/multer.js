import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";

// ================= CARPETAS =================
const basePath = path.resolve("src/uploads");

const avatarPath = path.join(basePath, "avatars");
const generalPath = path.join(basePath, "general");

// ================= CREAR CARPETAS =================
[basePath, avatarPath, generalPath].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// ================= STORAGE DINÁMICO =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // 🔥 decides carpeta según fieldname
    if (file.fieldname === "avatar") {
      cb(null, avatarPath);
    } else {
      cb(null, generalPath);
    }
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});

// ================= FILTRO =================
const fileFilter = (req, file, cb) => {
  const tipos = ["image/jpeg", "image/png", "image/webp"];

  if (tipos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Solo imágenes permitidas"), false);
  }
};

// ================= EXPORTS =================
export const upload = multer({ storage, fileFilter });

// 🔥 ESPECIAL PARA PERFIL (AVATAR)
export const uploadAvatar = multer({
  storage,
  fileFilter
});