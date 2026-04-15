import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import styles from './GradeStatsPage.module.css'

export default function GradeStatsPage() {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const gradeName = location.state?.gradeName || "Grado";

  const statsStorageKey = `grade:${gradeId}:statsBimester`;
  const statsStoredBimester = Number(localStorage.getItem(statsStorageKey) ?? 1);
  const statsQueryBimester = Number(new URLSearchParams(location.search).get("bimester") ?? location.state?.currentBimester ?? statsStoredBimester ?? 1);

  const [stats, setStats] = useState(null);
  const [bimester, setBimester] = useState(statsQueryBimester);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const nextBimester = Number(new URLSearchParams(location.search).get("bimester") ?? location.state?.currentBimester ?? localStorage.getItem(statsStorageKey) ?? 1);
    setBimester(nextBimester);
  }, [gradeId, location.search, location.state?.currentBimester, statsStorageKey]);

  useEffect(() => {
    localStorage.setItem(statsStorageKey, String(bimester));
  }, [statsStorageKey, bimester]);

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
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.badge}>Estadísticas generales</p>
          <h1 className={styles.title}>{gradeName}</h1>
          <p className={styles.subtitle}>
            Resumen del rendimiento, asistencia y disciplina del grado.
          </p>
        </div>

        <div className={styles.headerButtons}>
          <select
            value={bimester}
            onChange={(e) => {
              const value = Number(e.target.value);
              setBimester(value);
              localStorage.setItem(statsStorageKey, String(value));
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
      {loading && <div className={styles.box}>Cargando estadísticas...</div>}

      {!loading && stats && (
        <div className={styles.grid}>
          <div className={styles.card}>
            <p className={styles.cardLabel}>Total de estudiantes</p>
            <h2 className={styles.bigNumber}>{stats.totalStudents}</h2>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Promedio final del grupo</p>
            <h2 className={styles.bigNumber}>{stats.finalAverage}</h2>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Ganando</p>
            <h2 className={styles.bigNumber}>{stats.approved}</h2>
            <p className={styles.percent}>{stats.approvedPercent}%</p>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Perdiendo</p>
            <h2 className={styles.bigNumber}>{stats.risk}</h2>
            <p className={styles.percent}>{stats.riskPercent}%</p>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Asistencias</p>
            <h2 className={styles.bigNumber}>{stats.presentCount}</h2>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Ausencias</p>
            <h2 className={styles.bigNumber}>{stats.absentCount}</h2>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Permisos</p>
            <h2 className={styles.bigNumber}>{stats.permissionCount}</h2>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Actividades del bimestre</p>
            <h2 className={styles.bigNumber}>{stats.activitiesCount}</h2>
          </div>

          <div className={styles.card}>
            <p className={styles.cardLabel}>Descuento total por disciplina</p>
            <h2 className={styles.bigNumber}>{stats.disciplineTotal}</h2>
          </div>
        </div>
      )}
    </div>
  );
}

