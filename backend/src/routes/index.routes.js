import { Router } from "express";
import { login } from "../controllers/auth.controller.js";
//import made by ingacio
import {
    getStudentsByGrade,
    getStudentById,
    getAttendance,
    saveAttendance
} from "../controllers/student.controller.js";
//end import of ignacio

import {
    getActivities,
    createActivity,
    deleteActivity,
    getGrades,
    getGradeStats,
    exportGradeReportPDF

} from "../controllers/grade.controller.js";
import {
  getScoresByActivity,
  createScore,
  deleteScore
} from "../controllers/score.controller.js";

const router = Router();


router.post("/auth/login", login);


router.get("/grades/:gradeId/students", getStudentsByGrade);
router.get("/students/:studentId", getStudentById);
router.get("/students/:studentId/attendance-pdf", exportAttendancePDF);


router.get("/grades/:gradeId/report-pdf", exportGradeReportPDF);


router.get("/grades", getGrades);
router.get("/grades/:gradeId/stats", getGradeStats);


router.get("/grades/:gradeId/activities", getActivities);
router.post("/grades/:gradeId/activities", createActivity);
router.delete("/activities/:activityId", deleteActivity);

// rutas de scores
router.get("/activities/:activityId/scores", getScoresByActivity);
router.post("/activities/:activityId/scores", createScore);
router.delete("/scores/:id", deleteScore);


// rutas añadidas por ignacio
router.get("/grades/:gradeId/attendance", getAttendance);
router.post("/grades/:gradeId/attendance", saveAttendance);
// fin de rutas añadidas por ignacio
export default router;
