import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { buildAcademicSnapshot } from "../utils/academic";
import styles from './StudentsByGradePage.module.css'

export default function StudentsByGradePage() {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const gradeName = location.state?.gradeName || "Grado";

  const storageKey = `grade:${gradeId}:studentsBimester`;
  const storedBimester = Number(localStorage.getItem(storageKey) ?? 1);
  const queryBimester = Number(new URLSearchParams(location.search).get("bimester") ?? location.state?.currentBimester ?? storedBimester ?? 1);

  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [scores, setScores] = useState([]);
  const [discipline, setDiscipline] = useState([]);
  const [bimester, setBimester] = useState(queryBimester);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const nextBimester = Number(new URLSearchParams(location.search).get("bimester") ?? location.state?.currentBimester ?? localStorage.getItem(storageKey) ?? 1);
    setBimester(nextBimester);
  }, [gradeId, location.search, location.state?.currentBimester, storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, String(bimester));
  }, [storageKey, bimester]);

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
        from: "studentsByGrade",
        gradeName,
        currentBimester: Number(bimester),
      },
    });
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.badge}>Libro de notas</p>
          <h1 className={styles.title}>{gradeName}</h1>
          <p className={styles.subtitle}>
            Aquí se muestran las actividades creadas del bimestre y la nota del bimestre por estudiante.
          </p>
        </div>

        <div className={styles.headerButtons}>
          <select
            value={bimester}
            onChange={(e) => {
              const value = Number(e.target.value);
              setBimester(value);
              localStorage.setItem(storageKey, String(value));
              navigate(`${location.pathname}?bimester=${value}`, {
                replace: true,
                state: {
                  ...location.state,
                  currentBimester: value,
                },
              });
            }}
            className={styles.input}
          >
            <option value={1}>Bimestre 1</option>
            <option value={2}>Bimestre 2</option>
            <option value={3}>Bimestre 3</option>
            <option value={4}>Bimestre 4</option>
          </select>

          <button className={styles.secondaryButton} onClick={() => navigate("/grados")}>
            Volver
          </button>
        </div>
      </header>

      {error && <div className={styles.errorBox}>{error}</div>}
      {loading && <div className={styles.box}>Cargando libro de notas...</div>}

      {!loading && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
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
                      className={styles.clickableName}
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
                        className={styles.primaryMini}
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

