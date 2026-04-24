import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useSolicitudes } from "../context/SolicitudesContext";

function Seguimiento() {
  const { solicitudes, fetchSolicitudes, agregarSeguimiento } = useSolicitudes();

  // Control del Modal y Formulario
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    tipo: "visita",
    nota: "",
    fechaProxima: "",
    descripcionProxima: ""
  });

  useEffect(() => {
    fetchSolicitudes();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedId || !form.tipo || !form.nota) {
      alert("Completa los campos obligatorios");
      return;
    }

    setLoading(true);
    try {
      await agregarSeguimiento(selectedId, {
        tipo: form.tipo,
        nota: form.nota,
        proximaAccion: form.fechaProxima 
          ? { fecha: form.fechaProxima, descripcion: form.descripcionProxima }
          : null
      });

      alert("Seguimiento guardado");
      setIsModalOpen(false); // Cerramos el modal
      setForm({ tipo: "visita", nota: "", fechaProxima: "", descripcionProxima: "" });
      setSelectedId(""); 
    } catch (error) {
      alert("Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  // Mapeo de todos los seguimientos para la lista principal
  const todosLosSeguimientos = solicitudes.flatMap(s => 
    (s.seguimiento || []).map(seg => ({
      ...seg,
      clienteNombre: s.nombre,
      propiedadTitulo: s.propiedadId?.titulo,
    }))
  ).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

  const selectedSolicitud = solicitudes.find(s => s._id === selectedId);

  return (
    <Layout>
      <div style={styles.container}>
        
        {/* HEADER CON BOTÓN SUPERIOR DERECHO */}
        <div style={styles.header}>
          <h1 style={styles.title}>Historial de Seguimientos</h1>
          <button 
            style={styles.addButton} 
            onClick={() => setIsModalOpen(true)}
          >
            + Añadir Seguimiento
          </button>
        </div>

        {/* LISTA DE SEGUIMIENTOS (DASHBOARD) */}
        <div style={styles.listContainer}>
          {todosLosSeguimientos.length === 0 ? (
            <p style={styles.emptyText}>No hay interacciones registradas aún.</p>
          ) : (
            todosLosSeguimientos.map((seg, i) => (
              <div key={i} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.clientLabel}>{seg.clienteNombre}</span>
                  <span style={styles.dateLabel}>{new Date(seg.fecha).toLocaleDateString()}</span>
                </div>
                <p style={styles.propiedadSub}>{seg.propiedadTitulo || "Propiedad no especificada"}</p>
                <p style={styles.comentarioText}>{seg.comentario}</p>
              </div>
            ))
          )}
        </div>

        {/* VENTANA MODAL */}
        {isModalOpen && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
              <div style={styles.modalHeader}>
                <h2 style={{ margin: 0, fontSize: '20px' }}>Nuevo Registro</h2>
                <button 
                  onClick={() => setIsModalOpen(false)} 
                  style={styles.closeButton}
                >✕</button>
              </div>

              <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.group}>
                  <label style={styles.label}>Prospecto / Cliente</label>
                  <select
                    style={styles.input}
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                    required
                  >
                    <option value="">Seleccionar de la lista...</option>
                    {solicitudes.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.nombre} ({s.propiedadId?.titulo || 'Sin título'})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.group}>
                  <label style={styles.label}>Tipo de contacto</label>
                  <select name="tipo" value={form.tipo} onChange={handleChange} style={styles.input}>
                    <option value="visita">Visita</option>
                    <option value="llamada">Llamada</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="nota">Nota Directa</option>
                  </select>
                </div>

                <div style={styles.group}>
                  <label style={styles.label}>Detalles de la conversación</label>
                  <textarea
                    name="nota"
                    placeholder="Escribe aquí los puntos clave..."
                    value={form.nota}
                    onChange={handleChange}
                    style={{ ...styles.input, minHeight: '100px', resize: 'none' }}
                    required
                  />
                </div>

                <div style={styles.modalFooter}>
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    style={styles.cancelBtn}
                  >
                    Cancelar
                  </button>
                  <button type="submit" style={styles.saveBtn} disabled={loading}>
                    {loading ? "Guardando..." : "Guardar Registro"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

const styles = {
  container: { background: "#000", minHeight: "100vh", padding: "40px", color: "#fff", fontFamily: "sans-serif" },
  header: { 
    display: "flex", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: "40px",
    borderBottom: "1px solid #222",
    paddingBottom: "20px"
  },
  title: { fontSize: "26px", fontWeight: "bold", margin: 0 },
  addButton: { 
    padding: "10px 20px", 
    background: "#fff", 
    color: "#000", 
    border: "none", 
    borderRadius: "4px", 
    cursor: "pointer", 
    fontWeight: "bold",
    fontSize: "14px"
  },
  
  // Estilos de la Lista
  listContainer: { display: "flex", flexDirection: "column", gap: "16px" },
  card: { 
    background: "#0a0a0a", 
    padding: "20px", 
    borderRadius: "8px", 
    border: "1px solid #1a1a1a",
  },
  cardHeader: { display: "flex", justifyContent: "space-between", marginBottom: "4px" },
  clientLabel: { fontWeight: "bold", fontSize: "17px", color: "#fff" },
  dateLabel: { fontSize: "12px", color: "#555" },
  propiedadSub: { fontSize: "13px", color: "#888", marginBottom: "12px" },
  comentarioText: { fontSize: "14px", lineHeight: "1.6", color: "#ccc" },
  emptyText: { textAlign: 'center', color: '#444', marginTop: '50px' },

  // Estilos del MODAL
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.85)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    backdropFilter: "blur(4px)"
  },
  modalContent: {
    background: "#111",
    width: "100%",
    maxWidth: "500px",
    borderRadius: "12px",
    border: "1px solid #333",
    padding: "25px",
    position: "relative",
    boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    color: "#fff"
  },
  closeButton: {
    background: "none",
    border: "none",
    color: "#888",
    fontSize: "20px",
    cursor: "pointer"
  },
  form: { display: "flex", flexDirection: "column", gap: "20px" },
  group: { display: "flex", flexDirection: "column", gap: "8px" },
  label: { fontSize: "13px", color: "#aaa", fontWeight: "500" },
  input: { 
    padding: "12px", 
    background: "#000", 
    border: "1px solid #333", 
    color: "#fff", 
    borderRadius: "6px",
    outline: "none"
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "10px"
  },
  cancelBtn: {
    padding: "10px 18px",
    background: "transparent",
    color: "#888",
    border: "1px solid #333",
    borderRadius: "4px",
    cursor: "pointer"
  },
  saveBtn: {
    padding: "10px 22px",
    background: "#fff",
    color: "#000",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "bold"
  }
};

export default Seguimiento;