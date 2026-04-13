import { supabase } from "../config/supabaseClient.js";

export const login = async (username, password) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('username', username) // Antes decía 'email'
    .eq('password', password)
    .single();

  if (error || !data) return null;
  return data;
};

// Cambio final
