import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useSolicitudes } from "../context/SolicitudesContext";

function MisSolicitudes() {

  const {
    solicitudes,
    loading,
    error,
    fetchSolicitudes,
    cambiarEstado
  } = useSolicitudes();

  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  console.log("📦 SOLICITUDES:", solicitudes);

  // 🔹 colores
  const getColor = (estado) => {
    switch (estado) {
      case "pendiente":
        return "#edd776";
      case "contactado":
        return "#6f95a6";
      case "cita agendada":
        return "#548552";
      case "cerrado":
        return "#ba3535";
      default:
        return "#a1aaba";
    }
  };

  // 🔹 label visual
  const formatEstado = (estado) => {
    switch (estado) {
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

  // 🔹 cambio de estado
  const handleChangeEstado = async (id, estado) => {
    try {
      await cambiarEstado(id, estado);
    } catch (err) {
      console.error("Error al cambiar estado:", err);
    }
  };

  // 🔥 PROTECCIÓN TOTAL (evita pantalla negra)
  if (!Array.isArray(solicitudes)) {
    return (
      <Layout>
        <p style={{ color: "#fff" }}>Cargando solicitudes...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <h1 style={styles.title}>Solicitudes</h1>

      {loading && <p style={styles.empty}>Cargando...</p>}
      {error && <p style={styles.error}>{error}</p>}

      {!loading && solicitudes.length === 0 && (
        <p style={styles.empty}>No hay solicitudes</p>
      )}

      <div style={styles.container}>
        {solicitudes.map((s) => (
          <div key={s._id} style={styles.card}>
            
            <div>
              <p style={styles.nombre}>{s.nombre}</p>

              <p style={styles.propiedad}>
                {s.propiedadId?.titulo || "Sin propiedad"}
              </p>

              <p style={styles.mensaje}>
                {s.mensaje || "Sin mensaje"}
              </p>

              {/* 🔥 BOTÓN */}
              <button
                style={styles.btnInfo}
                onClick={() => setSelected(s)}
              >
                Ver información
              </button>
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

              <select
                value={s.estado}
                onChange={(e) =>
                  handleChangeEstado(s._id, e.target.value)
                }
                style={styles.select}
              >
                <option value="pendiente">Pendiente</option>
                <option value="contactado">Contactado</option>
                <option value="cita agendada">Cita agendada</option>
                <option value="cerrado">Cerrado</option>
              </select>

              <p style={styles.fecha}>
                {s.createdAt
                  ? new Date(s.createdAt).toLocaleDateString()
                  : "Sin fecha"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 🔥 MODAL */}
      {selected && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <h2 style={{ marginBottom: "10px" }}>
              Información del cliente
            </h2>

            <p><strong>Nombre:</strong> {selected?.nombre || "N/A"}</p>
            <p><strong>Correo:</strong> {selected?.correo || "N/A"}</p>
            <p><strong>Teléfono:</strong> {selected?.telefono || "N/A"}</p>
            <p><strong>Mensaje:</strong> {selected?.mensaje || "N/A"}</p>

            <div style={styles.actions}>
              {/* 🔥 WHATSAPP (solo si hay teléfono) */}
              {selected?.telefono && (
                <a
                  href={`https://wa.me/52${selected.telefono}`}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.whatsapp}
                >
                  WhatsApp
                </a>
              )}

              {/* 🔥 EMAIL */}
              {selected?.correo && (
                <a
                  href={`mailto:${selected.correo}`}
                  style={styles.email}
                >
                  Email
                </a>
              )}
            </div>

            <button
              style={styles.close}
              onClick={() => setSelected(null)}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  title: {
    color: "#fff",
    marginBottom: "20px"
  },
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "15px"
  },
  card: {
    backgroundColor: "#1f1f1f",
    padding: "20px",
    borderRadius: "14px",
    display: "flex",
    justifyContent: "space-between",
    border: "1px solid #2c2c2c"
  },
  nombre: {
    color: "#fff",
    margin: 0
  },
  propiedad: {
    color: "#9ca3af",
    fontSize: "13px"
  },
  mensaje: {
    color: "#6b7280",
    fontSize: "12px"
  },
  btnInfo: {
    marginTop: "8px",
    fontSize: "12px",
    color: "#38bdf8",
    background: "transparent",
    border: "none",
    cursor: "pointer"
  },
  right: {
    textAlign: "right",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    alignItems: "flex-end"
  },
  estado: {
    padding: "5px 10px",
    borderRadius: "8px",
    fontSize: "11px",
    color: "#000",
    fontWeight: "bold"
  },
  select: {
    backgroundColor: "#111",
    color: "#fff",
    border: "1px solid #333",
    borderRadius: "6px",
    padding: "5px"
  },
  fecha: {
    fontSize: "11px",
    color: "#9ca3af"
  },
  empty: {
    color: "#9ca3af"
  },
  error: {
    color: "red"
  },

  // 🔥 MODAL
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  modal: {
    backgroundColor: "#1f1f1f",
    padding: "20px",
    borderRadius: "12px",
    width: "350px",
    color: "#fff"
  },
  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "15px"
  },
  whatsapp: {
    backgroundColor: "#22c55e",
    padding: "8px",
    borderRadius: "6px",
    color: "#fff",
    textDecoration: "none",
    fontSize: "12px"
  },
  email: {
    backgroundColor: "#485e80",
    padding: "8px",
    borderRadius: "6px",
    color: "#fff",
    textDecoration: "none",
    fontSize: "12px"
  },
  close: {
    marginTop: "15px",
    width: "100%",
    backgroundColor: "#333",
    color: "#fff",
    border: "none",
    padding: "8px",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

export default MisSolicitudes;