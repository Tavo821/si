import { supabase } from "../config/supabaseClient.js";
import { successResponse, errorResponse } from "../utils/response.js";

export const getStudentsByGrade = async (req, res) => {
  try {
    const { gradeId } = req.params;

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("grade_id", gradeId)
      .order("full_name", { ascending: true });

    if (error) {
      return errorResponse(
        res,
        "No se pudieron obtener los estudiantes",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      data,
      "Estudiantes obtenidos correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al obtener estudiantes",
      500,
      error.message
    );
  }
};

export const getStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    if (error) {
      return errorResponse(
        res,
        "No se pudo obtener el estudiante",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      data,
      "Estudiante obtenido correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al obtener estudiante",
      500,
      error.message
    );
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