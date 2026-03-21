import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { buildAcademicSnapshot } from "../utils/academic";

export default function ActivityScoresPage() {
  const { gradeId, activityId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const gradeName = location.state?.gradeName || `Grado ${gradeId}`;
  const activityTitleFromState =
    location.state?.activityTitle || `Actividad ${activityId}`;

  const [activity, setActivity] = useState(null);
  const [students, setStudents] = useState([]);
  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, [activityId, gradeId]);

  const averagePreview = useMemo(() => {
    if (!activity) return 0;
    const values = Object.values(rows).map((row) => Number(row.score || 0));
    if (values.length === 0) return 0;
    const total = values.reduce((acc, value) => acc + value, 0);
    return Number((total / values.length).toFixed(2));
  }, [rows, activity]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        { data: activityData, error: activityError },
        { data: studentsData, error: studentsError },
        { data: scoresData, error: scoresError },
      ] = await Promise.all([
        supabase.from("activities").select("*").eq("id", activityId).single(),
        supabase
          .from("students")
          .select("*")
          .eq("grade_id", gradeId)
          .order("full_name", { ascending: true }),
        supabase.from("scores").select("*").eq("activity_id", activityId),
      ]);

      if (activityError) throw activityError;
      if (studentsError) throw studentsError;
      if (scoresError) throw scoresError;

      setActivity(activityData);
      setStudents(studentsData || []);

      const initialRows = {};
      (studentsData || []).forEach((student) => {
        const found = (scoresData || []).find(
          (score) => Number(score.student_id) === Number(student.id)
        );

        initialRows[student.id] = {
          score: found?.score ?? "",
          note: found?.note ?? "",
        };
      });

      setRows(initialRows);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los datos de la actividad");
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = (studentId, value) => {
    setRows((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        score: value,
      },
    }));
  };

  const handleNoteChange = (studentId, value) => {
    setRows((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        note: value,
      },
    }));
  };

  const updateStudentAcademicSummary = async () => {
    const { data: activitiesData, error: activitiesError } = await supabase
      .from("activities")
      .select("*")
      .eq("grade_id", gradeId)
      .order("activity_date", { ascending: true });

    if (activitiesError) throw activitiesError;

    const activityIds = (activitiesData || []).map((a) => a.id);

    const { data: allScores, error: scoresError } = await supabase
      .from("scores")
      .select("activity_id, student_id, score")
      .in("activity_id", activityIds.length ? activityIds : [0]);

    if (scoresError) throw scoresError;

    const { data: disciplineData, error: disciplineError } = await supabase
      .from("discipline_records")
      .select("*")
      .eq("grade_id", gradeId);

    if (disciplineError) throw disciplineError;

    const updates = buildAcademicSnapshot({
      students,
      activities: activitiesData || [],
      scores: allScores || [],
      discipline: disciplineData || [],
      currentBimester: Number(activity?.bimester || 1),
    });

    for (const item of updates) {
      const { error } = await supabase
        .from("students")
        .update({
          average: item.finalAverage,
          points_to_pass: item.pointsNeededToPassBimester,
          improvement_status: item.improvementStatus,
          improvement_label: item.improvementLabel,
          improvement_description: item.improvementDescription,
        })
        .eq("id", item.studentId);

      if (error) throw error;
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = students.map((student) => ({
        activity_id: Number(activityId),
        student_id: student.id,
        score: Number(rows[student.id]?.score || 0),
        note: rows[student.id]?.note || "",
      }));

      const { error } = await supabase
        .from("scores")
        .upsert(payload, { onConflict: "activity_id,student_id" });

      if (error) throw error;

      await updateStudentAcademicSummary();

      setMessage("Notas guardadas y cálculos actualizados correctamente");
    } catch (err) {
      console.error(err);
      setError("No se pudieron guardar las notas");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Calificación de actividad</p>
          <h1 style={styles.title}>{activity?.title || activityTitleFromState}</h1>
          <p style={styles.subtitle}>
            {gradeName} · Punteo total: {activity?.total_points || 0}
          </p>
        </div>

        <div style={styles.headerButtons}>
          <div style={styles.previewCard}>
            <strong>Promedio de esta actividad:</strong> {averagePreview}
          </div>
          <button style={styles.secondaryButton} onClick={() => navigate(-1)}>
            Volver
          </button>
        </div>
      </header>

      {message && <div style={styles.successBox}>{message}</div>}
      {error && <div style={styles.errorBox}>{error}</div>}
      {loading && <div style={styles.box}>Cargando datos...</div>}

      {!loading && (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Estudiante</th>
                  <th>Nota</th>
                  <th>Observación</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>{student.full_name}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        max={activity?.total_points || 100}
                        step="0.01"
                        value={rows[student.id]?.score ?? ""}
                        onChange={(e) => {
                        let value = e.target.value;

                        if (value === "") {
                          handleScoreChange(student.id, "");
                          return;
                        }

                        value = parseFloat(value);

                        const max = activity?.total_points;

                        // 🚫 Bloquear negativos
                        if (value < 0) {
                          value = 0;
                        }

                        // 🚫 Bloquear mayores al máximo
                        if (max !== undefined && value > max) {
                          value = max;
                        }

                        handleScoreChange(student.id, value);
                      }}
                        /*onChange={(e) =>
                          handleScoreChange(student.id, e.target.value)
                        }*/
                        style={styles.input}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        value={rows[student.id]?.note || ""}
                        onChange={(e) =>
                          handleNoteChange(student.id, e.target.value)
                        }
                        placeholder="Observación"
                        style={styles.input}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={styles.actions}>
            <button style={styles.primaryButton} onClick={handleSave} disabled={saving}>
              {saving ? "Guardando..." : "Guardar notas"}
            </button>
          </div>
        </>
      )}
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
  headerButtons: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    alignItems: "center",
  },
  previewCard: {
    background: "#e2e8f0",
    borderRadius: 12,
    padding: "12px 14px",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #cbd5e1",
    fontSize: 14,
  },
  tableWrapper: {
    background: "#fff",
    borderRadius: 24,
    padding: 18,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  actions: {
    marginTop: 20,
    display: "flex",
    justifyContent: "flex-end",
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
  box: {
    background: "#fff",
    borderRadius: 20,
    padding: 30,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
};