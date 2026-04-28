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

// ================= CORS (CORREGIDO) =================
const whiteList = ["http://localhost:5173", "http://localhost:5174"];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || whiteList.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Error de CORS: Origen no permitido por seguridad"));
    }
  },
  credentials: true
}));

// ================= MIDDLEWARES =================
app.use(cookieParser());
app.use(morgan("dev"));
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

// ================= START =================
async function main() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Error al iniciar:", error);
  }
}

main();