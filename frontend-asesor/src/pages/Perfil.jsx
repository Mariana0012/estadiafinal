import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { User } from "lucide-react";

function Perfil() {
  const { user, updateUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: ""
  });

  useEffect(() => {
    if (user) {
      setForm({
        nombre: user.nombre || "",
        correo: user.correo || "",
        telefono: user.telefono || ""
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 🔥 Ya no usamos FormData, mandamos el objeto 'form' directo
      await updateUser(form); 

      setOpen(false);
      alert("Perfil actualizado correctamente");
    } catch (error) {
      alert("Error al actualizar perfil");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.avatarBox}>
             <User size={60} color="#fff" />
          </div>

          <h2>{user?.nombre}</h2>
          <p style={{ color: "#aaa" }}>{user?.correo}</p>
          <p style={{ color: "#aaa" }}>{user?.telefono || "Sin teléfono"}</p>

          <button style={styles.button} onClick={() => setOpen(true)}>
            Editar perfil
          </button>
        </div>

        {open && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h3>Editar perfil</h3>
              <form onSubmit={handleSubmit} style={styles.form}>
                <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre" style={styles.input} />
                <input name="correo" value={form.correo} onChange={handleChange} placeholder="Correo" style={styles.input} />
                <input name="telefono" value={form.telefono} onChange={handleChange} placeholder="Teléfono" style={styles.input} />

                <div style={styles.actions}>
                  <button type="submit" disabled={loading} style={styles.save}>
                    {loading ? "Guardando..." : "Guardar"}
                  </button>
                  <button type="button" onClick={() => setOpen(false)} style={styles.cancel}>
                    Cancelar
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
  container: { display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" },
  card: { background: "#111", padding: "30px", borderRadius: "12px", textAlign: "center", width: "300px", border: "1px solid #222" },
  avatarBox: { marginBottom: "15px", display: "flex", justifyContent: "center" },
  button: { marginTop: "15px", padding: "10px", background: "#fff", color: "#000", border: "none", cursor: "pointer", borderRadius: "6px", width: "100%" },
  modal: { position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.8)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 },
  modalContent: { background: "#111", padding: "20px", borderRadius: "10px", width: "350px", border: "1px solid #333" },
  form: { display: "flex", flexDirection: "column", gap: "12px" },
  input: { padding: "10px", background: "#000", color: "#fff", border: "1px solid #333", borderRadius: "6px" },
  actions: { display: "flex", justifyContent: "space-between", marginTop: "10px" },
  save: { background: "#fff", color: "#000", padding: "10px 20px", border: "none", cursor: "pointer", borderRadius: "4px" },
  cancel: { background: "#333", color: "#fff", padding: "10px 20px", border: "none", cursor: "pointer", borderRadius: "4px" }
};

export default Perfil;