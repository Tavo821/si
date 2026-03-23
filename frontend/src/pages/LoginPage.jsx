import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from './LoginPage.module.css'
export default function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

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
    <div className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <p className={styles.badge}>Acceso docente</p>
        <h1 className={styles.title}>Control académico</h1>
        <p className={styles.subtitle}>
          Ingresa con tu usuario para administrar grados, asistencia, actividades y estadísticas.
        </p>

        <input
          className={styles.input}
          type="text"
          name="username"
          placeholder="Usuario"
          value={form.username}
          onChange={handleChange}
        />

        <input
          className={styles.input}
          type="password"
          name="password"
          placeholder="Contraseña"
          value={form.password}
          onChange={handleChange}
        />

        {error && <p className={styles.error}>{error}</p>}

        <button className={styles.button} type="submit">
          Ingresar
        </button>

        <div className={styles.helpBox}>
          <p className={{ margin: 0 }}><strong>Usuario:</strong> junior</p>
          <p className={{ margin: "6px 0 0 0" }}><strong>Contraseña:</strong> 020820</p>
        </div>
      </form>
    </div>
  );
}

