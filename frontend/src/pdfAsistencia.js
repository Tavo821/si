import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generarPDFAsistencia = (students, rows, attendanceDate) => {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Reporte de Asistencia", 105, 15, { align: "center" });

  doc.setFontSize(12);
  doc.text(`Fecha: ${attendanceDate}`, 14, 25);

  const tableData = students.map((student, index) => [
    index + 1,
    student.full_name || "Sin nombre",
    rows[student.id]?.status || "Sin estado",
    rows[student.id]?.note || "Sin observación",
  ]);

  autoTable(doc, {
    startY: 35,
    head: [["No.", "Estudiante", "Estado", "Observación"]],
    body: tableData,
  });

  doc.save(`asistencia_${attendanceDate}.pdf`);
};