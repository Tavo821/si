import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import GradesPage from "../pages/GradesPage";
import StudentsByGradePage from "../pages/StudentsByGradePage";
import StudentProfilePage from "../pages/StudentProfilePage";
import AttendancePage from "../pages/AttendancePage";
import ActivitiesPage from "../pages/ActivitiesPage";
import ActivityScoresPage from "../pages/ActivityScoresPage";
import GradeStatsPage from "../pages/GradeStatsPage";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />

        <Route
          path="/grados"
          element={
            <PrivateRoute>
              <GradesPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/grados/:gradeId/estudiantes"
          element={
            <PrivateRoute>
              <StudentsByGradePage />
            </PrivateRoute>
          }
        />

        <Route
          path="/estudiantes/:studentId"
          element={
            <PrivateRoute>
              <StudentProfilePage />
            </PrivateRoute>
          }
        />

        <Route
          path="/grados/:gradeId/asistencia"
          element={
            <PrivateRoute>
              <AttendancePage />
            </PrivateRoute>
          }
        />

        <Route
          path="/grados/:gradeId/actividades"
          element={
            <PrivateRoute>
              <ActivitiesPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/grados/:gradeId/actividades/:activityId"
          element={
            <PrivateRoute>
              <ActivityScoresPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/grados/:gradeId/estadisticas"
          element={
            <PrivateRoute>
              <GradeStatsPage />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}