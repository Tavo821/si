import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";

function getTodayLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function ActivitiesPage() {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const gradeName = location.state?.gradeName || `Grado ${gradeId}`;

  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState({
    title: "",
    type: "Tarea",
    total_points: 10,
    bimester: 1,
    activity_date: getTodayLocalDate(),
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchActivities();
  }, [gradeId]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("activities")
        .select("*")
        .eq("grade_id", gradeId)
        .order("activity_date", { ascending: false });

      if (error) throw error;
      setActivities(data || []);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar las actividades");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const payload = {
        grade_id: Number(gradeId),
        title: form.title.trim(),
        type: form.type,
        total_points: Number(form.total_points),
        bimester: Number(form.bimester),
        activity_date: form.activity_date,
      };

      if (!payload.title) {
        setError("Debes escribir el nombre de la actividad");
        return;
      }

      const { error } = await supabase.from("activities").insert(payload);
      if (error) throw error;

      setMessage("Actividad creada correctamente");
      setForm({
        title: "",
        type: "Tarea",
        total_points: 10,
        bimester: 1,
        activity_date: getTodayLocalDate(),
      });

      fetchActivities();
    } catch (err) {
      console.error(err);
      setError("No se pudo crear la actividad");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (activityId) => {
    const ok = window.confirm("¿Seguro que deseas eliminar esta actividad?");
    if (!ok) return;

    try {
      setError("");
      setMessage("");

      const { error } = await supabase.from("activities").delete().eq("id", activityId);
      if (error) throw error;

      setMessage("Actividad eliminada correctamente");
      fetchActivities();
    } catch (err) {
      console.error(err);
      setError("No se pudo eliminar la actividad");
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Actividades / Notas</p>
          <h1 style={styles.title}>{gradeName}</h1>
          <p style={styles.subtitle}>
            Crea actividades y luego registra la nota de cada estudiante.
          </p>
        </div>

        <button style={styles.secondaryButton} onClick={() => navigate("/grados")}>
          Volver
        </button>
      </header>

      {message && <div style={styles.successBox}>{message}</div>}
      {error && <div style={styles.errorBox}>{error}</div>}

      <form style={styles.formCard} onSubmit={handleCreate}>
        <h2 style={styles.sectionTitle}>Nueva actividad</h2>

        <div style={styles.formGrid}>
          <input
            style={styles.input}
            type="text"
            name="title"
            placeholder="Nombre de la actividad"
            value={form.title}
            onChange={handleChange}
          />

          <select
            style={styles.input}
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            <option value="Tarea">Tarea</option>
            <option value="Hoja de trabajo">Hoja de trabajo</option>
            <option value="Laboratorio">Laboratorio</option>
            <option value="Proyecto">Proyecto</option>
            <option value="Examen corto">Examen corto</option>
          </select>

          <input
            style={styles.input}
            type="number"
            min="1"
            step="0.01"
            name="total_points"
            value={form.total_points}
            onChange={handleChange}
          />

          <select
            style={styles.input}
            name="bimester"
            value={form.bimester}
            onChange={handleChange}
          >
            <option value={1}>Bimestre 1</option>
            <option value={2}>Bimestre 2</option>
            <option value={3}>Bimestre 3</option>
            <option value={4}>Bimestre 4</option>
          </select>

          <input
            style={styles.input}
            type="date"
            name="activity_date"
            value={form.activity_date}
            onChange={handleChange}
          />
        </div>

        <button style={styles.primaryButton} type="submit" disabled={saving}>
          {saving ? "Guardando..." : "Crear actividad"}
        </button>
      </form>

      <div style={styles.listCard}>
        <h2 style={styles.sectionTitle}>Actividades creadas</h2>

        {loading && <p>Cargando actividades...</p>}

        {!loading && activities.length === 0 && (
          <p>No hay actividades registradas todavía.</p>
        )}

        {!loading && activities.length > 0 && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th>Actividad</th>
                <th>Tipo</th>
                <th>Punteo</th>
                <th>Bimestre</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((activity) => (
                <tr key={activity.id}>
                  <td>{activity.title}</td>
                  <td>{activity.type}</td>
                  <td>{activity.total_points}</td>
                  <td>{activity.bimester}</td>
                  <td>{activity.activity_date}</td>
                  <td>
                    <div style={styles.actionsInline}>
                      <button
                        style={styles.primaryMini}
                        onClick={() =>
                          navigate(`/grados/${gradeId}/actividades/${activity.id}`, {
                            state: {
                              gradeName,
                              activityTitle: activity.title,
                            },
                          })
                        }
                      >
                        Calificar
                      </button>

                      <button
                        style={styles.dangerMini}
                        onClick={() => handleDelete(activity.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: 32,
  },
  header: {
    background: "#fff",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: 24,
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    alignItems: "center",
    flexWrap: "wrap",
  },
  badge: {
    margin: 0,
    fontSize: 13,
    color: "#64748b",
    fontWeight: 600,
  },
  title: {
    margin: "6px 0",
    fontSize: 32,
    color: "#0f172a",
  },
  subtitle: {
    margin: 0,
    color: "#475569",
  },
  sectionTitle: {
    marginTop: 0,
    color: "#0f172a",
  },
  formCard: {
    background: "#fff",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: 24,
  },
  listCard: {
    background: "#fff",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    overflowX: "auto",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 14,
    marginBottom: 16,
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #cbd5e1",
    fontSize: 14,
  },
  primaryButton: {
    border: "none",
    background: "#0f172a",
    color: "#fff",
    padding: "12px 16px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 600,
  },
  secondaryButton: {
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#0f172a",
    padding: "12px 16px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 600,
  },
  primaryMini: {
    border: "none",
    background: "#0f172a",
    color: "#fff",
    padding: "8px 12px",
    borderRadius: 10,
    cursor: "pointer",
  },
  dangerMini: {
    border: "none",
    background: "#dc2626",
    color: "#fff",
    padding: "8px 12px",
    borderRadius: 10,
    cursor: "pointer",
  },
  actionsInline: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  successBox: {
    background: "#dcfce7",
    color: "#166534",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    fontWeight: 600,
  },
  errorBox: {
    background: "#fee2e2",
    color: "#991b1b",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    fontWeight: 600,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
};