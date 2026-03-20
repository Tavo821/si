import { supabase } from "../config/supabaseClient.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const getGrades = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("grades")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      return errorResponse(res, "No se pudieron obtener los grados", 500, error.message);
    }

    return successResponse(res, data, "Grados obtenidos correctamente");
  } catch (error) {
    return errorResponse(res, "Error al obtener grados", 500, error.message);
  }
};

export const getGradeStats = async (req, res) => {
  try {
    const { gradeId } = req.params;

    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select("*")
      .eq("grade_id", gradeId);

    if (studentsError) {
      return errorResponse(res, "No se pudieron obtener los estudiantes del grado", 500, studentsError.message);
    }

    const totalStudents = students.length;

    let average = 0;
    let approved = 0;
    let risk = 0;

    students.forEach((student) => {
      const avg = Number(student.average || 0);
      average += avg;

      if (avg >= 60) approved++;
      if (avg < 60) risk++;
    });

    const gradeAverage = totalStudents > 0 ? (average / totalStudents).toFixed(2) : 0;

    const stats = {
      totalStudents,
      gradeAverage: Number(gradeAverage),
      approved,
      risk,
      approvedPercent: totalStudents > 0 ? ((approved / totalStudents) * 100).toFixed(2) : 0,
      riskPercent: totalStudents > 0 ? ((risk / totalStudents) * 100).toFixed(2) : 0,
    };

    return successResponse(res, stats, "Estadísticas del grado obtenidas correctamente");
  } catch (error) {
    return errorResponse(res, "Error al obtener estadísticas del grado", 500, error.message);
  }
};