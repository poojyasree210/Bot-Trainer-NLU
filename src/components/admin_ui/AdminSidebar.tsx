// src/admin_ui/AdminSidebar.tsx
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function AdminSidebar({ closeSidebar }: { closeSidebar?: () => void }) {
  const nav = useNavigate();

  const handleNav = (path: string) => {
    nav(path);
    closeSidebar?.(); // close sidebar on mobile after navigation
  };

  const links = [
    { label: "Dashboard", path: "/admin" },
    { label: "Users", path: "/admin/users" },
    { label: "Workspaces", path: "/admin/workspaces" },
    { label: "Models", path: "/admin/models" },
    { label: "Logs", path: "/admin/logs" },
  ];

  return (
    <div className="h-full flex flex-col p-4 space-y-2">
      {links.map((link) => (
        <Button
          key={link.path}
          variant="ghost"
          onClick={() => handleNav(link.path)}
          className="justify-start"
        >
          {link.label}
        </Button>
      ))}
    </div>
  );
}
