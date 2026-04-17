import { Router } from "express";
import { login } from "../controllers/auth.controller.js";

import {
  getStudentsByGrade,
  getStudentById,
  exportAttendancePDF,
} from "../controllers/student.controller.js";

import {
    getActivities,
    createActivity,
    deleteActivity,
    getGrades,
    getGradeStats,
    exportGradeReportPDF

} from "../controllers/grade.controller.js";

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


export default router;
