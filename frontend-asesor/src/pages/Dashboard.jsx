import { Home, Users, TrendingUp } from "lucide-react";
import Layout from "../components/Layout";
import { useSolicitudes } from "../context/SolicitudesContext";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { solicitudes, loading } = useSolicitudes();
  const { user } = useAuth();

  const normalize = (e) => e?.toLowerCase().trim();

  
  const pendientes = solicitudes.filter(s => normalize(s.estado) === "pendiente").length;
  const contactados = solicitudes.filter(s => normalize(s.estado) === "contactado").length;
  const citas = solicitudes.filter(s => normalize(s.estado) === "cita agendada").length;

 
  const pendientesList = solicitudes
    .filter(s => normalize(s.estado) === "pendiente")
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // 🎨 COLORES SUAVES (FIX VISUAL)
  const getColor = (estado) => {
    switch (normalize(estado)) {
      case "pendiente":
        return "#edd776";
      case "contactado":
        return "#60a5fa";
      case "cita agendada":
        return "#c4b5fd";
      case "cerrado":
        return "#4ade80";
      default:
        return "#9ca3af";
    }
  };

  const formatEstado = (estado) => {
    switch (normalize(estado)) {
      case "pendiente":
        return "Pendiente";
      case "contactado":
        return "Contactado";
      case "cita agendada":
        return "Cita agendada";
      case "cerrado":
        return "Cerrado";
      default:
        return estado;
    }
  };

  return (
    <Layout>

      {/* 🔥 BIENVENIDA */}
      <h1 style={styles.title}>
        Bienvenido, {user?.nombre || "Usuario"}
      </h1>

      {/* 🔥 CARDS */}
      <div style={styles.cards}>
        
        <div style={styles.card}>
          <div>
            <p style={styles.cardTitle}>Pendientes</p>
            <h2 style={styles.number}>{pendientes}</h2>
          </div>
          <div style={styles.iconBox}>
            <TrendingUp color="#655830" />
          </div>
        </div>

        <div style={styles.card}>
          <div>
            <p style={styles.cardTitle}>Contactados</p>
            <h2 style={styles.number}>{contactados}</h2>
          </div>
          <div style={styles.iconBox}>
            <Users color="#495767" />
          </div>
        </div>

        <div style={styles.card}>
          <div>
            <p style={styles.cardTitle}>Citas</p>
            <h2 style={styles.number}>{citas}</h2>
          </div>
          <div style={styles.iconBox}>
            <Home color="#c4b5fd" />
          </div>
        </div>

      </div>

      
      <div style={styles.mainCard}>
        <h2 style={styles.sectionTitle}>Solicitudes Pendientes</h2>

        {loading ? (
          <p style={styles.empty}>Cargando...</p>
        ) : pendientesList.length === 0 ? (
          <p style={styles.empty}>No hay pendientes</p>
        ) : (
          pendientesList.map((s) => (
            <div key={s._id} style={styles.item}>
              <div>
                <p style={styles.nombre}>{s.nombre}</p>
                <p style={styles.propiedad}>
                  {s.propiedadId?.titulo || "Sin propiedad"}
                </p>
                <p style={styles.mensaje}>
                  {s.mensaje || "Sin mensaje"}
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
                    : "Sin fecha"}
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
  title: { color: "#fff", marginBottom: "20px" },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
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

  cardTitle: { color: "#9ca3af", fontSize: "13px" },
  number: { color: "#fff", fontSize: "24px", margin: "5px 0" },

  iconBox: {
    width: "45px",
    height: "45px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#121212",
    border: "1px solid #1f1f1f"
  },

  mainCard: {
    backgroundColor: "#0f0f0f",
    padding: "25px",
    borderRadius: "16px",
    border: "1px solid #1f1f1f"
  },

  sectionTitle: { color: "#fff", marginBottom: "15px" },

  item: {
    display: "flex",
    justifyContent: "space-between",
    borderBottom: "1px solid #1f1f1f",
    padding: "15px 0"
  },

  nombre: { color: "#fff", margin: 0 },
  propiedad: { color: "#9ca3af", fontSize: "13px" },
  mensaje: { color: "#6b7280", fontSize: "12px" },

  right: { textAlign: "right" },

  estado: {
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "11px",
    color: "#111",
    fontWeight: "500",
    opacity: 0.9
  },

  fecha: {
    fontSize: "11px",
    color: "#9ca3af",
    marginTop: "5px"
  },

  empty: { color: "#9ca3af" }
};

export default Dashboard;