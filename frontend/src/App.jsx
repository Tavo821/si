import { useEffect, useState } from "react";
import AppRouter from "./routes/AppRouter";
import "./App.css";

export default function App() {
  const [theme, setTheme] = useState("light");

  // 🔹 Cargar tema guardado
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) {
      setTheme(saved);
    }
  }, []);
// prueba git
  // 🔹 Aplicar tema SIEMPRE que cambie
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // 🔹 Solo cambia el estado
  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <div>
      <button className="themeButton" onClick={toggleTheme}>
  {theme === "light" ? "🌙 Oscuro" : "☀️ Claro"}
</button>

      <AppRouter />
    </div>
  );
}