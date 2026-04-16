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

//ACTIVIDADES 

export const getActivities = async (req, res) => {
  try {
    const { gradeId } = req.params;

    const { data, error } = await supabase
      .from("activities")
      .select("*")
      .eq("grade_id", gradeId)
      .order("created_at", { ascending: true });

    if (error) {
      return errorResponse(
        res,
        "No se pudieron obtener las actividades",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      data,
      "Actividades obtenidas correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al obtener actividades",
      500,
      error.message
    );
  }
};

//CREAR ACTIVIDADES
export const createActivity = async (req, res) => {
  try {
    const { gradeId } = req.params;
    const { title, type, total_points, bimester, activity_date } = req.body;

    // Validación básica
    if (!title || !type || !total_points || !bimester || !activity_date) {
      return errorResponse(res, "Todos los campos son obligatorios", 400);
    }

    const { data, error } = await supabase
      .from("activities")
      .insert([
        {
          title,
          type,
          total_points,
          bimester,
          activity_date,
          grade_id: gradeId,
        },
      ])
      .select();

    if (error) {
      return errorResponse(
        res,
        "No se pudo crear la actividad",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      data,
      "Actividad creada correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al crear actividad",
      500,
      error.message
    );
  }
};

//ELIMINAR ACTIVIDAD
export const deleteActivity = async (req, res) => {
  try {
    const { activityId } = req.params;

    const { error } = await supabase
      .from("activities")
      .delete()
      .eq("id", activityId);

    if (error) {
      return errorResponse(
        res,
        "No se pudo eliminar la actividad",
        500,
        error.message
      );
    }

    return successResponse(
      res,
      null,
      "Actividad eliminada correctamente"
    );
  } catch (error) {
    return errorResponse(
      res,
      "Error al eliminar actividad",
      500,
      error.message
    );
  }
};