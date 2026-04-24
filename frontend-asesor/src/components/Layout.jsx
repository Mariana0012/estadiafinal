import { Home, Building2, Users, ClipboardList, LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { usePropiedades } from "../context/PropiedadesContext";
import { useAuth } from "../context/AuthContext";
import { useEffect } from "react";

function Layout({ children }) {
  const navigate = useNavigate();

  // CONTEXTOS
  const { error, success, warning, clearMessages } = usePropiedades();
  const { logout, user } = useAuth();

  // LOGOUT
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // AUTO OCULTAR TOAST
  useEffect(() => {
    if (error || success || warning) {
      const t = setTimeout(() => {
        clearMessages();
      }, 3000);

      return () => clearTimeout(t);
    }
  }, [error, success, warning, clearMessages]);

  return (
    <div style={styles.container}>

      {/* TOAST GLOBAL */}
      <div style={styles.toastContainer}>
        {error && <div style={{ ...styles.toast, ...styles.error }}>{error}</div>}
        {success && <div style={{ ...styles.toast, ...styles.success }}>{success}</div>}
        {warning && <div style={{ ...styles.toast, ...styles.warning }}>{warning}</div>}
      </div>

      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Astorga</h2>

        <div style={styles.menu}>
          <div style={styles.menuItem} onClick={() => navigate("/dashboard")}>
            <Home size={18} />
            <span>Panel</span>
          </div>

          <div style={styles.menuItem} onClick={() => navigate("/propiedades")}>
            <Building2 size={18} />
            <span>Propiedades</span>
          </div>

          <div style={styles.menuItem} onClick={() => navigate("/Propietarios")}>
            <Users size={18} />
            <span>Propietarios</span>
          </div>

          <div style={styles.menuItem} onClick={() => navigate("/mis-solicitudes")}>
            <Building2 size={18} />
            <span>Solicitudes</span>
          </div>

          <div style={styles.menuItem} onClick={() => navigate("/seguimiento")}>
            <ClipboardList size={18} />
            <span>Seguimiento</span>
          </div>

          <div style={styles.menuItem} onClick={() => navigate("/perfil")}>
            <User size={18} />
            <span>Perfil</span>
          </div>
        </div>

        {/* FOOTER */}
        <div style={styles.footer}>
          {user && (
            <p style={styles.user}>
              {user.nombre || user.email}
            </p>
          )}

          <div style={styles.logout} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </div>
        </div>
      </aside>

      {/* CONTENIDO */}
      <main style={styles.main}>
        {children}
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    minHeight: "100vh",
    width: "100vw",
    backgroundColor: "#0f0f0f"
  },

  toastContainer: {
    position: "fixed",
    top: "20px",
    right: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    zIndex: 9999
  },

  toast: {
    padding: "12px 18px",
    borderRadius: "10px",
    color: "#fff",
    minWidth: "250px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.5)"
  },

  error: {
    background: "#7f1d1d"
  },

  success: {
    background: "#065f46"
  },

  warning: {
    background: "#78350f"
  },

  sidebar: {
    width: "250px",
    backgroundColor: "#111111",
    padding: "30px 20px",
    borderRight: "1px solid #1f1f1f",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between"
  },

  logo: {
    color: "#ffffff",
    marginBottom: "40px"
  },

  menu: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },

  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#cfcfcf",
    cursor: "pointer",
    padding: "10px",
    borderRadius: "8px",
    transition: "0.2s"
  },

  footer: {
    marginTop: "auto",
    borderTop: "1px solid #1f1f1f",
    paddingTop: "20px"
  },

  user: {
    color: "#888",
    fontSize: "14px",
    marginBottom: "10px"
  },

  logout: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#ff6b6b",
    cursor: "pointer",
    padding: "10px",
    borderRadius: "8px"
  },

  main: {
    flex: 1,
    padding: "20px",
    backgroundColor: "#0f0f0f",
    color: "#ffffff"
  }
};

export default Layout;