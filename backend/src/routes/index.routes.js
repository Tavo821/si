import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
import { getStudentsByGrade, getStudentById } from "../controllers/student.controller.js";
import {
  getActivities,
  createActivity,
  deleteActivity,
  getGrades,
  getGradeStats
} from "../controllers/grade.controller.js";
import {
  getScoresByActivity,
  createScore,
  deleteScore
} from "../controllers/score.controller.js";

const router = Router();

router.post("/auth/login", login);

router.get("/grades", getGrades);
router.get("/grades/:gradeId/stats", getGradeStats);

router.get("/grades/:gradeId/students", getStudentsByGrade);
router.get("/students/:studentId", getStudentById);

// rutas de activities
router.get("/grades/:gradeId/activities", getActivities);
router.post("/grades/:gradeId/activities", createActivity);
router.delete("/activities/:activityId", deleteActivity);

// rutas de scores
router.get("/activities/:activityId/scores", getScoresByActivity);
router.post("/activities/:activityId/scores", createScore);
router.delete("/scores/:id", deleteScore);

export default router;
