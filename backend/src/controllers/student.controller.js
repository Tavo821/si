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

// Obtener asistencia
export const getAttendance = async (req, res) => {
  try {
    const { gradeId } = req.params;
    const { attendance_date } = req.query;

    let query = supabase
      .from("attendance")
      .select("*")
      .eq("grade_id", gradeId);

    if (attendance_date) {
      query = query.eq("attendance_date", attendance_date);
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

    const dataToUpsert = Array.isArray(attendanceData)
      ? attendanceData.map(item => ({
          ...item,
          grade_id: gradeId
        }))
      : [{ ...attendanceData, grade_id: gradeId }];

    const { data, error } = await supabase
      .from("attendance")
      .upsert(dataToUpsert)
      .select();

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