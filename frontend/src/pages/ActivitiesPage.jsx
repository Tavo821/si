import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import styles from './ActivitiesPage.module.css';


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
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.badge}>Actividades / Notas</p>
          <h1 className={styles.title}>{gradeName}</h1>
          <p className={styles.subtitle}>
            Crea actividades y luego registra la nota de cada estudiante.
          </p>
        </div>

        <button className={styles.secondaryButton} onClick={() => navigate("/grados")}>
          Volver
        </button>
      </header>

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}

      <form className={styles.formCard} onSubmit={handleCreate}>
        <h2 className={styles.sectionTitle}>Nueva actividad</h2>

        <div className={styles.formGrid}>
          <input
            className={styles.input}
            type="text"
            name="title"
            placeholder="Nombre de la actividad"
            value={form.title}
            onChange={handleChange}
          />

          <select
            className={styles.input}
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
            className={styles.input}
            type="number"
            min="1"
            step="0.01"
            name="total_points"
            value={form.total_points}
            onChange={handleChange}
          />

          <select
            className={styles.input}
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
            className={styles.input}
            type="date"
            name="activity_date"
            value={form.activity_date}
            onChange={handleChange}
          />
        </div>

        <button className={styles.primaryButton} type="submit" disabled={saving}>
          {saving ? "Guardando..." : "Crear actividad"}
        </button>
      </form>

      <div className={styles.listCard}>
        <h2 className={styles.sectionTitle}>Actividades creadas</h2>

        {loading && <p>Cargando actividades...</p>}

        {!loading && activities.length === 0 && (
          <p>No hay actividades registradas todavía.</p>
        )}

        {!loading && activities.length > 0 && (
          <table className={styles.table}>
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
                    <div className={styles.actionsInline}>
                      <button
                        className={styles.primaryMini}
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
                        className={styles.dangerMini}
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
