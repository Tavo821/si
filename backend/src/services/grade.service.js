export const calculateGradeSummary = (students = []) => {
  const totalStudents = students.length;

  if (totalStudents === 0) {
    return {
      totalStudents: 0,
      gradeAverage: 0,
      approved: 0,
      risk: 0,
      approvedPercent: 0,
      riskPercent: 0,
    };
  }

  const totalAverage = students.reduce((acc, student) => acc + Number(student.average || 0), 0);
  const approved = students.filter((student) => Number(student.average || 0) >= 60).length;
  const risk = students.filter((student) => Number(student.average || 0) < 60).length;

  return {
    totalStudents,
    gradeAverage: Number((totalAverage / totalStudents).toFixed(2)),
    approved,
    risk,
    approvedPercent: Number(((approved / totalStudents) * 100).toFixed(2)),
    riskPercent: Number(((risk / totalStudents) * 100).toFixed(2)),
  };
};