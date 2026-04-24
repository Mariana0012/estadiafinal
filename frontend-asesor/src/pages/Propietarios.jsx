import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { usePropietarios } from "../context/PropietariosContext"; // Asegúrate que la ruta sea correcta

const Input = ({ name, value, onChange, placeholder, type = "text" }) => (
  <input
    name={name}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    type={type}
    style={styles.input}
  />
);

function Propietarios() {
  // Extraemos todo del Context
  const { 
    propietarios, 
    getPropietarios, 
    createPropietario, 
    updatePropietario, 
    deletePropietario 
  } = usePropietarios();

  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "" });
  const [editandoId, setEditandoId] = useState(null);
  const [propietarioSeleccionado, setPropietarioSeleccionado] = useState(null);

  // Cargar datos al inicio usando el context
  useEffect(() => {
    getPropietarios();
  }, []);

  // Actualizar el modal si los datos en la lista cambian (por el context)
  useEffect(() => {
    if (propietarioSeleccionado) {
      const actualizado = propietarios.find(p => p._id === propietarioSeleccionado._id);
      if (actualizado) setPropietarioSeleccionado(actualizado);
    }
  }, [propietarios]);

  const normalizeText = (text) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === "correo" ? value : normalizeText(value)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre) return;
    try {
      await createPropietario(form);
      setForm({ nombre: "", correo: "", telefono: "" });
    } catch (error) {
      console.error("Error al crear:", error);
    }
  };

  const iniciarEdicion = (p) => {
    setEditandoId(p._id);
    setForm({
      nombre: p.nombre || "",
      correo: p.correo || "",
      telefono: p.telefono || ""
    });
    setPropietarioSeleccionado(null);
  };

  const guardarEdicion = async () => {
    try {
      await updatePropietario(editandoId, form);
      setEditandoId(null);
      setForm({ nombre: "", correo: "", telefono: "" });
    } catch (error) {
      console.error("Error al actualizar:", error);
    }
  };

  // 🔥 FUNCIÓN USANDO EL CONTEXT
  const desactivar = async (id) => {
    if(!window.confirm("¿Confirmar cambio de estado?")) return;
    
    // Llamamos a la función del context que ya maneja el estado global
    const res = await deletePropietario(id);
    
    if (!res.ok) {
      alert(res.message || "Error al cambiar el estado");
    }
    // No hace falta setear PropietarioSeleccionado aquí porque el useEffect 
    // de arriba lo detecta cuando el context cambia
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.formContainer}>
          <h2 style={styles.header}>Gestión de Propietarios</h2>

          <div style={styles.grid}>
            <div style={styles.column}>
              <div style={styles.section}>
                <h3 style={styles.title}>{editandoId ? "Editar registro" : "Nuevo registro"}</h3>
                <form onSubmit={editandoId ? (e) => e.preventDefault() : handleSubmit}>
                  <Input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre completo" />
                  <Input name="correo" value={form.correo} onChange={handleChange} placeholder="Correo electrónico" type="email" />
                  <Input name="telefono" value={form.telefono} onChange={handleChange} placeholder="Teléfono de contacto" />

                  {editandoId ? (
                    <div style={{display: 'flex', gap: '10px'}}>
                        <button type="button" onClick={guardarEdicion} style={styles.btn}>Guardar</button>
                        <button type="button" onClick={() => {setEditandoId(null); setForm({nombre:"", correo:"", telefono:""})}} style={{...styles.btn, background: '#333', color: '#fff'}}>Cancelar</button>
                    </div>
                  ) : (
                    <button type="submit" style={styles.btn}>Agregar Propietario</button>
                  )}
                </form>
              </div>
            </div>

            <div style={styles.column}>
              <div style={styles.section}>
                <h3 style={styles.title}>Directorio</h3>
                <div style={styles.list}>
                  {propietarios.length === 0 && <p style={{ color: "#666" }}>No hay registros</p>}
                  {propietarios.map((p) => (
                    <div key={p._id} style={styles.cardSimple}>
                      <span style={styles.name}>{p.nombre}</span>
                      <button onClick={() => setPropietarioSeleccionado(p)} style={styles.detailsBtn}>Ver detalles</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {propietarioSeleccionado && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
              <div style={styles.modalHeader}>
                <h3>Información del Propietario</h3>
                <button onClick={() => setPropietarioSeleccionado(null)} style={styles.closeBtn}>✕</button>
              </div>
              
              <div style={styles.modalBody}>
                <div style={styles.infoRow}><strong>Nombre:</strong> <span>{propietarioSeleccionado.nombre}</span></div>
                <div style={styles.infoRow}><strong>Correo:</strong> <span>{propietarioSeleccionado.correo}</span></div>
                <div style={styles.infoRow}><strong>Teléfono:</strong> <span>{propietarioSeleccionado.telefono}</span></div>
                <div style={styles.infoRow}><strong>Asesor:</strong> <span>{propietarioSeleccionado.asesorAsignado?.nombre || "No asignado"}</span></div>
                <div style={styles.infoRow}><strong>Propiedades:</strong> <span>{propietarioSeleccionado.propiedades?.length || 0} registradas</span></div>
                <div style={styles.infoRow}><strong>Fecha Alta:</strong> <span>{new Date(propietarioSeleccionado.createdAt).toLocaleDateString()}</span></div>
                
                <div style={styles.infoRow}>
                    <strong>Estado:</strong> 
                    <span style={{color: propietarioSeleccionado.estado === 'activo' ? '#00ff88' : '#ff5555', fontWeight: 'bold'}}>
                        {propietarioSeleccionado.estado.toUpperCase()}
                    </span>
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button onClick={() => iniciarEdicion(propietarioSeleccionado)} style={styles.actionBtn}>Editar datos</button>
                <button 
                  onClick={() => desactivar(propietarioSeleccionado._id)} 
                  style={{
                    ...styles.deleteBtn, 
                    color: propietarioSeleccionado.estado === 'activo' ? '#ff5555' : '#00ff88',
                    borderColor: propietarioSeleccionado.estado === 'activo' ? '#ff5555' : '#00ff88'
                  }}
                >
                    {propietarioSeleccionado.estado === 'activo' ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

// Estilos se mantienen igual
const styles = {
  container: { background: "#000", minHeight: "100vh", padding: 20 },
  formContainer: { background: "#0d0d0d", padding: 25, borderRadius: 12, maxWidth: 1100, width: "100%", margin: "auto", color: "#fff", border: "1px solid #1a1a1a" },
  header: { marginBottom: 20, fontSize: "24px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 },
  column: { display: "flex", flexDirection: "column", gap: 20 },
  section: { background: "#0a0a0a", padding: 20, borderRadius: 8, border: "1px solid #222" },
  title: { marginBottom: 15, fontSize: 14, color: "#888", textTransform: 'uppercase', letterSpacing: '1px' },
  input: { width: "100%", padding: "12px", background: "#000", color: "#fff", border: "1px solid #222", borderRadius: 6, marginBottom: "12px" },
  btn: { width: "100%", padding: 12, background: "#fff", color: "#000", borderRadius: 8, fontWeight: "bold", border: "none", cursor: "pointer" },
  list: { display: "flex", flexDirection: "column", gap: 8 },
  cardSimple: { background: "#111", padding: "12px 15px", borderRadius: 8, border: "1px solid #222", display: "flex", justifyContent: "space-between", alignItems: "center" },
  name: { fontSize: 14, fontWeight: "500" },
  detailsBtn: { background: "transparent", color: "#aaa", border: "1px solid #333", padding: "5px 12px", borderRadius: 4, cursor: "pointer", fontSize: 12 },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modalContent: { background: '#111', width: '90%', maxWidth: '450px', padding: '25px', borderRadius: '12px', border: '1px solid #333' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #222', paddingBottom: '15px', marginBottom: '20px' },
  closeBtn: { background: 'none', border: 'none', color: '#888', fontSize: '20px', cursor: 'pointer' },
  modalBody: { display: 'flex', flexDirection: 'column', gap: '12px' },
  infoRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px', borderBottom: '1px solid #1a1a1a', paddingBottom: '8px' },
  modalFooter: { marginTop: '25px', display: 'flex', gap: '10px' },
  actionBtn: { flex: 1, background: '#222', color: '#fff', border: '1px solid #444', padding: '10px', borderRadius: '6px', cursor: 'pointer' },
  deleteBtn: { flex: 1, background: '#1a1a1a', border: '1px solid #444', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }
};

export default Propietarios;