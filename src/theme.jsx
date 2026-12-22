import { createContext, useContext, useEffect, useState } from "react";

/* Light/Dark theme for the whole site.
   ThemeProvider wraps the app in main.jsx, ThemeToggle is the switch shown on
   each page, and useTheme() gives any component the current theme.
   Colors live in src/index.css (:root = light, .dark = dark). A small script in
   index.html applies the saved theme before the first paint. */

const STORAGE_KEY = "dnd_theme";
const THEMES = ["light", "dark"];
// Browser UI color, same as --page (light) and --panel (dark) in src/index.css.
const BROWSER_COLORS = { light: "#F3ECDF", dark: "#1C1423" };

const ThemeContext = createContext(null);

function savedTheme() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark"; // Storage unavailable: keep the dark default.
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(savedTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", BROWSER_COLORS[theme]);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage unavailable: the choice lasts until the page is reloaded.
    }
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark: theme === "dark" }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeToggle({ className = "" }) {
  const { theme, setTheme } = useTheme();
  return (
    <div
      className={`flex items-center gap-1 p-1 rounded-full border border-line bg-field ${className}`}
      role="group"
      aria-label="Color theme"
    >
      {THEMES.map((t) => (
        <button
          key={t}
          onClick={() => setTheme(t)}
          aria-pressed={theme === t}
          className={`px-3 py-1 rounded-full text-sm capitalize transition ${
            theme === t
              ? "bg-accent text-accent-ink font-semibold"
              : "text-muted hover:text-ink"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
