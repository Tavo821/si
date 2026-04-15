import { supabase } from "../config/supabaseClient.js";
import { errorResponse, successResponse } from "../utils/response.js";
import PDFDocument from 'pdfkit';

// 1. getGrades (Mantenemos el nombre exacto)
export const getGrades = async (req, res) => {
  try {
    const { data, error } = await supabase.from("grades").select("*").order("id", { ascending: true });
    if (error) return errorResponse(res, error.message, 500);
    return successResponse(res, data);
  } catch (err) { return errorResponse(res, err.message, 500); }
};

// 2. getGradeStats (Mantenemos el nombre exacto)
export const getGradeStats = async (req, res) => {
  try {
    const { gradeId } = req.params;
    const { data, error } = await supabase.from("students").select("id").eq("grade_id", gradeId);
    if (error) return errorResponse(res, error.message, 500);
    return successResponse(res, { totalStudents: data.length });
  } catch (err) { return errorResponse(res, err.message, 500); }
};

// 3. exportGradeReportPDF (EL QUE VAMOS A ARREGLAR)
export const exportGradeReportPDF = async (req, res) => {
  try {
    const { gradeId } = req.params;

    // Traer datos del grado (name y section como están en tu tabla)
    const { data: grade, error: gErr } = await supabase
      .from("grades")
      .select("name, section")
      .eq("id", gradeId)
      .single();

    // Traer estudiantes (SOLO columnas que existen en tu captura: full_name, average, attendance_percent)
    const { data: students, error: sErr } = await supabase
      .from("students")
      .select("full_name, average, attendance_percent") 
      .eq("grade_id", gradeId)
      .order("full_name", { ascending: true });

    // Si hay error o no hay alumnos, mandamos el mensaje
    if (gErr || sErr || !students || students.length === 0) {
      return res.status(404).json({ ok: false, message: "No hay datos para este grado" });
    }

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=Reporte_Final.pdf');
    doc.pipe(res);

    // Diseño del encabezado
    doc.rect(0, 0, 612, 60).fill('#1e293b');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(16).text('REPORTE DE GRADO', 50, 22);
    doc.fontSize(10).font('Helvetica').text(`${grade.name} - ${grade.section}`, 50, 40);

    // Columnas fijas para que no se amontone a la derecha
    const colNombre = 50;
    const colAsist = 350; 
    const colPromedio = 480;

    let y = 100;
    doc.fillColor('#334155').font('Helvetica-Bold').fontSize(10);
    doc.text('ESTUDIANTE', colNombre, y);
    doc.text('ASISTENCIA', colAsist, y);
    doc.text('PROMEDIO', colPromedio, y);
    doc.moveTo(50, y + 15).lineTo(550, y + 15).stroke('#1e293b');
    
    y += 30;
    doc.fillColor('#000000').font('Helvetica').fontSize(9);

    students.forEach((s, i) => {
      if (y > 750) { doc.addPage(); y = 50; }

      // Nombre con límite de ancho para que no empuje al promedio
      doc.text(`${i + 1}. ${s.full_name}`, colNombre, y, { width: 280, ellipsis: true });
      doc.text(`${s.attendance_percent || '0'}%`, colAsist, y);
      doc.font('Helvetica-Bold').text(`${s.average || '0.00'}`, colPromedio, y);
      
      doc.font('Helvetica').moveTo(50, y + 15).lineTo(550, y + 15).stroke('#e2e8f0');
      y += 25;
    });

    doc.end();
  } catch (error) {
    return res.status(500).json({ ok: false, message: error.message });
  }
};

// Final PDF version