// src/admin_ui/DarkModeToggle.tsx
import { useState, useEffect } from "react";

export default function DarkModeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem("dark") === "true");

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("dark", dark.toString());
  }, [dark]);

  return (
    <button
      onClick={() => setDark(!dark)}
      className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-gray-800 dark:text-gray-200"
    >
      {dark ? "☀️ Light" : "🌙 Dark"}
    </button>
  );
}
