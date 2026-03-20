import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // 👁 NUEVO

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    // VALIDACIÓN DE CAMPOS VACÍOS
    if (!form.username) {
      setError("El usuario es obligatorio");
      return;
    }

    if (!form.password) {
      setError("La contraseña es obligatoria");
      return;
    }

    // VALIDACIÓN DE CREDENCIALES
    if (form.username === "junior" && form.password === "020820") {
      localStorage.setItem("token", "junior-token");
      localStorage.setItem(
        "user",
        JSON.stringify({
          username: "junior",
          name: "Junior",
        })
      );
      navigate("/grados");
      return;
    }

    setError("Credenciales incorrectas");
  };

  return (
    <div style={styles.page}>
      <form style={styles.card} onSubmit={handleSubmit}>
        <p style={styles.badge}>Acceso docente</p>
        <h1 style={styles.title}>Control académico</h1>
        <p style={styles.subtitle}>
          Ingresa con tu usuario para administrar grados, asistencia, actividades y estadísticas.
        </p>

        <input
          style={styles.input}
          type="text"
          name="username"
          placeholder="Usuario"
          value={form.username}
          onChange={handleChange}
        />

        {/* 🔐 PASSWORD CON OJITO */}
        <div style={styles.passwordContainer}>
          <input
            style={styles.passwordInput}
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Contraseña"
            value={form.password}
            onChange={handleChange}
          />

          <span
            style={styles.eye}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁"}
          </span>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.button} type="submit">
          Ingresar
        </button>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f5f9",
    display: "grid",
    placeItems: "center",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "430px",
    background: "#fff",
    padding: "28px",
    borderRadius: "24px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  badge: {
    margin: 0,
    fontSize: "13px",
    color: "#64748b",
    fontWeight: "600",
  },
  title: {
    margin: 0,
    fontSize: "32px",
    color: "#0f172a",
  },
  subtitle: {
    margin: 0,
    color: "#475569",
    lineHeight: 1.5,
  },
  input: {
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #cbd5e1",
    outline: "none",
    fontSize: "15px",
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    width: "100%",
    padding: "14px 16px",
    paddingRight: "45px",
    borderRadius: "12px",
    border: "1px solid #cbd5e1",
    outline: "none",
    fontSize: "15px",
  },
  eye: {
    position: "absolute",
    right: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    cursor: "pointer",
    fontSize: "18px",
  },
  button: {
    border: "none",
    background: "#0f172a",
    color: "#fff",
    padding: "14px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
  },
  error: {
    margin: 0,
    color: "#b91c1c",
    fontWeight: "600",
  },
};