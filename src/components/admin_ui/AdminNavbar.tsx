// src/admin_ui/AdminNavbar.tsx
import { useNavigate } from "react-router-dom";
import DarkModeToggle from "./DarkModeToggle";
import { useAuth } from "@/hooks/useAuth";

export default function AdminNavbar({ toggleSidebar }: { toggleSidebar?: () => void }) {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 shadow">
      {/* Hamburger for mobile */}
      <button
        className="md:hidden text-2xl font-bold text-gray-800 dark:text-gray-200"
        onClick={() => toggleSidebar?.()}
      >
        ☰
      </button>

      <h1 className="text-lg font-bold text-gray-800 dark:text-gray-200">
        Admin Panel
      </h1>

      <div className="flex items-center gap-4">
        <DarkModeToggle />

        <button
          onClick={handleLogout}
          className="px-4 py-1.5 rounded-md bg-red-500 hover:bg-red-600 text-white text-sm font-medium"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
