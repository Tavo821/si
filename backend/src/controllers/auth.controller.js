import { successResponse, errorResponse } from "../utils/response.js";

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return errorResponse(res, "Usuario y contraseña son obligatorios", 400);
    }

    if (username === "junior" && password === "020820") {
      return successResponse(
        res,
        {
          user: {
            username: "junior",
            name: "Junior",
          },
          token: "fake-token-junior-2026",
        },
        "Inicio de sesión correcto"
      );
    }

    return errorResponse(res, "Credenciales inválidas", 401);
  } catch (error) {
    return errorResponse(res, "Error al iniciar sesión", 500, error.message);
  }
};