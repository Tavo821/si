import express from "express";
import {
  getScoresByActivity,
  createScore,
  deleteScore
} from "../controllers/scores.controller.js";

const router = express.Router();

router.get("/activities/:activityId/scores", getScoresByActivity);

router.post("/activities/:activityId/scores", createScore);

router.delete("/scores/:id", deleteScore);

export default router;