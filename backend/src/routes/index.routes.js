import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
import { getGrades, getGradeStats } from "../controllers/grade.controller.js";
import { getStudentsByGrade, getStudentById } from "../controllers/student.controller.js";

const router = Router();

router.post("/auth/login", login);

router.get("/grades", getGrades);
router.get("/grades/:gradeId/stats", getGradeStats);

router.get("/grades/:gradeId/students", getStudentsByGrade);
router.get("/students/:studentId", getStudentById);

export default router;