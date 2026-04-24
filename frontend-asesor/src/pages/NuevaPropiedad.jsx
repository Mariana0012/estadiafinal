import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usePropiedades } from "../context/PropiedadesContext";
import { usePropietarios } from "../context/PropietariosContext"; // 🔥 NUEVO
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
  const { propietarios, getPropietarios } = usePropietarios(); // 🔥 NUEVO
  const navigate = useNavigate();

  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    tipo: "casa",
    precio: "",
    calle: "",
    numero: "",
    colonia: "",
    fraccionamiento: "",
    codigoPostal: "",
    ciudad: "Durango",
    estado: "Durango",
    linkMaps: "",
    recamaras: "",
    banos: "",
    estacionamientos: "",
    metrosTerreno: "",
    metrosConstruccion: "",
    amenidades: [],
    creditos: [],
    caracteristicasPersonalizadas: [],
    propietarioId: ""
  });

  const [searchProp, setSearchProp] = useState(""); // 🔥 NUEVO
  const [showDropdown, setShowDropdown] = useState(false); // 🔥 NUEVO

  const [imagenes, setImagenes] = useState([]);
  const [preview, setPreview] = useState([]);
  const [principal, setPrincipal] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);

  const [amenidadInput, setAmenidadInput] = useState("");
  const [amenidadDestacada, setAmenidadDestacada] = useState(null);

  // 🔥 cargar propietarios
  useEffect(() => {
    getPropietarios();
  }, []);

  const propietariosFiltrados = propietarios.filter((p) =>
    `${p.nombre} ${p.telefono || ""}`
      .toLowerCase()
      .includes(searchProp.toLowerCase())
  );

  const normalizeText = (text) => {
    if (!text) return "";
    const lower = text.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "precio") {
      const num = value.replace(/\D/g, "");
      const formatted = num.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      setForm({ ...form, precio: formatted });
      return;
    }

    if (name === "tipo") {
      setForm({ ...form, tipo: value });
      return;
    }

    setForm({
      ...form,
      [name]: normalizeText(value)
    });
  };

  // ================= AMENIDADES =================
  const agregarAmenidad = () => {
    if (!amenidadInput.trim()) return;

    const nueva = normalizeText(amenidadInput.trim());

    if (form.amenidades.includes(nueva)) return;

    setForm({
      ...form,
      amenidades: [...form.amenidades, nueva]
    });

    setAmenidadInput("");
  };

  const eliminarAmenidad = (index) => {
    const nuevas = form.amenidades.filter((_, i) => i !== index);
    setForm({ ...form, amenidades: nuevas });

    if (amenidadDestacada === index) {
      setAmenidadDestacada(null);
    }
  };

  // ================= IMÁGENES =================
  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + imagenes.length > 15) return alert("Máximo 15 imágenes");

    const nuevas = [...imagenes, ...files];
    setImagenes(nuevas);
    setPreview(nuevas.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (index) => {
    const newImgs = imagenes.filter((_, i) => i !== index);
    const newPrev = preview.filter((_, i) => i !== index);
    setImagenes(newImgs);
    setPreview(newPrev);

    if (selectedImage === index) setSelectedImage(null);
    if (principal === index) setPrincipal(0);
    else if (index < principal) setPrincipal(principal - 1);
  };

  const handleSelectImage = (index) => setSelectedImage(index);

  const setMainImage = (index) => {
    setPrincipal(index);
    setSelectedImage(null);
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.propietarioId) {
      return alert("Debes asignar un propietario");
    }

    const formData = new FormData();

    Object.keys(form).forEach((key) => {
      if (
        key === "amenidades" ||
        key === "creditos" ||
        key === "caracteristicasPersonalizadas"
      ) {
        formData.append(key, JSON.stringify(form[key]));
      } else {
        formData.append(key, form[key]);
      }
    });

    if (amenidadDestacada !== null) {
      formData.append(
        "amenidadDestacada",
        form.amenidades[amenidadDestacada]
      );
    }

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
      console.error(err);
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.header}>Nueva Propiedad</h2>

          <div style={styles.grid}>

            <div style={styles.column}>
              <div style={styles.section}>
                <h3 style={styles.title}>Datos generales</h3>

                {/* 🔥 SELECTOR PRO */}
                <div style={{ position: "relative" }}>
                  <input
                    value={searchProp}
                    onChange={(e) => {
                      setSearchProp(e.target.value);
                      setShowDropdown(true);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Buscar propietario..."
                    style={styles.input}
                  />

                  {showDropdown && (
                    <div style={styles.dropdown}>
                      {propietariosFiltrados.length === 0 && (
                        <div style={styles.noResults}>Sin resultados</div>
                      )}

                      {propietariosFiltrados.map((p) => (
                        <div
                          key={p._id}
                          style={styles.option}
                          onClick={() => {
                            setForm({ ...form, propietarioId: p._id });
                            setSearchProp(`${p.nombre} - ${p.telefono || ""}`);
                            setShowDropdown(false);
                          }}
                        >
                          <div style={{ fontWeight: "600" }}>{p.nombre}</div>
                          <div style={{ fontSize: 12, color: "#aaa" }}>
                            {p.telefono || "Sin teléfono"}
                          </div>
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

                <Input name="recamaras" value={form.recamaras} onChange={handleChange} placeholder="Recámaras" />
                <Input name="banos" value={form.banos} onChange={handleChange} placeholder="Baños" />
                <Input name="estacionamientos" value={form.estacionamientos} onChange={handleChange} placeholder="Estacionamientos" />
                <Input name="metrosTerreno" value={form.metrosTerreno} onChange={handleChange} placeholder="m² Terreno" />
                <Input name="metrosConstruccion" value={form.metrosConstruccion} onChange={handleChange} placeholder="m² Construcción" />
              </div>

              <div style={styles.section}>
                <h3 style={styles.title}>Amenidades</h3>

                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={amenidadInput}
                    onChange={(e) => setAmenidadInput(e.target.value)}
                    placeholder="Ej: Alberca, Gym..."
                    style={styles.input}
                  />
                  <button type="button" onClick={agregarAmenidad} style={styles.smallBtn}>
                    +
                  </button>
                </div>

                <div style={{ marginTop: 10 }}>
                  {form.amenidades.map((a, i) => (
                    <div key={i} style={styles.amenidadItem}>
                      <span>{a}</span>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button type="button" onClick={() => setAmenidadDestacada(i)}>⭐</button>
                        <button type="button" onClick={() => eliminarAmenidad(i)}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={styles.section}>
                <h3 style={styles.title}>Imágenes</h3>

                <input type="file" multiple onChange={handleImages} />

                <div style={styles.previewImages}>
                  {preview.map((src, i) => (
                    <div key={i} style={styles.imgContainer}>
                      <img src={src} onClick={() => handleSelectImage(i)} style={styles.img} />
                      <button type="button" onClick={() => removeImage(i)} style={styles.deleteBtn}>✕</button>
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
  form: { background: "#0d0d0d", padding: 25, borderRadius: 12, maxWidth: 1100, margin: "auto", color: "#fff", border: "1px solid #1a1a1a" },
  header: { marginBottom: 20, fontSize: "24px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 },
  column: { display: "flex", flexDirection: "column", gap: 20 },
  section: { background: "#0a0a0a", padding: 15, borderRadius: 8, border: "1px solid #222" },
  title: { marginBottom: 10, fontSize: 15, color: "#ddd", fontWeight: "600" },
  input: { width: "100%", padding: "10px", background: "#050505", color: "#fff", border: "1px solid #222", borderRadius: 6, marginBottom: "10px", boxSizing: "border-box" },

  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    width: "100%",
    background: "#0a0a0a",
    border: "1px solid #222",
    borderRadius: "8px",
    maxHeight: "200px",
    overflowY: "auto",
    zIndex: 10
  },

  option: {
    padding: "10px",
    cursor: "pointer",
    borderBottom: "1px solid #111"
  },

  noResults: {
    padding: "10px",
    color: "#777"
  },

  previewImages: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: 10, marginTop: 10 },
  imgContainer: { position: "relative" },
  img: { width: "100%", height: 80, objectFit: "cover", borderRadius: 6, cursor: "pointer" },
  deleteBtn: { position: "absolute", top: 2, right: 2, background: "rgba(0,0,0,0.7)", color: "#fff", border: "none", borderRadius: "50%", width: "20px", height: "20px", cursor: "pointer", fontSize: "12px" },

  btn: { width: "100%", marginTop: 25, padding: 14, background: "#fff", color: "#000", borderRadius: 8, fontWeight: "bold", border: "none", cursor: "pointer" },
  smallBtn: { padding: "0 10px", background: "#fff", border: "none", cursor: "pointer" },
  amenidadItem: { display: "flex", justifyContent: "space-between", background: "#111", padding: 6, borderRadius: 6, marginTop: 5 }
};

export default NuevaPropiedad;