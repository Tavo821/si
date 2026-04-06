import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import styles from './GradesPage.module.css'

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
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.badge}>Sistema académico</p>
          <h1 className={styles.title}>Módulo de grados</h1>
          <p className={styles.subtitle}>
            Selecciona un grado para entrar al libro de notas, asistencia, actividades y estadísticas.
          </p>
        </div>

        <div className={styles.headerButtons}>
          <button className={styles.secondaryButton} onClick={fetchGrades}>
            Actualizar
          </button>
          <button className={styles.logoutButton} onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      {loading && <div className={styles.box}>Cargando grados...</div>}
      {!loading && error && <div className={styles.errorBox}>{error}</div>}

      {!loading && !error && (
        <div className={styles.grid}>
          {grades.map((grade) => {
            const gradeName = `${grade.name} ${grade.section}`;

            return (
              <div key={grade.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <div>
                    <p className={styles.cardLabel}>Grado</p>
                    <h2 className={styles.cardTitle}>{gradeName}</h2>
                  </div>
                  <div className={styles.iconCircle}>📘</div>
                </div>

                <p className={styles.cardText}>
                  Entra al grado para ver el libro de notas, registrar asistencia, actividades y estadísticas.
                </p>

                <div className={styles.cardActions}>
                  <button
                    className={styles.primaryButton}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/estudiantes`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Ver libro de notas
                  </button>

                  <button
                    className={styles.secondaryButtonFull}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/asistencia`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Asistencia
                  </button>

                  <button
                    className={styles.secondaryButtonFull}
                    onClick={() =>
                      navigate(`/grados/${grade.id}/actividades`, {
                        state: { gradeName },
                      })
                    }
                  >
                    Actividades / Notas
                  </button>

                  <button
                    className={styles.secondaryButtonFull}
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

