import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import { buildAcademicSnapshot, getTodayLocalDate } from "../utils/academic";

export default function StudentProfilePage() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const gradeName = location.state?.gradeName || "Grado";
  const initialBimester = location.state?.currentBimester || 1;

  const [student, setStudent] = useState(null);
  const [activities, setActivities] = useState([]);
  const [scores, setScores] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [discipline, setDiscipline] = useState([]);
  const [currentBimester, setCurrentBimester] = useState(initialBimester);

  const [disciplineForm, setDisciplineForm] = useState({
    bimester: initialBimester,
    discipline_date: getTodayLocalDate(),
    points_discount: 1,
    reason: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingDiscipline, setSavingDiscipline] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudentData();
  }, [studentId]);

  const snapshot = useMemo(() => {
    if (!student) return null;

    const result = buildAcademicSnapshot({
      students: [student],
      activities,
      scores,
      discipline,
      currentBimester: Number(currentBimester),
    });

    return result[0] || null;
  }, [student, activities, scores, discipline, currentBimester]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const { data: studentData, error: studentError } = await supabase
        .from("students")
        .select("*")
        .eq("id", studentId)
        .single();

      if (studentError) throw studentError;
      setStudent(studentData);

      const gradeId = studentData.grade_id;

      const [
        { data: activitiesData, error: activitiesError },
        { data: scoresData, error: scoresError },
        { data: attendanceData, error: attendanceError },
        { data: disciplineData, error: disciplineError },
      ] = await Promise.all([
        supabase.from("activities").select("*").eq("grade_id", gradeId).order("activity_date", { ascending: true }),
        supabase.from("scores").select("*").eq("student_id", studentId),
        supabase.from("attendance").select("*").eq("student_id", studentId).order("attendance_date", { ascending: false }),
        supabase.from("discipline_records").select("*").eq("student_id", studentId).order("discipline_date", { ascending: false }),
      ]);

      if (activitiesError) throw activitiesError;
      if (scoresError) throw scoresError;
      if (attendanceError) throw attendanceError;
      if (disciplineError) throw disciplineError;

      setActivities(activitiesData || []);
      setScores(scoresData || []);
      setAttendance(attendanceData || []);
      setDiscipline(disciplineData || []);
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar el perfil del estudiante");
    } finally {
      setLoading(false);
    }
  };

  const handleDisciplineChange = (e) => {
    setDisciplineForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSaveDiscipline = async (e) => {
    e.preventDefault();

    try {
      setSavingDiscipline(true);
      setError("");
      setMessage("");

      const { error } = await supabase.from("discipline_records").insert({
        student_id: Number(studentId),
        grade_id: Number(student.grade_id),
        bimester: Number(disciplineForm.bimester),
        discipline_date: disciplineForm.discipline_date,
        points_discount: Number(disciplineForm.points_discount),
        reason: disciplineForm.reason,
      });

      if (error) throw error;

      setMessage("Descuento por disciplina guardado correctamente");
      setDisciplineForm((prev) => ({
        ...prev,
        discipline_date: getTodayLocalDate(),
        points_discount: 1,
        reason: "",
      }));

      fetchStudentData();
    } catch (err) {
      console.error(err);
      setError("No se pudo guardar la disciplina");
    } finally {
      setSavingDiscipline(false);
    }
  };

  const bimesterNotesMap = useMemo(() => {
    if (!snapshot) return new Map();
    return new Map(snapshot.bimesterNotes.map((item) => [Number(item.bimester), item]));
  }, [snapshot]);

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Perfil individual</p>
          <h1 style={styles.title}>{student?.full_name || "Estudiante"}</h1>
          <p style={styles.subtitle}>{gradeName}</p>
        </div>

        <div style={styles.headerButtons}>
          <select
            value={currentBimester}
            onChange={(e) => {
              setCurrentBimester(Number(e.target.value));
              setDisciplineForm((prev) => ({ ...prev, bimester: Number(e.target.value) }));
            }}
            style={styles.input}
          >
            <option value={1}>Bimestre 1</option>
            <option value={2}>Bimestre 2</option>
            <option value={3}>Bimestre 3</option>
            <option value={4}>Bimestre 4</option>
          </select>

          <button style={styles.secondaryButton} onClick={fetchStudentData}>
            Actualizar
          </button>
          <button style={styles.primaryButton} onClick={() => navigate(-1)}>
            Volver
          </button>
        </div>
      </header>

      {message && <div style={styles.successBox}>{message}</div>}
      {error && <div style={styles.errorBox}>{error}</div>}
      {loading && <div style={styles.box}>Cargando perfil...</div>}

      {!loading && student && snapshot && (
        <>
          <div style={styles.grid}>
            <div style={styles.card}>
              <p style={styles.cardLabel}>Nota B{currentBimester}</p>
              <h2 style={styles.bigNumber}>{snapshot.currentBimesterNote}</h2>
            </div>

            <div style={styles.card}>
              <p style={styles.cardLabel}>Le falta para ganar B{currentBimester}</p>
              <h2 style={styles.bigNumber}>{snapshot.pointsNeededToPassBimester}</h2>
            </div>

            <div style={styles.card}>
              <p style={styles.cardLabel}>Descuento disciplina B{currentBimester}</p>
              <h2 style={styles.bigNumber}>{snapshot.currentDisciplineDiscount}</h2>
            </div>

            <div style={styles.card}>
              <p style={styles.cardLabel}>Promedio final</p>
              <h2 style={styles.bigNumber}>{snapshot.finalAverage}</h2>
            </div>

            <div style={styles.card}>
              <p style={styles.cardLabel}>Nota final</p>
              <h2 style={styles.bigNumber}>{snapshot.finalGrade}</h2>
            </div>

            <div style={styles.card}>
              <p style={styles.cardLabel}>Mejoría</p>
              <h2 style={styles.mediumText}>{snapshot.improvementLabel}</h2>
              <p style={styles.description}>{snapshot.improvementDescription}</p>
            </div>
          </div>

          <div style={styles.sectionCard}>
            <h2>Notas por bimestre</h2>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th>Bimestre</th>
                  <th>Promedio de actividades</th>
                  <th>Disciplina</th>
                  <th>Nota de bimestre</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4].map((b) => {
                  const item = bimesterNotesMap.get(Number(b));
                  return (
                    <tr key={b}>
                      <td>{b}</td>
                      <td>{item?.rawAverage ?? 0}</td>
                      <td>{item?.disciplineDiscount ?? 0}</td>
                      <td><strong>{item?.finalNote ?? 0}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={styles.sectionGrid}>
            <form style={styles.sectionCard} onSubmit={handleSaveDiscipline}>
              <h2>Registrar disciplina</h2>

              <div style={styles.formGrid}>
                <select
                  name="bimester"
                  value={disciplineForm.bimester}
                  onChange={handleDisciplineChange}
                  style={styles.input}
                >
                  <option value={1}>Bimestre 1</option>
                  <option value={2}>Bimestre 2</option>
                  <option value={3}>Bimestre 3</option>
                  <option value={4}>Bimestre 4</option>
                </select>

                <input
                  type="date"
                  name="discipline_date"
                  value={disciplineForm.discipline_date}
                  onChange={handleDisciplineChange}
                  style={styles.input}
                />

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="points_discount"
                  value={disciplineForm.points_discount}
                  onChange={handleDisciplineChange}
                  placeholder="Puntos a descontar"
                  style={styles.input}
                />

                <input
                  type="text"
                  name="reason"
                  value={disciplineForm.reason}
                  onChange={handleDisciplineChange}
                  placeholder="Motivo"
                  style={styles.input}
                  required
                />
              </div>

              <button style={styles.primaryButton} type="submit" disabled={savingDiscipline}>
                {savingDiscipline ? "Guardando..." : "Guardar disciplina"}
              </button>
            </form>

            <div style={styles.sectionCard}>
              <h2>Asistencia</h2>
              <p><strong>Asistencia:</strong> {student.attendance_percent}%</p>
              <p><strong>Faltas:</strong> {student.absences_count}</p>
              <p><strong>Permisos:</strong> {student.permissions_count}</p>
            </div>
          </div>

          <div style={styles.sectionCard}>
            <h2>Historial de disciplina</h2>
            {discipline.length === 0 ? (
              <p>No hay descuentos por disciplina registrados.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Bimestre</th>
                    <th>Descuento</th>
                    <th>Motivo</th>
                  </tr>
                </thead>
                <tbody>
                  {discipline.map((item) => (
                    <tr key={item.id}>
                      <td>{item.discipline_date}</td>
                      <td>{item.bimester}</td>
                      <td>{item.points_discount}</td>
                      <td>{item.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={styles.sectionCard}>
            <h2>Historial de asistencia</h2>
            {attendance.length === 0 ? (
              <p>No hay asistencia registrada todavía.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Bimestre</th>
                    <th>Estado</th>
                    <th>Observación</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((item) => (
                    <tr key={item.id}>
                      <td>{item.attendance_date}</td>
                      <td>{item.bimester}</td>
                      <td>{item.status}</td>
                      <td>{item.note || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f1f5f9", padding: 32 },
  header: {
    background: "#ffffff",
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
  badge: { margin: 0, fontSize: 13, color: "#64748b", fontWeight: 600 },
  title: { margin: "6px 0", fontSize: 32, color: "#0f172a" },
  subtitle: { margin: 0, color: "#475569" },
  headerButtons: { display: "flex", gap: 12, flexWrap: "wrap" },
  input: {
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: 20,
    marginBottom: 24,
  },
  sectionGrid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: 20,
    marginBottom: 24,
  },
  card: {
    background: "#fff",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
  sectionCard: {
    background: "#fff",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: 24,
    overflowX: "auto",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 12,
    marginBottom: 16,
  },
  table: { width: "100%", borderCollapse: "collapse" },
  cardLabel: { margin: 0, color: "#64748b", fontSize: 14, fontWeight: 600 },
  bigNumber: { margin: "10px 0 0 0", fontSize: 36, color: "#0f172a" },
  mediumText: { margin: "10px 0 0 0", fontSize: 22, color: "#0f172a" },
  description: { marginTop: 12, color: "#475569", lineHeight: 1.5 },
};