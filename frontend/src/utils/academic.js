export function getTodayLocalDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getActivityPercent(score, totalPoints) {
  const total = Number(totalPoints || 0);
  const value = Number(score || 0);

  if (!total || total <= 0) return 0;
  return (value / total) * 100;
}

function average(values = []) {
  if (!values.length) return 0;
  return Number((values.reduce((acc, value) => acc + value, 0) / values.length).toFixed(2));
}

function roundFinalGrade(value) {
  return Math.round(Number(value || 0));
}

function getImprovementFromBimesters(bimesterNotes = []) {
  const clean = bimesterNotes.filter((value) => value !== null && value !== undefined);

  if (clean.length <= 1) {
    return {
      status: "stable",
      label: "Se mantuvo",
      description: "Todavía no hay suficientes bimestres para medir una tendencia clara.",
    };
  }

  const first = clean[0];
  const last = clean[clean.length - 1];
  const max = Math.max(...clean);
  const min = Math.min(...clean);

  const up = clean.every((v, i, arr) => i === 0 || v >= arr[i - 1]);
  const down = clean.every((v, i, arr) => i === 0 || v <= arr[i - 1]);

  if (up && last > first) {
    return {
      status: "improved",
      label: "Fue mejorando",
      description: "Su nota por bimestre fue creciendo de forma progresiva.",
    };
  }

  if (down && last < first) {
    return {
      status: "never_improved",
      label: "Nunca mejoró",
      description: "Su rendimiento bajó o no mostró recuperación entre bimestres.",
    };
  }

  if (max - min <= 8) {
    return {
      status: "stable",
      label: "Se mantuvo",
      description: "Su rendimiento se mantuvo relativamente estable entre bimestres.",
    };
  }

  return {
    status: "unstable",
    label: "Intentó mejorar, pero fue inestable",
    description: "Mostró avances en algunos momentos, pero sin mantener una constancia clara.",
  };
}

export function buildAcademicSnapshot({
  students = [],
  activities = [],
  scores = [],
  discipline = [],
  currentBimester = 1,
}) {
  return students.map((student) => {
    const studentScores = scores.filter(
      (score) => Number(score.student_id) === Number(student.id)
    );

    const studentDiscipline = discipline.filter(
      (item) => Number(item.student_id) === Number(student.id)
    );

    const bimesterNotes = [1, 2, 3, 4].map((bimester) => {
      const bimesterActivities = activities.filter(
        (activity) => Number(activity.bimester) === Number(bimester)
      );

      const activityPercents = bimesterActivities.map((activity) => {
        const foundScore = studentScores.find(
          (score) => Number(score.activity_id) === Number(activity.id)
        );

        return getActivityPercent(foundScore?.score || 0, activity.total_points);
      });

      const rawAverage = average(activityPercents);

      const disciplineDiscount = studentDiscipline
        .filter((item) => Number(item.bimester) === Number(bimester))
        .reduce((acc, item) => acc + Number(item.points_discount || 0), 0);

      const finalBimesterNote = Number(Math.max(0, rawAverage - disciplineDiscount).toFixed(2));

      return {
        bimester,
        rawAverage,
        disciplineDiscount: Number(disciplineDiscount.toFixed(2)),
        finalNote: finalBimesterNote,
      };
    });

    const finalAverage = Number(
      (
        bimesterNotes.reduce((acc, item) => acc + Number(item.finalNote || 0), 0) / 4
      ).toFixed(2)
    );

    const finalGrade = roundFinalGrade(finalAverage);

    const current = bimesterNotes.find(
      (item) => Number(item.bimester) === Number(currentBimester)
    );

    const pointsNeededToPassBimester = Number(
      Math.max(0, 60 - Number(current?.finalNote || 0)).toFixed(2)
    );

    const improvement = getImprovementFromBimesters(
      bimesterNotes.map((item) => item.finalNote)
    );

    return {
      studentId: student.id,
      bimesterNotes,
      currentBimesterNote: Number(current?.finalNote || 0),
      currentDisciplineDiscount: Number(current?.disciplineDiscount || 0),
      pointsNeededToPassBimester,
      finalAverage,
      finalGrade,
      improvementStatus: improvement.status,
      improvementLabel: improvement.label,
      improvementDescription: improvement.description,
    };
  });
}