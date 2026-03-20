export const errorHandler = (err, req, res, next) => {
  console.error("Error capturado:", err);

  return res.status(500).json({
    ok: false,
    message: "Error interno del servidor",
    error: err.message || "Error desconocido",
  });
};