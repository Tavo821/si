import { successResponse, errorResponse } from "../utils/response.js";
import * as authService from "../services/auth.service.js";

export const login = async (req, res) => {
  try {
    // 1. Extraemos username en lugar de email
    const { username, password } = req.body;

    if (!username || !password) {
      return errorResponse(res, "El usuario y la contraseña son obligatorios", 400);
    }

    // 2. Llamamos al servicio con el nuevo parámetro
    const user = await authService.login(username, password);

    if (!user) {
      return errorResponse(res, "Credenciales inválidas", 401);
    }

    // 3. Respondemos con los datos del usuario (id, username y nombre)
    return successResponse(
      res,
      {
        user: {
          id: user.id,
          username: user.username,
          name: user.nombre, 
        },
        token: "session-token-" + user.id,
      },
      "Inicio de sesión correcto"
    );
  } catch (error) {
    return errorResponse(res, "Error al iniciar sesión", 500, error.message);
  }
};

//Cambio final

