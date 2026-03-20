import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { buildAcademicSnapshot } from "../utils/academic";

export default function StudentsByGradePage() {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const gradeName = location.state?.gradeName || "Grado";

  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [scores, setScores] = useState([]);
  const [discipline, setDiscipline] = useState([]);
  const [bimester, setBimester] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, [gradeId]);

  const bimesterActivities = useMemo(() => {
    return activities
      .filter((activity) => Number(activity.bimester) === Number(bimester))
      .sort((a, b) => String(a.activity_date).localeCompare(String(b.activity_date)));
  }, [activities, bimester]);

  const snapshot = useMemo(() => {
    return buildAcademicSnapshot({
      students,
      activities,
      scores,
      discipline,
      currentBimester: Number(bimester),
    });
  }, [students, activities, scores, discipline, bimester]);

  const snapshotMap = useMemo(() => {
    return new Map(snapshot.map((item) => [Number(item.studentId), item]));
  }, [snapshot]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        { data: studentsData, error: studentsError },
        { data: activitiesData, error: activitiesError },
        { data: disciplineData, error: disciplineError },
      ] = await Promise.all([
        supabase
          .from("students")
          .select("*")
          .eq("grade_id", gradeId)
          .order("full_name", { ascending: true }),

        supabase
          .from("activities")
          .select("*")
          .eq("grade_id", gradeId)
          .order("activity_date", { ascending: true }),

        supabase
          .from("discipline_records")
          .select("*")
          .eq("grade_id", gradeId),
      ]);

      if (studentsError) throw studentsError;
      if (activitiesError) throw activitiesError;
      if (disciplineError) throw disciplineError;

      setStudents(studentsData || []);
      setActivities(activitiesData || []);
      setDiscipline(disciplineData || []);

      const activityIds = (activitiesData || []).map((activity) => activity.id);

      if (activityIds.length > 0) {
        const { data: scoresData, error: scoresError } = await supabase
          .from("scores")
          .select("*")
          .in("activity_id", activityIds);

        if (scoresError) throw scoresError;
        setScores(scoresData || []);
      } else {
        setScores([]);
      }
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los datos del grado");
    } finally {
      setLoading(false);
    }
  };

  const getScoreForStudent = (studentId, activityId) => {
    const found = scores.find(
      (item) =>
        Number(item.student_id) === Number(studentId) &&
        Number(item.activity_id) === Number(activityId)
    );

    return found ? found.score : "-";
  };

  const goToProfile = (studentId) => {
    navigate(`/estudiantes/${studentId}`, {
      state: {
        gradeName,
        currentBimester: Number(bimester),
      },
    });
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Libro de notas</p>
          <h1 style={styles.title}>{gradeName}</h1>
          <p style={styles.subtitle}>
            Aquí se muestran las actividades creadas del bimestre y la nota del bimestre por estudiante.
          </p>
        </div>

        <div style={styles.headerButtons}>
          <select
            value={bimester}
            onChange={(e) => setBimester(e.target.value)}
            style={styles.input}
          >
            <option value={1}>Bimestre 1</option>
            <option value={2}>Bimestre 2</option>
            <option value={3}>Bimestre 3</option>
            <option value={4}>Bimestre 4</option>
          </select>

          <button style={styles.secondaryButton} onClick={() => navigate("/grados")}>
            Volver
          </button>
        </div>
      </header>

      {error && <div style={styles.errorBox}>{error}</div>}
      {loading && <div style={styles.box}>Cargando libro de notas...</div>}

      {!loading && (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th>No.</th>
                <th>Estudiante</th>
                {bimesterActivities.map((activity) => (
                  <th key={activity.id}>
                    {activity.title}
                    <br />
                    <small>{activity.total_points} pts</small>
                  </th>
                ))}
                <th>Nota B{bimester}</th>
                <th>Perfil</th>
              </tr>
            </thead>

            <tbody>
              {students.map((student, index) => {
                const item = snapshotMap.get(Number(student.id));

                return (
                  <tr key={student.id}>
                    <td>{index + 1}</td>

                    <td
                      style={styles.clickableName}
                      onClick={() => goToProfile(student.id)}
                    >
                      {student.full_name}
                    </td>

                   {bimesterActivities.map((activity) => (
  <td key={activity.id}>
    <input
      type="number"
      min="0"
      max={activity.total_points}
      step="0.01"
      value={getScoreForStudent(student.id, activity.id)}
  onChange={(e) => {
  const value = e.target.value;

  setScores((prev) => {
    const existing = prev.find(
      (item) =>
        Number(item.student_id) === Number(student.id) &&
        Number(item.activity_id) === Number(activity.id)
    );

    if (existing) {
      return prev.map((item) =>
        Number(item.student_id) === Number(student.id) &&
        Number(item.activity_id) === Number(activity.id)
          ? { ...item, score: value }
          : item
      );
    }

    return [
      ...prev,
      {
        student_id: student.id,
        activity_id: activity.id,
        score: value,
      },
    ];
  });
}}

onBlur={async (e) => {
  const value = e.target.value;

  await supabase.from("scores").upsert(
    {
      activity_id: activity.id,
      student_id: student.id,
      score: Number(value),
    },
    { onConflict: "activity_id,student_id" }
  );
}}
      style={{
        width: "60px",
        border: "none",
        background: "transparent",
        fontSize: "16px",
        fontWeight: "500",
        outline: "none",
      }}
    />
  </td>
))}
                    

                    <td>
                      <strong>{item?.currentBimesterNote ?? 0}</strong>
                    </td>

                    <td>
                      <button
                        style={styles.primaryMini}
                        onClick={() => goToProfile(student.id)}
                      >
                        Ver perfil
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
  input: {
    padding: "12px 14px",
    borderRadius: 12,
    border: "1px solid #cbd5e1",
    fontSize: 14,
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
  clickableName: {
    cursor: "pointer",
    fontWeight: "700",
    color: "#0f172a",
    textDecoration: "underline",
  },
  box: {
    background: "#fff",
    borderRadius: 20,
    padding: 30,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
  errorBox: {
    background: "#fee2e2",
    color: "#991b1b",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    fontWeight: 600,
  },
};