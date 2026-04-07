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