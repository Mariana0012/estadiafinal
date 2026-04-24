
export default function Toast({ toast }) {
  if (!toast) return null;

  const colors = {
    success: "#16a34a",
    error: "#dc2626",
    warning: "#f59e0b",
    info: "#2563eb"
  };

  return (
    <div style={{
      position: "fixed",
      top: "20px",
      right: "20px",
      background: "#111",
      color: "#fff",
      padding: "12px 18px",
      borderRadius: "10px",
      borderLeft: `5px solid ${colors[toast.type]}`,
      boxShadow: "0 5px 20px rgba(0,0,0,0.4)",
      zIndex: 9999,
      minWidth: "220px",
      animation: "fadeIn 0.3s ease"
    }}>
      {toast.msg}
    </div>
  );
}