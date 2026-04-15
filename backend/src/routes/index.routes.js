import { Router } from "express";
import { login } from "../controllers/auth.controller.js";

import { getStudentsByGrade, getStudentById, exportAttendancePDF } from "../controllers/student.controller.js";
import {
    getGrades,
    getGradeStats,
    exportGradeReportPDF 

import { getStudentsByGrade, getStudentById } from "../controllers/student.controller.js";
import {
    getActivities,
    createActivity,
    deleteActivity,
    getGrades,
    getGradeStats

} from "../controllers/grade.controller.js";

const router = Router();

// Rutas de Autenticación
router.post("/login", login);

// Rutas de Estudiantes
router.get("/grades/:gradeId/students", getStudentsByGrade);
router.get("/students/:studentId", getStudentById);
router.get("/students/:studentId/attendance-pdf", exportAttendancePDF);

// TU RUTA DE REPORTE PDF (La que ya funciona)
router.get("/grades/:gradeId/report-pdf", exportGradeReportPDF);

// Rutas de Grados
router.get("/grades", getGrades);
router.get("/grades/:gradeId/stats", getGradeStats);

export default router;


// Final PDF version
=======
//rutas añadidas por luidher
router.get("/grades/:gradeId/activities", getActivities);
router.post("/grades/:gradeId/activities", createActivity);
router.delete("/activities/:activityId", deleteActivity);
//fin de rutas añadidas por luidher

export default router;
