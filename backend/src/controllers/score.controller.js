import { supabase } from "../config/supabaseClient.js";
import { successResponse, errorResponse } from "../utils/response.js";

// GET scores por actividad
export const getScoresByActivity = async (req, res) => { 
  try {
    const { activityId } = req.params;

    const { data, error } = await supabase
      .from("scores")
      .select("*")
      .eq("activity_id", activityId);

    if (error) {
      return errorResponse(res, error.message);
    }

    return successResponse(
      res,
      data,
      "Scores obtenidos correctamente"
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// POST crear score
export const createScore = async (req, res) => { 
  try {
    const { activityId } = req.params;
    const { student_id, score } = req.body;

    // Validación
    if (!student_id || score === undefined) {
      return errorResponse(res, "student_id y score son requeridos");
    }

    const { data, error } = await supabase
      .from("scores")
      .insert([
        {
          activity_id: activityId,
          student_id,
          score
        }
      ])
      .select();

    if (error) {
      return errorResponse(res, error.message);
    }

    return successResponse(
      res,
      data,
      "Score guardado correctamente"
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// DELETE para eliminar
export const deleteScore = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("scores")
      .delete()
      .eq("id", id);

    if (error) {
      return errorResponse(res, error.message);
    }

    return successResponse(
      res,
      null,
      "Score eliminado correctamente"
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};