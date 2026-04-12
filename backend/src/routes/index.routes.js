import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
import { getGrades, getGradeStats } from "../controllers/grade.controller.js";
import { getStudentsByGrade, getStudentById } from "../controllers/student.controller.js";
import {
    getActivities,
    createActivity,
    deleteActivity
} from "../controllers/grade.controller.js";

const router = Router();

router.post("/auth/login", login);

router.get("/grades", getGrades);
router.get("/grades/:gradeId/stats", getGradeStats);

router.get("/grades/:gradeId/students", getStudentsByGrade);
router.get("/students/:studentId", getStudentById);

//rutas añadidas por luidher
router.get("/grades/:gradeId/activities", getActivities);
router.post("/grades/:gradeId/activities", createActivity);
router.delete("/activities/:activityId", deleteActivity);
//fin de rutas añadidas por luidher

export default router;
