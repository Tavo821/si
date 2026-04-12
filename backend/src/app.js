import express from "express";
import cors from "cors";
import indexRoutes from "./routes/index.routes.js";
import scoresRoutes from "./routes/scores.routes.js";


const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", indexRoutes);
app.use("/api", scoresRoutes);

app.get("/", (req, res) => {
  res.json({
    ok: true,
    message: "Backend del control académico funcionando",
  });
});

export default app;