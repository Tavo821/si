import { generarPDFAsistencia } from "../pdfAsistencia";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import styles from './AttendancePage.module.css'
function getTodayLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AttendancePage() {
  const { gradeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const gradeName = location.state?.gradeName || "Grado";

  const attendanceStorageKey = `grade:${gradeId}:attendanceBimester`;
  const attendanceStoredBimester = Number(localStorage.getItem(attendanceStorageKey) ?? 1);
  const attendanceQueryBimester = Number(new URLSearchParams(location.search).get("bimester") ?? location.state?.currentBimester ?? attendanceStoredBimester ?? 1);

  const [students, setStudents] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(getTodayLocalDate());
  const [bimester, setBimester] = useState(attendanceQueryBimester);
  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudents();
  }, [gradeId]);

  useEffect(() => {
    const nextBimester = Number(new URLSearchParams(location.search).get("bimester") ?? location.state?.currentBimester ?? localStorage.getItem(attendanceStorageKey) ?? 1);
    setBimester(nextBimester);
  }, [gradeId, location.search, location.state?.currentBimester, attendanceStorageKey]);

  useEffect(() => {
    localStorage.setItem(attendanceStorageKey, String(bimester));
  }, [attendanceStorageKey, bimester]);

  useEffect(() => {
    if (students.length > 0) {
      fetchAttendanceForDate();
    }
  }, [attendanceDate, students]);

  const summary = useMemo(() => {
    const values = Object.values(rows);
    return {
      present: values.filter((v) => v.status === "present").length,
      absent: values.filter((v) => v.status === "absent").length,
      permission: values.filter((v) => v.status === "permission").length,
    };
  }, [rows]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("grade_id", gradeId)
        .order("full_name", { ascending: true });

      if (error) throw error;

      const studentsData = data || [];
      setStudents(studentsData);

      const initialRows = {};
      studentsData.forEach((student) => {
        initialRows[student.id] = {
          status: "present",
          note: "",
        };
      });
      setRows(initialRows);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los estudiantes");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceForDate = async () => {
    try {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("grade_id", gradeId)
        .eq("attendance_date", attendanceDate);

      if (error) throw error;

      if (!data || data.length === 0) return;

      setRows((prev) => {
        const updated = { ...prev };
        data.forEach((item) => {
          updated[item.student_id] = {
            status: item.status,
            note: item.note || "",
          };
        });
        return updated;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setRows((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
      },
    }));
  };

  const handleNoteChange = (studentId, note) => {
    setRows((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        note,
      },
    }));
  };

  const updateAttendanceStatsInStudents = async () => {
    const { data: allAttendance, error } = await supabase
      .from("attendance")
      .select("student_id, status")
      .eq("grade_id", gradeId);

    if (error) throw error;

    const studentUpdates = students.map((student) => {
      const records = (allAttendance || []).filter(
        (row) => Number(row.student_id) === Number(student.id)
      );

      const total = records.length;
      const present = records.filter((r) => r.status === "present").length;
      const absent = records.filter((r) => r.status === "absent").length;
      const permission = records.filter((r) => r.status === "permission").length;

      const attendancePercent =
        total > 0 ? Number(((present / total) * 100).toFixed(2)) : 0;

      return {
        id: student.id,
        attendance_percent: attendancePercent,
        absences_count: absent,
        permissions_count: permission,
      };
    });

    for (const item of studentUpdates) {
      const { error: updateError } = await supabase
        .from("students")
        .update({
          attendance_percent: item.attendance_percent,
          absences_count: item.absences_count,
          permissions_count: item.permissions_count,
        })
        .eq("id", item.id);

      if (updateError) throw updateError;
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = students.map((student) => ({
        student_id: student.id,
        grade_id: Number(gradeId),
        attendance_date: attendanceDate,
        bimester: Number(bimester),
        status: rows[student.id]?.status || "present",
        note: rows[student.id]?.note || "",
      }));

      const { error } = await supabase
        .from("attendance")
        .upsert(payload, { onConflict: "student_id,attendance_date" });

      if (error) throw error;

      await updateAttendanceStatsInStudents();
      setMessage("Asistencia guardada correctamente");
    } catch (err) {
      console.error(err);
      setError("No se pudo guardar la asistencia");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.badge}>Asistencia</p>
          <h1 className={styles.title}>{gradeName}</h1>
          <p className={styles.subtitle}>
            Marca presente, ausente o permiso para cada estudiante.
          </p>
        </div>

        <button className={styles.secondaryButton} onClick={() => navigate("/grados")}>
          Volver
        </button>
      </header>

      <div className={styles.filters}>
        <div className={styles.filterBox}>
          <label>Fecha</label>
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            className={styles.input}
          />
        </div>

        <div className={styles.filterBox}>
          <label>Bimestre</label>
          <select
            value={bimester}
            onChange={(e) => {
              const value = Number(e.target.value);
              setBimester(value);
              localStorage.setItem(attendanceStorageKey, String(value));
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
        </div>

        <div className={styles.summaryCard}><strong>Presentes:</strong> {summary.present}</div>
        <div className={styles.summaryCard}><strong>Ausentes:</strong> {summary.absent}</div>
        <div className={styles.summaryCard}><strong>Permisos:</strong> {summary.permission}</div>
      </div>

      {message && <div className={styles.successBox}>{message}</div>}
      {error && <div className={styles.errorBox}>{error}</div>}
      {loading && <div className={styles.box}>Cargando estudiantes...</div>}

      {!loading && (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Estudiante</th>
                  <th>Estado</th>
                  <th>Observación</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>{student.full_name}</td>
                    <td>
                      <select
                        value={rows[student.id]?.status || "present"}
                        onChange={(e) => handleStatusChange(student.id, e.target.value)}
                        className={styles.input}
                      >
                        <option value="present">Presente</option>
                        <option value="absent">Ausente</option>
                        <option value="permission">Permiso</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="text"
                        value={rows[student.id]?.note || ""}
                        onChange={(e) => handleNoteChange(student.id, e.target.value)}
                        placeholder="Motivo u observación"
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
              {saving ? "Guardando..." : "Guardar asistencia"}
            </button>
          </div>
          <div className={styles.actions}>
            <button
              className={styles.primaryButton}
              onClick={() => generarPDFAsistencia(students, rows, attendanceDate)}
            >
              Descargar PDF
              </button>
          </div>
        </>
      )}
    </div>
  );
}

