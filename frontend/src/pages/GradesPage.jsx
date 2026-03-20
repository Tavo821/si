import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";

export default function GradesPage() {
  const navigate = useNavigate();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("grades")
        .select("*")
        .order("id", { ascending: true });

      if (error) throw error;
      setGrades(data || []);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los grados");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Sistema académico</p>
          <h1 style={styles.title}>Módulo de grados</h1>
          <p style={styles.subtitle}>
            Selecciona un grado para entrar al libro de notas, asistencia, actividades y estadísticas.
          </p>
        </div>

        <div style={styles.headerButtons}>
          <button style={styles.secondaryButton} onClick={fetchGrades}>
            Actualizar
          </button>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {loading && <div style={styles.box}>Cargando grados...</div>}
      {!loading && error && <div style={styles.errorBox}>{error}</div>}

      {!loading && !error && (
        <div style={styles.grid}>
          {grades.map((grade) => {
            const gradeName = `${grade.name} ${grade.section}`;

            return (
              <div key={grade.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div>
                    <p style={styles.cardLabel}>Grado</p>
                    <h2 style={styles.cardTitle}>{gradeName}</h2>
                  </div>
                  <div style={styles.iconCircle}>📘</div>
                </div>

                <p style={styles.cardText}>
                  Entra al grado para ver el libro de notas, registrar asistencia, actividades y estadísticas.
                </p>

                <div style={styles.cardActions}>
                  <button
                    style={styles.primaryButton}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/estudiantes`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Ver libro de notas
                  </button>

                  <button
                    style={styles.secondaryButtonFull}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/asistencia`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Asistencia
                  </button>

                  <button
                    style={styles.secondaryButtonFull}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/actividades`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Actividades / Notas
                  </button>

                  <button
                    style={styles.secondaryButtonFull}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/estadisticas`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Estadísticas generales
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "32px",
  },
  header: {
    background: "#ffffff",
    borderRadius: "24px",
    padding: "24px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: "24px",
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    alignItems: "center",
    flexWrap: "wrap",
  },
  badge: {
    margin: 0,
    fontSize: "13px",
    color: "#64748b",
    fontWeight: "600",
  },
  title: {
    margin: "6px 0",
    fontSize: "32px",
    color: "#0f172a",
  },
  subtitle: {
    margin: 0,
    color: "#475569",
    maxWidth: "700px",
  },
  headerButtons: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },
  logoutButton: {
    border: "none",
    background: "#0f172a",
    color: "#fff",
    padding: "12px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "600",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "#ffffff",
    borderRadius: "24px",
    padding: "22px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
  },
  cardLabel: {
    margin: 0,
    color: "#64748b",
    fontSize: "13px",
    fontWeight: "600",
  },
  cardTitle: {
    margin: "6px 0 0 0",
    color: "#0f172a",
    fontSize: "24px",
  },
  iconCircle: {
    width: "48px",
    height: "48px",
    borderRadius: "999px",
    background: "#e2e8f0",
    display: "grid",
    placeItems: "center",
    fontSize: "22px",
  },
  cardText: {
    color: "#475569",
    marginTop: "18px",
    marginBottom: "18px",
    lineHeight: 1.5,
  },
  cardActions: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  primaryButton: {
    border: "none",
    background: "#0f172a",
    color: "#fff",
    padding: "12px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "600",
  },
  secondaryButton: {
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#0f172a",
    padding: "12px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "600",
  },
  secondaryButtonFull: {
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#0f172a",
    padding: "12px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "600",
    width: "100%",
  },
  box: {
    background: "#ffffff",
    borderRadius: "20px",
    padding: "30px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
  errorBox: {
    background: "#fee2e2",
    color: "#991b1b",
    borderRadius: "20px",
    padding: "20px",
    fontWeight: "600",
  },
};