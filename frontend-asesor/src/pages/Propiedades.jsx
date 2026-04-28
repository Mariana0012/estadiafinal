import { useEffect, useState } from "react";
import { usePropiedades } from "../context/PropiedadesContext";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";

function Propiedades() {
  const { propiedades, getPropiedades, deletePropiedad } = usePropiedades();
  const navigate = useNavigate();

  const API_URL = "http://localhost:3000";
  const FALLBACK_IMG = "https://placehold.co/400x250?text=Sin+imagen";

  const [indexImagen, setIndexImagen] = useState({});
  const [propAEliminar, setPropAEliminar] = useState(null);
  const [loadingDelete, setLoadingDelete] = useState(false);

  useEffect(() => {
    getPropiedades();
  }, []);

  const normalizarTexto = (text = "") => {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  };

  const nextImage = (e, id, total) => {
    e.stopPropagation();
    setIndexImagen((prev) => ({
      ...prev,
      [id]: ((prev[id] || 0) + 1) % total,
    }));
  };

  const prevImage = (e, id, total) => {
    e.stopPropagation();
    setIndexImagen((prev) => ({
      ...prev,
      [id]: ((prev[id] || 0) - 1 + total) % total,
    }));
  };

  const buildUbicacion = (prop) => {
    const calle = prop.ubicacion?.calle;
    const zona = prop.ubicacion?.colonia || prop.ubicacion?.fraccionamiento;
    let direccion = "";
    if (calle) direccion += calle;
    if (zona) direccion += (direccion ? ", " : "") + zona;
    direccion += direccion ? ", Durango, Dgo." : "Durango, Dgo.";
    return direccion;
  };

 const confirmarEliminar = async () => {
    if (!propAEliminar) return;
    try {
      setLoadingDelete(true);
      
      // Ejecutamos la eliminación y esperamos la respuesta del context
      const res = await deletePropiedad(propAEliminar);
      
      // Si el backend bloqueó la eliminación (ok: false), mostramos el mensaje
      if (res && res.ok === false) {
        alert(res.msg || "No se pudo eliminar la propiedad.");
      } else {
        // Opcional: un mensaje de éxito si quieres
        console.log("Eliminado con éxito");
      }

      // Cerramos el modal independientemente del resultado
      setPropAEliminar(null);
      
    } catch (err) {
      console.error("Error al eliminar:", err);
      alert("Ocurrió un error inesperado.");
    } finally {
      setLoadingDelete(false);
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Propiedades</h1>
            <p style={styles.subtitle}>Gestión de propiedades Astorga</p>
          </div>
          <button style={styles.button} onClick={() => navigate("/nueva-propiedad")}>
            Nueva Propiedad
          </button>
        </div>

        <div style={styles.grid}>
          {propiedades.map((prop) => {
            const currentIndex = indexImagen[prop._id] || 0;
            const imagenesArray = Array.isArray(prop.imagenes) ? prop.imagenes : [];
            const tieneImgs = imagenesArray.length > 0;

            let currentImg = FALLBACK_IMG;
            if (tieneImgs) {
              const fileName = imagenesArray[currentIndex];
              currentImg = fileName.startsWith("http")
                ? fileName
                : `${API_URL}/uploads/${fileName}`;
            }

            const amenidades = Array.isArray(prop.amenidades) ? prop.amenidades : [];
            const destacada = prop.amenidadDestacada;

            return (
              <div key={prop._id} style={styles.card}>
                <div style={styles.imageContainer}>
                  <img src={currentImg} style={styles.backgroundImage} alt="blur" />
                  <img
                    src={currentImg}
                    style={styles.image}
                    alt="propiedad"
                    onError={(e) => { e.target.src = FALLBACK_IMG; }}
                  />

                  {destacada && (
                    <div style={styles.badge}>
                      {normalizarTexto(destacada)}
                    </div>
                  )}

                  {imagenesArray.length > 1 && (
                    <>
                      <button style={{ ...styles.navBtn, left: "10px" }} onClick={(e) => prevImage(e, prop._id, imagenesArray.length)}>‹</button>
                      <button style={{ ...styles.navBtn, right: "10px" }} onClick={(e) => nextImage(e, prop._id, imagenesArray.length)}>›</button>
                    </>
                  )}
                </div>

                <div style={styles.cardBody}>
                  <h3 style={styles.cardTitle}>{prop.titulo || prop.tipo}</h3>
                  <p style={styles.address}>{buildUbicacion(prop)}</p>
                  <h2 style={styles.price}>${prop.precio?.toLocaleString() || "0"} MXN</h2>
                  <p style={styles.desc}>{prop.descripcion}</p>

                  {amenidades.length > 0 && (
                    <div style={styles.amenidades}>
                      {amenidades.slice(0, 4).map((a, i) => (
                        <span key={i} style={styles.amenidad}>
                          {normalizarTexto(a)}
                        </span>
                      ))}
                    </div>
                  )}

                  <div style={styles.actions}>
                    <button style={styles.edit} onClick={() => navigate(`/editar/${prop._id}`)}>Editar</button>
                    <button style={styles.delete} onClick={() => setPropAEliminar(prop._id)}>Eliminar</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {propAEliminar && (
          <div style={modalStyles.overlay}>
            <div style={modalStyles.modal}>
              <h2>¿Eliminar propiedad?</h2>
              <p>Esta acción no se puede deshacer.</p>
              <div style={modalStyles.actions}>
                <button onClick={() => setPropAEliminar(null)} style={modalStyles.cancel}>Cancelar</button>
                <button onClick={confirmarEliminar} style={modalStyles.confirm} disabled={loadingDelete}>
                  {loadingDelete ? "Eliminando..." : "Sí, eliminar"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

const styles = {
  container: { width: "100%", padding: "20px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px" },
  title: { color: "#ffffff", fontSize: "28px" },
  subtitle: { color: "#9ca3af" },
  button: { backgroundColor: "#1f1f1f", color: "#ffffff", padding: "10px 20px", borderRadius: "8px", border: "1px solid #2c2c2c", cursor: "pointer" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: "30px" },
  card: { backgroundColor: "#111111", borderRadius: "16px", overflow: "hidden", border: "1px solid #1f1f1f" },
  imageContainer: { position: "relative", height: "220px", overflow: "hidden" },
  backgroundImage: { position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(20px)", opacity: 0.5 },
  image: { position: "relative", width: "100%", height: "100%", objectFit: "contain" },
  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    background: "#14532d", 
    color: "#bbf7d0",
    padding: "6px 12px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
    border: "1px solid #166534",
    backdropFilter: "blur(4px)"
  },
  navBtn: { position: "absolute", top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.6)", color: "#fff", border: "none", borderRadius: "50%", width: "30px", height: "30px", cursor: "pointer", zIndex: 2 },
  cardBody: { padding: "22px" },
  cardTitle: { color: "#ffffff", fontSize: "18px", marginBottom: "8px" },
  address: { color: "#6b7280", fontSize: "14px", marginBottom: "12px" },
  price: { color: "#ffffff", fontSize: "20px", marginBottom: "12px" },
  desc: { color: "#9ca3af", fontSize: "14px", lineHeight: "1.5", height: "3em", overflow: "hidden" },
  amenidades: { display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" },
  amenidad: {
    background: "#1f2937",
    color: "#d1d5db",
    fontSize: "12px",
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid #374151"
  },
  actions: { display: "flex", gap: "10px", marginTop: "18px" },
  edit: { backgroundColor: "#1f1f1f", color: "#d1d5db", border: "1px solid #2c2c2c", padding: "8px 14px", borderRadius: "6px", cursor: "pointer", flex: 1 },
  delete: { backgroundColor: "#1a1a1a", color: "#ef4444", border: "1px solid #2c2c2c", padding: "8px 14px", borderRadius: "6px", cursor: "pointer", flex: 1 },
};

const modalStyles = {
  overlay: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#111", padding: "30px", borderRadius: "15px", width: "350px", textAlign: "center", color: "#fff", border: "1px solid #222" },
  actions: { display: "flex", justifyContent: "space-between", marginTop: "20px" },
  cancel: { background: "#333", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer" },
  confirm: { background: "#b91c1c", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer" }
};

export default Propiedades;