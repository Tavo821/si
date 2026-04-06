import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { buildAcademicSnapshot } from "../utils/academic";
import styles from './ActivitiesScores.module.css';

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
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.badge}>Calificación de actividad</p>
          <h1 className={styles.title}>{activity?.title || activityTitleFromState}</h1>
          <p className={styles.subtitle}>
            {gradeName} · Punteo total: {activity?.total_points || 0}
          </p>
        </div>

        <div className={styles.headerButtons}>
          <div className={styles.previewCard}>
            <strong>Promedio de esta actividad:</strong> {averagePreview}
          </div>
          <button className={styles.secondaryButton} onClick={() => navigate(-1)}>
            Volver
          </button>
        </div>
      </header>

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}
      {loading && <div className={styles.box}>Cargando datos...</div>}

      {!loading && (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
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

                        className={styles,input}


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
                        className={styles.input}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.actions}>
            <button className={styles.primaryButton} onClick={handleSave} disabled={saving}>
              {saving ? "Guardando..." : "Guardar notas"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

