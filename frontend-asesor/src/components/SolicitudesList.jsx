function SolicitudesList({ solicitudes }) {
  const getColor = (estado) => {
    switch (estado) {
      case "Pendiente":
        return "#edd776";
      case "Contactado":
        return "#38bdf8";
      case "Cita agendada":
        return "#548552";
      case "Cerrado":
        return "#ba3535";
      default:
        return "#9ca3af";
    }
  };

  return (
    <>
      {solicitudes.map((s) => (
        <div key={s._id} style={styles.item}>
          <div>
            {/* 🔹 CORREGIDO: campos reales del backend */}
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
              {s.estado || "Pendiente"}
            </span>

            <p style={styles.fecha}>
              {new Date(s.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      ))}
    </>
  );
}

const styles = {
  item: {
    display: "flex",
    justifyContent: "space-between",
    borderBottom: "1px solid #2c2c2c",
    padding: "15px 0",
  },
  nombre: { color: "#fff", margin: 0 },
  propiedad: { color: "#9ca3af", fontSize: "13px" },
  mensaje: { color: "#6b7280", fontSize: "12px" },
  right: { textAlign: "right" },
  estado: {
    padding: "5px 10px",
    borderRadius: "8px",
    fontSize: "11px",
    color: "#000",
    fontWeight: "bold",
  },
  fecha: { fontSize: "11px", color: "#9ca3af" },
};

export default SolicitudesList;