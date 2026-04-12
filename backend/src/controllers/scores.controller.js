import { supabase } from "../config/supabaseClient.js";

// GET scores por actividad
export const getScoresByActivity = async (req, res) => {
  const { activityId } = req.params;

  const { data, error } = await supabase
    .from("scores")
    .select("*")
    .eq("activity_id", activityId);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
};

// POST crear score
export const createScore = async (req, res) => {
  const { activityId } = req.params;
  const { student_id, score } = req.body;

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
    return res.status(500).json({ error: error.message });
  }

  res.json({
    message: "Score guardado correctamente",
    data
  });
  
};

// DELETE para eliminar
export const deleteScore = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from("scores")
    .delete()
    .eq("id", id);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({
    message: "Score eliminado correctamente"
  });
};