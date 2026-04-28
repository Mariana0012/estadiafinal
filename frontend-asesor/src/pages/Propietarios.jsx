import { useEffect, useState, useMemo } from "react";
import Layout from "../components/Layout";
import { usePropietarios } from "../context/PropietariosContext";
import Swal from "sweetalert2";
import { 
  Search, Plus, Pencil, RefreshCw, Trash2, ArchiveRestore, User 
} from "lucide-react";

// Formateador de teléfono: 123 456 7890
const formatPhone = (val) => {
  if (!val) return "Sin teléfono";
  const num = val.replace(/\D/g, "");
  const match = num.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) return `${match[1]} ${match[2]} ${match[3]}`;
  return val;
};

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export default function Propietarios() {
  const {
    propietarios, loading, getPropietarios, createPropietario,
    updatePropietario, toggleEstado, archivar, restaurar
  } = usePropietarios();

  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "" });
  const [editId, setEditId] = useState(null);
  const [tab, setTab] = useState("activos");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const runSearch = useMemo(() => debounce((val) => setDebouncedSearch(val), 500), []);

  useEffect(() => { runSearch(search); }, [search]);

  // ================= LÓGICA DE BÚSQUEDA GLOBAL =================
  useEffect(() => {
    const params = { page, q: debouncedSearch };

    if (debouncedSearch.length > 0) {
      // Búsqueda Global: Ignora pestaña, trae todo (incluido archivados)
      params.incluirEliminados = "true";
    } else {
      // Filtrado por Pestaña normal
      if (tab === "archivados") {
        params.incluirEliminados = "true";
      } else {
        params.estado = tab === "activos" ? "activo" : "inactivo";
        params.incluirEliminados = "false";
      }
    }
    getPropietarios(params);
  }, [tab, debouncedSearch, page]);

  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    background: '#111',
    color: '#fff',
    iconColor: '#fff',
  });

  // ================= MANEJADORES DE ACCIONES =================

  const handleToggle = async (id) => {
    const res = await toggleEstado(id);
    if (res?.ok) {
      Toast.fire({ icon: 'success', title: 'Estado actualizado' });
      // Si no estamos buscando, refrescamos para que el registro se mueva de pestaña si es necesario
      if (!debouncedSearch) {
        getPropietarios({ 
          page, 
          estado: tab === "activos" ? "activo" : "inactivo",
          incluirEliminados: tab === "archivados" ? "true" : "false" 
        });
      }
    } else {
      Toast.fire({ icon: 'error', title: 'Error al cambiar estado' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.correo) {
      return Toast.fire({ icon: 'error', title: 'Nombre y Correo obligatorios' });
    }

    try {
      let res;
      if (editId) {
        res = await updatePropietario(editId, form);
      } else {
        res = await createPropietario(form);
      }

      if (res?.ok) {
        Toast.fire({ icon: 'success', title: editId ? 'Actualizado' : 'Registrado con éxito' });
        setForm({ nombre: "", correo: "", telefono: "" });
        setEditId(null);
        if (!editId) getPropietarios({ page: 1 });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Registro Duplicado',
          text: res?.message || 'Ese propietario ya existe',
          background: '#0a0a0a',
          color: '#fff',
          confirmButtonColor: '#fff',
          confirmButtonText: '<span style="color:black">Cerrar</span>'
        });
      }
    } catch (err) {
      Toast.fire({ icon: 'error', title: 'Error de servidor' });
    }
  };

  const confirmAction = async (msg, fn) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: msg,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#fff',
      cancelButtonColor: '#111',
      confirmButtonText: '<span style="color:black">Confirmar</span>',
      cancelButtonText: 'Cancelar',
      background: '#0a0a0a',
      color: '#fff'
    });
    if (result.isConfirmed) fn();
  };

  return (
    <Layout>
      <div style={styles.container}>
        
        {/* HEADER */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Propietarios</h1>
            <p style={styles.subtitle}>Gestión integral de dueños y contactos</p>
          </div>
          <div style={styles.searchWrapper}>
            <Search size={18} color="#555" style={styles.searchIcon} />
            <input
              placeholder="Buscar nombre (Global)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.search}
            />
          </div>
        </div>

        {/* TABS */}
        <div style={styles.tabs}>
          {["activos", "inactivos", "archivados"].map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(1); setSearch(""); }}
              style={{
                ...styles.tab,
                color: tab === t ? "#fff" : "#555",
                borderBottom: tab === t ? "2px solid #fff" : "2px solid transparent",
              }}
            >
              {t.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={styles.mainGrid}>
          {/* FORMULARIO */}
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <Plus size={16} color="#fff" />
              <span>{editId ? "Modificar Datos" : "Crear Nuevo"}</span>
            </div>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nombre</label>
                <input
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  style={styles.input}
                  placeholder="Ej. Juan Pérez"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email</label>
                <input
                  value={form.correo}
                  onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  style={styles.input}
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Teléfono</label>
                <input
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  style={styles.input}
                  placeholder="10 dígitos"
                  maxLength={10}
                />
              </div>

              <button style={styles.btnMain}>
                {editId ? "ACTUALIZAR" : "GUARDAR PROPIETARIO"}
              </button>
              {editId && (
                <button 
                  type="button" 
                  onClick={() => { setEditId(null); setForm({ nombre: "", correo: "", telefono: "" }); }}
                  style={styles.btnGhost}
                >
                  DESCARCARTAR CAMBIOS
                </button>
              )}
            </form>
          </div>

          {/* LISTADO */}
          <div style={styles.card}>
            <div style={styles.tableHead}>
              <span>INFO PERSONAL</span>
              <span>ESTADO</span>
              <span style={{ textAlign: "right" }}>ACCIONES</span>
            </div>

            {loading ? (
              <div style={styles.msg}>Cargando datos...</div>
            ) : propietarios.length === 0 ? (
              <div style={styles.msg}>No hay registros para mostrar.</div>
            ) : (
              propietarios.map((p) => (
                <div key={p._id} style={styles.row}>
                  <div style={styles.userInfo}>
                    <div style={styles.avatar}><User size={14} color="#fff"/></div>
                    <div>
                      <div style={styles.userName}>{p.nombre}</div>
                      <div style={styles.userMeta}>
                        {p.correo} <span style={{color: '#222'}}>|</span> {formatPhone(p.telefono)}
                      </div>
                    </div>
                  </div>

                  <div>
                    <span style={{
                      ...styles.dot,
                      background: p.eliminado ? "#555" : (p.estado === "activo" ? "#2ecc71" : "#e74c3c"),
                      boxShadow: p.eliminado ? "none" : `0 0 10px ${p.estado === "activo" ? "rgba(46,204,113,0.3)" : "rgba(231,76,60,0.3)"}`
                    }} />
                    <span style={{
                      ...styles.statusText,
                      color: p.eliminado ? "#555" : (p.estado === "activo" ? "#2ecc71" : "#e74c3c")
                    }}>
                      {p.eliminado ? "Archivado" : p.estado}
                    </span>
                  </div>

                  <div style={styles.actions}>
                    <button style={styles.iconBtn} onClick={() => { setEditId(p._id); setForm(p); }}>
                      <Pencil size={14} color="#fff" strokeWidth={2.5} />
                    </button>
                    <button style={styles.iconBtn} onClick={() => handleToggle(p._id)}>
                      <RefreshCw size={14} color="#fff" strokeWidth={2.5} />
                    </button>
                    {p.eliminado ? (
                      <button style={styles.iconBtn} onClick={() => restaurar(p._id)}>
                        <ArchiveRestore size={14} color="#fff" strokeWidth={2.5} />
                      </button>
                    ) : (
                      <button style={styles.iconBtn} onClick={() => confirmAction("El registro irá a archivados", () => archivar(p._id))}>
                        <Trash2 size={14} color="#fff" strokeWidth={2.5} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}

            <div style={styles.footer}>
              <button disabled={page === 1} onClick={() => setPage(page - 1)} style={styles.pageArrow}>Anterior</button>
              <span style={styles.pageText}>Pág {page}</span>
              <button disabled={propietarios.length < 10} onClick={() => setPage(page + 1)} style={styles.pageArrow}>Siguiente</button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  container: { padding: "40px 30px", background: "#000", color: "#fff", minHeight: "100vh", fontFamily: "'Inter', sans-serif" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 35 },
  title: { fontSize: 28, fontWeight: "900", letterSpacing: "-1.5px", margin: 0 },
  subtitle: { color: "#444", fontSize: 13, marginTop: 4 },
  searchWrapper: { position: "relative", display: "flex", alignItems: "center" },
  searchIcon: { position: "absolute", left: 15 },
  search: { padding: "12px 15px 12px 45px", width: 300, background: "#0a0a0a", border: "1px solid #1a1a1a", color: "#fff", borderRadius: "12px", fontSize: 13, outline: "none" },
  
  tabs: { display: "flex", gap: 30, borderBottom: "1px solid #111", marginBottom: 35 },
  tab: { padding: "12px 5px", background: "none", border: "none", cursor: "pointer", fontSize: 11, fontWeight: "800", letterSpacing: "1px" },
  
  mainGrid: { display: "grid", gridTemplateColumns: "340px 1fr", gap: 30 },
  card: { background: "#060606", borderRadius: "16px", border: "1px solid #111", overflow: "hidden" },
  cardHeader: { padding: "18px 20px", borderBottom: "1px solid #111", display: "flex", alignItems: "center", gap: 10, fontSize: 12, fontWeight: "700" },
  
  form: { padding: 25 },
  inputGroup: { marginBottom: 20 },
  label: { display: "block", fontSize: 10, color: "#666", fontWeight: "800", marginBottom: 8, textTransform: "uppercase" },
  input: { width: "100%", padding: "12px", background: "#000", border: "1px solid #222", color: "#fff", borderRadius: "8px", fontSize: 14, outline: "none" },
  btnMain: { width: "100%", padding: "14px", background: "#fff", color: "#000", border: "none", fontWeight: "900", borderRadius: "8px", cursor: "pointer", fontSize: 12 },
  btnGhost: { width: "100%", padding: "10px", background: "transparent", color: "#555", border: "none", cursor: "pointer", fontSize: 11, marginTop: 8 },
  
  tableHead: { display: "grid", gridTemplateColumns: "2.2fr 1fr 1fr", padding: "15px 25px", background: "#090909", fontSize: 10, color: "#444", fontWeight: "900", letterSpacing: "1.2px" },
  row: { display: "grid", gridTemplateColumns: "2.2fr 1fr 1fr", padding: "20px 25px", borderTop: "1px solid #0f0f0f", alignItems: "center" },
  userInfo: { display: "flex", alignItems: "center", gap: 15 },
  avatar: { width: 36, height: 36, background: "#111", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #1a1a1a" },
  userName: { fontSize: 14, fontWeight: "700" },
  userMeta: { fontSize: 11, color: "#444", marginTop: 3 },
  
  dot: { width: 7, height: 7, borderRadius: "50%", display: "inline-block", marginRight: 10 },
  statusText: { fontSize: 10, fontWeight: "800", textTransform: "uppercase" },
  
  actions: { display: "flex", gap: 10, justifyContent: "flex-end" },
  iconBtn: { background: "#111", border: "1px solid #222", width: 34, height: 34, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  
  footer: { padding: "15px 25px", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 20, background: "#040404" },
  pageArrow: { background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 12 },
  pageText: { fontSize: 11, color: "#222", fontWeight: "700" },
  msg: { padding: 50, textAlign: "center", color: "#333", fontSize: 14 }
};