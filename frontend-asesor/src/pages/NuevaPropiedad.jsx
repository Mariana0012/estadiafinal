import { useState, useEffect, useMemo } from "react"; // Importamos useMemo
import { useNavigate } from "react-router-dom";
import { usePropiedades } from "../context/PropiedadesContext";
import { usePropietarios } from "../context/PropietariosContext";
import Layout from "../components/Layout";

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

function NuevaPropiedad() {
  const { createPropiedad } = usePropiedades();
  const { propietarios, getPropietarios } = usePropietarios();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    titulo: "", descripcion: "", tipo: "casa", precio: "",
    calle: "", numero: "", colonia: "", fraccionamiento: "",
    codigoPostal: "", ciudad: "Durango", estado: "Durango",
    linkMaps: "", recamaras: "", banos: "", estacionamientos: "",
    metrosTerreno: "", metrosConstruccion: "", amenidades: [],
    creditos: [], caracteristicasPersonalizadas: [], propietarioId: ""
  });

  const [searchProp, setSearchProp] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [imagenes, setImagenes] = useState([]);
  const [preview, setPreview] = useState([]);
  const [principal, setPrincipal] = useState(0);
  const [amenidadInput, setAmenidadInput] = useState("");
  const [alertConfig, setAlertConfig] = useState({ show: false, msg: "" });

  useEffect(() => {
    getPropietarios();
  }, []);

  useEffect(() => {
    return () => preview.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  // --- LÓGICA PARA ELIMINAR DUPLICADOS ---
  const propietariosUnicos = useMemo(() => {
    // Usamos un Map para asegurar que solo exista un registro por cada _id
    const cache = new Map();
    propietarios.forEach((p) => {
      if (p._id && !cache.has(p._id)) {
        cache.set(p._id, p);
      }
    });
    return Array.from(cache.values());
  }, [propietarios]);

  const propietariosFiltrados = propietariosUnicos.filter((p) =>
    `${p.nombre} ${p.telefono || ""}`
      .toLowerCase()
      .includes(searchProp.toLowerCase())
  );
  // ---------------------------------------

  const showAlert = (msg) => setAlertConfig({ show: true, msg });
  const closeAlert = () => setAlertConfig({ show: false, msg: "" });

  const normalizeText = (text) => {
    if (!text) return "";
    const lower = text.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "precio") {
      const num = value.replace(/\D/g, "");
      setForm({ ...form, precio: num.replace(/\B(?=(\d{3})+(?!\d))/g, ",") });
      return;
    }
    if (["codigoPostal", "linkMaps", "numero", "tipo"].includes(name)) {
      setForm({ ...form, [name]: value });
      return;
    }
    if (["recamaras", "banos", "estacionamientos", "metrosTerreno", "metrosConstruccion"].includes(name)) {
      setForm({ ...form, [name]: value.replace(/\D/g, "") });
      return;
    }
    setForm({ ...form, [name]: normalizeText(value) });
  };

  const agregarAmenidad = () => {
    if (!amenidadInput.trim()) return;
    const nueva = normalizeText(amenidadInput.trim());
    if (form.amenidades.includes(nueva)) return;
    setForm({ ...form, amenidades: [...form.amenidades, nueva] });
    setAmenidadInput("");
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + imagenes.length > 15) return showAlert("Máximo 15 imágenes");
    const nuevasURLs = files.map((f) => URL.createObjectURL(f));
    setImagenes((prev) => [...prev, ...files]);
    setPreview((prev) => [...prev, ...nuevasURLs]);
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(preview[index]);
    setImagenes(imagenes.filter((_, i) => i !== index));
    setPreview(preview.filter((_, i) => i !== index));
    if (principal === index) setPrincipal(0);
    else if (index < principal) setPrincipal(principal - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.propietarioId) return showAlert("Debes asignar un propietario");
    if (!form.titulo || !form.descripcion || !form.precio) return showAlert("Campos obligatorios incompletos");

    const tieneUbicacion = [form.calle, form.colonia, form.fraccionamiento, form.codigoPostal, form.linkMaps].some(v => v && v.trim() !== "");
    if (!tieneUbicacion) return showAlert("Ingresa al menos un dato de ubicación");

    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      const value = form[key];
      if (["amenidades", "creditos", "caracteristicasPersonalizadas"].includes(key)) {
        if (value.length > 0) formData.append(key, JSON.stringify(value));
        return;
      }
      if (value !== "" && value !== null) formData.append(key, value);
    });

    const imgs = [...imagenes];
    if (imgs.length > 0) {
      const [main] = imgs.splice(principal, 1);
      imgs.unshift(main);
    }
    imgs.forEach((img) => formData.append("imagenes", img));

    try {
      await createPropiedad(formData);
      navigate("/propiedades");
    } catch (err) {
      showAlert(err.msg || "Error al crear propiedad");
    }
  };

  return (
    <Layout>
      {alertConfig.show && (
        <div style={styles.alertOverlay}>
          <div style={styles.alertBox}>
            <p style={{ marginBottom: 20 }}>{alertConfig.msg}</p>
            <button onClick={closeAlert} style={styles.alertBtn}>Aceptar</button>
          </div>
        </div>
      )}

      <div style={styles.container}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.header}>Nueva Propiedad</h2>
          <div style={styles.grid}>
            <div style={styles.column}>
              <div style={styles.section}>
                <h3 style={styles.title}>Datos generales</h3>
                <div style={{ position: "relative" }}>
                  <input
                    value={searchProp}
                    onChange={(e) => { setSearchProp(e.target.value); setShowDropdown(true); }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Buscar propietario..."
                    style={styles.input}
                  />
                  {showDropdown && (
                    <div style={styles.dropdown}>
                      {propietariosFiltrados.length === 0 && <div style={styles.noResults}>Sin resultados</div>}
                      {propietariosFiltrados.map((p) => (
                        <div key={p._id} style={styles.option} onClick={() => {
                          setForm({ ...form, propietarioId: p._id });
                          setSearchProp(`${p.nombre} - ${p.telefono || ""}`);
                          setShowDropdown(false);
                        }}>
                          <div style={{ fontWeight: "600" }}>{p.nombre}</div>
                          <div style={{ fontSize: 12, color: "#aaa" }}>{p.telefono || "Sin teléfono"}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Input name="titulo" value={form.titulo} onChange={handleChange} placeholder="Título" />
                <Input name="descripcion" value={form.descripcion} onChange={handleChange} placeholder="Descripción" />
                <Input name="precio" value={form.precio} onChange={handleChange} placeholder="Precio" />
                <select name="tipo" value={form.tipo} onChange={handleChange} style={styles.input}>
                  <option value="casa">Casa</option>
                  <option value="departamento">Departamento</option>
                  <option value="terreno">Terreno</option>
                </select>
              </div>

              <div style={styles.section}>
                <h3 style={styles.title}>Ubicación</h3>
                <Input name="calle" value={form.calle} onChange={handleChange} placeholder="Calle" />
                <Input name="numero" value={form.numero} onChange={handleChange} placeholder="Número" />
                <Input name="colonia" value={form.colonia} onChange={handleChange} placeholder="Colonia" />
                <Input name="fraccionamiento" value={form.fraccionamiento} onChange={handleChange} placeholder="Fraccionamiento" />
                <Input name="codigoPostal" value={form.codigoPostal} onChange={handleChange} placeholder="Código Postal" />
                <Input name="linkMaps" value={form.linkMaps} onChange={handleChange} placeholder="Link de Google Maps" />
              </div>
            </div>

            <div style={styles.column}>
              <div style={styles.section}>
                <h3 style={styles.title}>Detalles</h3>
                <Input name="recamaras" type="number" value={form.recamaras} onChange={handleChange} placeholder="Recámaras" />
                <Input name="banos" type="number" value={form.banos} onChange={handleChange} placeholder="Baños" />
                <Input name="estacionamientos" type="number" value={form.estacionamientos} onChange={handleChange} placeholder="Estacionamientos" />
                <Input name="metrosTerreno" type="number" value={form.metrosTerreno} onChange={handleChange} placeholder="m² Terreno" />
                <Input name="metrosConstruccion" type="number" value={form.metrosConstruccion} onChange={handleChange} placeholder="m² Construcción" />
              </div>

              <div style={styles.section}>
                <h3 style={styles.title}>Servicios</h3>
                <div style={{ display: "flex", gap: 8 }}>
                  <input value={amenidadInput} onChange={(e) => setAmenidadInput(e.target.value)} placeholder="Ej: Alberca..." style={styles.input} />
                  <button type="button" onClick={agregarAmenidad} style={styles.smallBtn}>+</button>
                </div>
                <div style={{ marginTop: 10 }}>
                  {form.amenidades.map((a, i) => (
                    <div key={i} style={styles.amenidadItem}>
                      <span>{a}</span>
                      <button type="button" onClick={() => setForm({...form, amenidades: form.amenidades.filter((_, idx) => idx !== i)})} style={{background:'none', border:'none', color:'red', cursor:'pointer'}}>✕</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.section}>
                <h3 style={styles.title}>Imágenes</h3>
                <input type="file" multiple onChange={handleImages} style={{ marginBottom: 15 }} />
                <div style={styles.previewImages}>
                  {preview.map((src, i) => (
                    <div key={i} onClick={() => setPrincipal(i)} style={{ ...styles.imgContainer, border: principal === i ? "2px solid #ffd700" : "2px solid transparent" }}>
                      <img src={src} style={styles.img} alt="preview" />
                      {principal === i && <span style={styles.badge}>Principal</span>}
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeImage(i); }} style={styles.deleteBtn}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <button style={styles.btn}>Guardar Propiedad</button>
        </form>
      </div>
    </Layout>
  );
}

const styles = {
  container: { background: "#000", minHeight: "100vh", padding: 20 },
  form: { background: "#0d0d0d", padding: 25, borderRadius: 12, maxWidth: 1100, margin: "auto", color: "#fff" },
  header: { marginBottom: 20 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 },
  column: { display: "flex", flexDirection: "column", gap: 20 },
  section: { background: "#0a0a0a", padding: 15, borderRadius: 8 },
  title: { marginBottom: 10 },
  input: { width: "100%", padding: 10, background: "#050505", color: "#fff", border: "1px solid #222", borderRadius: 6, marginBottom: 10 },
  dropdown: { position: "absolute", top: "100%", width: "100%", background: "#0a0a0a", border: "1px solid #222", borderRadius: 8, maxHeight: 200, overflowY: "auto", zIndex: 10 },
  option: { padding: 10, cursor: "pointer", borderBottom: "1px solid #222" },
  noResults: { padding: 10, color: "#777" },
  previewImages: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 10 },
  imgContainer: { position: "relative", cursor: "pointer", borderRadius: 4, overflow: "hidden" },
  img: { width: "100%", height: 100, objectFit: "cover" },
  deleteBtn: { position: "absolute", top: 2, right: 2, background: "red", color: "white", border: "none", borderRadius: "50%", width: 20, height: 20, cursor: "pointer" },
  badge: { position: "absolute", bottom: 0, left: 0, right: 0, background: "#ffd700", color: "#000", fontSize: 10, textAlign: "center", fontWeight: "bold" },
  btn: { marginTop: 20, padding: 15, width: "100%", background: "#fff", color: "#000", fontWeight: "bold", border: "none", borderRadius: 8, cursor: "pointer" },
  smallBtn: { padding: "0 15px", background: "#333", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 20 },
  amenidadItem: { display: "flex", justifyContent: "space-between", background: "#1a1a1a", padding: "5px 10px", borderRadius: 4, marginTop: 5 },
  alertOverlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
  alertBox: { background: "#111", color: "#fff", padding: "30px 50px", borderRadius: 12, border: "1px solid #333", textAlign: "center", minWidth: 300 },
  alertBtn: { padding: "10px 25px", background: "#fff", color: "#000", border: "none", borderRadius: 5, fontWeight: "bold", cursor: "pointer" }
};

export default NuevaPropiedad;