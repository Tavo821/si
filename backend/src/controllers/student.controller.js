import { supabase } from "../config/supabaseClient.js";
import { successResponse, errorResponse } from "../utils/response.js";
import PDFDocument from 'pdfkit';

// 1. Obtener estudiantes por grado
export const getStudentsByGrade = async (req, res) => {
  try {
    const { gradeId } = req.params;
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("grade_id", gradeId)
      .order("full_name", { ascending: true });

    if (error) return errorResponse(res, "No se pudieron obtener los estudiantes", 500, error.message);
    return successResponse(res, data, "Estudiantes obtenidos correctamente");
  } catch (error) {
    return errorResponse(res, "Error al obtener estudiantes", 500, error.message);
  }
};

// 2. Obtener un estudiante por ID (ESTA ES LA QUE FALTA Y CAUSA EL ERROR)
export const getStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    if (error) return errorResponse(res, "No se pudo obtener el estudiante", 500, error.message);
    return successResponse(res, data, "Estudiante obtenido correctamente");
  } catch (error) {
    return errorResponse(res, "Error al obtener estudiante", 500, error.message);
  }
};

// 3. Exportar PDF de asistencia (CON LOGICA ANTI-ERRORES)
export const exportAttendancePDF = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Usamos * en attendance para evitar el error de "column does not exist"
    const { data: student, error } = await supabase
      .from("students")
      .select("full_name, attendance(*)") 
      .eq("id", studentId)
      .single();

    if (error || !student) {
      return errorResponse(res, "No se encontró el estudiante", 404, error?.message);
    }

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Asistencia_${student.full_name.replace(/\s+/g, '_')}.pdf`);
    doc.pipe(res);

    doc.fillColor('#1e293b').fontSize(22).text('REPORTE DE ASISTENCIA', { align: 'center' });
    doc.moveDown();
    doc.fillColor('#000000').fontSize(12).text(`Estudiante: ${student.full_name}`);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    
    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e2e8f0').stroke();
    doc.moveDown();

    if (student.attendance && student.attendance.length > 0) {
      student.attendance.forEach((reg, index) => {
        // Detectamos nombres de columnas automáticamente (fecha/date/created_at)
        const fecha = reg.date || reg.fecha || reg.created_at || "N/A";
        const estado = reg.status || reg.estado || "N/A";
        doc.text(`${index + 1}. Fecha: ${fecha} - Estado: ${estado}`);
      });
    } else {
      doc.text('No hay registros de asistencia.');
    }

    doc.end();
  } catch (error) {
    return errorResponse(res, "Error al generar PDF", 500, error.message);
  }
};

// =============================
// 📅 ASISTENCIA (Ignacio)
// =============================

// Obtener asistencia por grado (y opcional por fecha)
export const getAttendance = async (req, res) => {
  try {
    const { gradeId } = req.params;
    const { date } = req.query;

    let query = supabase
      .from("attendance")
      .select("*")
      .eq("grade_id", gradeId);

    // filtro opcional por fecha
    if (date) {
      query = query.eq("date", date);
    }

    const { data, error } = await query;

    if (error) {
      return errorResponse(
        res,
        "No se pudo obtener la asistencia",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      data,
      "Asistencia obtenida correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al obtener asistencia",
      500,
      error.message
    );
  }
};


// Guardar asistencia
export const saveAttendance = async (req, res) => {
  try {
    const { gradeId } = req.params;
    const attendanceData = req.body;

    // soporta uno o varios registros
    const dataToInsert = Array.isArray(attendanceData)
      ? attendanceData.map(item => ({
          ...item,
          grade_id: gradeId
        }))
      : [{ ...attendanceData, grade_id: gradeId }];

    const { data, error } = await supabase
      .from("attendance")
      .insert(dataToInsert);

    if (error) {
      return errorResponse(
        res,
        "No se pudo guardar la asistencia",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      data,
      "Asistencia guardada correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al guardar asistencia",
      500,
      error.message
    );
  }
};