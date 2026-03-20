export const getImprovementLabel = (improvementStatus) => {
  switch (improvementStatus) {
    case "improved":
      return "Fue mejorando";
    case "stable":
      return "Se mantuvo";
    case "never_improved":
      return "Nunca mejoró";
    case "unstable":
      return "Intentó mejorar, pero fue inestable";
    default:
      return "Sin datos";
  }
};