import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";

import propiedadRoutes from "./routes/propiedad.routes.js";
import solicitudRoutes from "./routes/solicitud.routes.js";
import authRoutes from "./routes/auth.routes.js";
import propietarioRoutes from "./routes/propietario.routes.js";

import { connectDB } from "./db.js";

const app = express();
const PORT = 3000;

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ================= CORS =================
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

// ================= MIDDLEWARES =================
app.use(cookieParser());
app.use(morgan("dev"));

// 🔥 IMPORTANTE (JSON + FORM DATA)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ================= STATIC =================
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ================= ROUTES =================
app.use("/api/propiedades", propiedadRoutes);
app.use("/api/solicitudes", solicitudRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/propietarios", propietarioRoutes);

// ================= HEALTH =================
app.get("/", (req, res) => {
  res.send("API OK");
});

// ================= 404 =================
app.use((req, res) => {
  console.log("NO EXISTE:", req.method, req.url);
  res.status(404).send("Ruta no encontrada");
});

// ================= START =================
async function main() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en: http://localhost:${PORT}`);
  });
}

main();