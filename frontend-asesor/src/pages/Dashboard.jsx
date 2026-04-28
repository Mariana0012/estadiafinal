import { Home, Users, TrendingUp, CheckCircle } from "lucide-react";
import Layout from "../components/Layout";
import { useSolicitudes } from "../context/SolicitudesContext";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { solicitudes, loading } = useSolicitudes();
  const { user } = useAuth();

  // Función de normalización para evitar errores por mayúsculas o espacios
  const normalize = (e) => String(e || "").toLowerCase().trim();

  // 🔥 FILTROS SINCRONIZADOS CON EL BACKEND
  const nuevos = solicitudes.filter(s => normalize(s.estado) === "nuevo").length;
  const contactados = solicitudes.filter(s => normalize(s.estado) === "contactado").length;
  const visitas = solicitudes.filter(s => normalize(s.estado) === "visita").length;

  // Lista de pendientes (Estado "nuevo") ordenada por fecha
  const nuevasSolicitudes = solicitudes
    .filter(s => normalize(s.estado) === "nuevo")
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // 🎨 CONFIGURACIÓN DE COLORES
  const getColor = (estado) => {
    switch (normalize(estado)) {
      case "nuevo":
        return "#edd776"; // Amarillo suave
      case "contactado":
        return "#60a5fa"; // Azul
      case "visita":
        return "#c4b5fd"; // Morado
      case "cerrado":
        return "#4ade80"; // Verde
      default:
        return "#9ca3af"; // Gris
    }
  };

  const formatEstado = (estado) => {
    switch (normalize(estado)) {
      case "nuevo": return "Nuevo";
      case "contactado": return "Contactado";
      case "visita": return "Visita";
      case "cerrado": return "Cerrado";
      default: return estado;
    }
  };

  return (
    <Layout>
      {/* 🔥 BIENVENIDA */}
      <h1 style={styles.title}>
        Bienvenido, {user?.nombre || "Usuario"}
      </h1>

      {/* 🔥 CARDS DE ESTADÍSTICAS */}
      <div style={styles.cards}>
        
        <div style={styles.card}>
          <div>
            <p style={styles.cardTitle}>Nuevas</p>
            <h2 style={styles.number}>{nuevos}</h2>
          </div>
          <div style={styles.iconBox}>
            <TrendingUp color="#edd776" size={20} />
          </div>
        </div>

        <div style={styles.card}>
          <div>
            <p style={styles.cardTitle}>Contactados</p>
            <h2 style={styles.number}>{contactados}</h2>
          </div>
          <div style={styles.iconBox}>
            <Users color="#60a5fa" size={20} />
          </div>
        </div>

        <div style={styles.card}>
          <div>
            <p style={styles.cardTitle}>Visitas</p>
            <h2 style={styles.number}>{visitas}</h2>
          </div>
          <div style={styles.iconBox}>
            <Home color="#c4b5fd" size={20} />
          </div>
        </div>

      </div>

      {/* 🔥 TABLA / LISTA DE SOLICITUDES NUEVAS */}
      <div style={styles.mainCard}>
        <h2 style={styles.sectionTitle}>Solicitudes Recientes</h2>

        {loading ? (
          <p style={styles.empty}>Cargando datos...</p>
        ) : nuevasSolicitudes.length === 0 ? (
          <p style={styles.empty}>No hay solicitudes nuevas por atender</p>
        ) : (
          nuevasSolicitudes.map((s) => (
            <div key={s._id} style={styles.item}>
              <div>
                <p style={styles.nombre}>{s.nombre}</p>
                <p style={styles.propiedad}>
                  {s.propiedadId?.titulo || "Sin propiedad vinculada"}
                </p>
                <p style={styles.mensaje}>
                  {s.mensaje || "Sin mensaje adicional"}
                </p>
              </div>

              <div style={styles.right}>
                <span
                  style={{
                    ...styles.estado,
                    backgroundColor: getColor(s.estado),
                  }}
                >
                  {formatEstado(s.estado)}
                </span>

                <p style={styles.fecha}>
                  {s.createdAt
                    ? new Date(s.createdAt).toLocaleDateString()
                    : "---"}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}

const styles = {
  title: { color: "#fff", marginBottom: "20px", fontSize: "24px" },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "25px"
  },

  card: {
    backgroundColor: "#0f0f0f",
    padding: "20px",
    borderRadius: "14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid #1f1f1f"
  },

  cardTitle: { color: "#9ca3af", fontSize: "13px", margin: 0 },
  number: { color: "#fff", fontSize: "28px", margin: "5px 0", fontWeight: "bold" },

  iconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#161616",
    border: "1px solid #262626"
  },

  mainCard: {
    backgroundColor: "#0f0f0f",
    padding: "25px",
    borderRadius: "16px",
    border: "1px solid #1f1f1f"
  },

  sectionTitle: { color: "#fff", marginBottom: "20px", fontSize: "18px" },

  item: {
    display: "flex",
    justifyContent: "space-between",
    borderBottom: "1px solid #1a1a1a",
    padding: "15px 0"
  },

  nombre: { color: "#fff", margin: "0 0 4px 0", fontWeight: "500" },
  propiedad: { color: "#9ca3af", fontSize: "13px", marginBottom: "4px" },
  mensaje: { color: "#52525b", fontSize: "12px", fontStyle: "italic" },

  right: { textAlign: "right", display: "flex", flexDirection: "column", justifyContent: "center" },

  estado: {
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    color: "#000",
    fontWeight: "bold",
    display: "inline-block"
  },

  fecha: {
    fontSize: "11px",
    color: "#71717a",
    marginTop: "8px"
  },

  empty: { color: "#71717a", textAlign: "center", padding: "20px" }
};

export default Dashboard;