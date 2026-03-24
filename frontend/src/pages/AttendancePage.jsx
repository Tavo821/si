import { generarPDFAsistencia } from "../pdfAsistencia";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";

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

  const [students, setStudents] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(getTodayLocalDate());
  const [bimester, setBimester] = useState(1);
  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudents();
  }, [gradeId]);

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
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.badge}>Asistencia</p>
          <h1 style={styles.title}>{gradeName}</h1>
          <p style={styles.subtitle}>
            Marca presente, ausente o permiso para cada estudiante.
          </p>
        </div>

        <button style={styles.secondaryButton} onClick={() => navigate("/grados")}>
          Volver
        </button>
      </header>

      <div style={styles.filters}>
        <div style={styles.filterBox}>
          <label>Fecha</label>
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            style={styles.input}
          />
        </div>

        <div style={styles.filterBox}>
          <label>Bimestre</label>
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
        </div>

        <div style={styles.summaryCard}><strong>Presentes:</strong> {summary.present}</div>
        <div style={styles.summaryCard}><strong>Ausentes:</strong> {summary.absent}</div>
        <div style={styles.summaryCard}><strong>Permisos:</strong> {summary.permission}</div>
      </div>

      {message && <div style={styles.successBox}>{message}</div>}
      {error && <div style={styles.errorBox}>{error}</div>}
      {loading && <div style={styles.box}>Cargando estudiantes...</div>}

      {!loading && (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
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
                        style={styles.input}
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
                        style={styles.input}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

         <div style={styles.actions}>
  <button
    style={styles.secondaryButton}
    onClick={() => generarPDFAsistencia(students, rows, attendanceDate)}
  >
    Descargar PDF
  </button>

  <button style={styles.primaryButton} onClick={handleSave} disabled={saving}>
    {saving ? "Guardando..." : "Guardar asistencia"}
  </button>
</div>
        </>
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
  filters: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 16,
    marginBottom: 20,
  },
  filterBox: {
    background: "#fff",
    borderRadius: 20,
    padding: 16,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  summaryCard: {
    background: "#fff",
    borderRadius: 20,
    padding: 16,
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    display: "flex",
    alignItems: "center",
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
  table: { width: "100%", borderCollapse: "collapse" },
  actions: {
  marginTop: 20,
  display: "flex",
  justifyContent: "space-between", 
  alignItems: "center",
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
    border: "none",
    background: "#0f172a",
    color: "#fff",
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