import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";

export default function GradeStatsPage() {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const gradeName = location.state?.gradeName || "Grado";

  const [stats, setStats] = useState(null);
  const [bimester, setBimester] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, [gradeId, bimester]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        { data: students, error: studentsError },
        { data: attendance, error: attendanceError },
        { data: activities, error: activitiesError },
        { data: discipline, error: disciplineError },
      ] = await Promise.all([
        supabase.from("students").select("*").eq("grade_id", gradeId),
        supabase.from("attendance").select("*").eq("grade_id", gradeId).eq("bimester", bimester),
        supabase.from("activities").select("*").eq("grade_id", gradeId).eq("bimester", bimester),
        supabase.from("discipline_records").select("*").eq("grade_id", gradeId).eq("bimester", bimester),
      ]);

      if (studentsError) throw studentsError;
      if (attendanceError) throw attendanceError;
      if (activitiesError) throw activitiesError;
      if (disciplineError) throw disciplineError;

      const totalStudents = students.length;
      const totalAverage = students.reduce((acc, s) => acc + Number(s.average || 0), 0);
      const approved = students.filter((s) => Number(s.average || 0) >= 60).length;
      const risk = students.filter((s) => Number(s.average || 0) < 60).length;

      const presentCount = attendance.filter((a) => a.status === "present").length;
      const absentCount = attendance.filter((a) => a.status === "absent").length;
      const permissionCount = attendance.filter((a) => a.status === "permission").length;
      const disciplineTotal = discipline.reduce((acc, d) => acc + Number(d.points_discount || 0), 0);

      setStats({
        totalStudents,
        finalAverage: totalStudents ? Number((totalAverage / totalStudents).toFixed(2)) : 0,
        approved,
        risk,
        approvedPercent: totalStudents ? Number(((approved / totalStudents) * 100).toFixed(2)) : 0,
        riskPercent: totalStudents ? Number(((risk / totalStudents) * 100).toFixed(2)) : 0,
        presentCount,
        absentCount,
        permissionCount,
        activitiesCount: activities.length,
        disciplineTotal: Number(disciplineTotal.toFixed(2)),
      });
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar las estadísticas del grado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Estadísticas generales</p>
          <h1 style={styles.title}>{gradeName}</h1>
          <p style={styles.subtitle}>
            Resumen del rendimiento, asistencia y disciplina del grado.
          </p>
        </div>

        <div style={styles.headerButtons}>
          <select
            value={bimester}
            onChange={(e) => setBimester(Number(e.target.value))}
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
      {loading && <div style={styles.box}>Cargando estadísticas...</div>}

      {!loading && stats && (
        <div style={styles.grid}>
          <div style={styles.card}>
            <p style={styles.cardLabel}>Total de estudiantes</p>
            <h2 style={styles.bigNumber}>{stats.totalStudents}</h2>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Promedio final del grupo</p>
            <h2 style={styles.bigNumber}>{stats.finalAverage}</h2>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Ganando</p>
            <h2 style={styles.bigNumber}>{stats.approved}</h2>
            <p style={styles.percent}>{stats.approvedPercent}%</p>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Perdiendo</p>
            <h2 style={styles.bigNumber}>{stats.risk}</h2>
            <p style={styles.percent}>{stats.riskPercent}%</p>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Asistencias</p>
            <h2 style={styles.bigNumber}>{stats.presentCount}</h2>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Ausencias</p>
            <h2 style={styles.bigNumber}>{stats.absentCount}</h2>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Permisos</p>
            <h2 style={styles.bigNumber}>{stats.permissionCount}</h2>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Actividades del bimestre</p>
            <h2 style={styles.bigNumber}>{stats.activitiesCount}</h2>
          </div>

          <div style={styles.card}>
            <p style={styles.cardLabel}>Descuento total por disciplina</p>
            <h2 style={styles.bigNumber}>{stats.disciplineTotal}</h2>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f1f5f9", padding: 32 },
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
  secondaryButton: {
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#0f172a",
    padding: "12px 16px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 600,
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 20,
  },
  card: {
    background: "#fff",
    borderRadius: 24,
    padding: 24,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
  },
  cardLabel: { margin: 0, color: "#64748b", fontSize: 14, fontWeight: 600 },
  bigNumber: { margin: "10px 0", fontSize: 36, color: "#0f172a" },
  percent: { margin: 0, color: "#475569", fontWeight: 600 },
};