import { useTheme } from "./ThemeContext";
import { BsSun, BsMoon } from "react-icons/bs";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 transition-all"
    >
      {theme === "light" ? (
        <BsMoon className="text-gray-800 dark:text-gray-200 text-2xl" />
      ) : (
        <BsSun className="text-yellow-400 text-2xl" />
      )}
    </button>
  );
}
