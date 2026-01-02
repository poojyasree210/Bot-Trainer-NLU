import AdminLayout from "@/components/admin_ui/AdminLayout";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const API_BASE = "http://localhost:8000"; // backend URL

export default function AdminDashboard() {
  const nav = useNavigate();

  const [stats, setStats] = useState([
    { label: "Users", value: 0, color: "bg-blue-500", route: "/admin/users" },
    { label: "Workspaces", value: 0, color: "bg-green-500", route: "/admin/workspaces" },
    { label: "Models", value: 0, color: "bg-purple-500", route: "/admin/models" },
    { label: "Logs", value: 0, color: "bg-yellow-500", route: "/admin/logs" },
  ]);

  const [recentLogs, setRecentLogs] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [usersRes, workspacesRes, logsRes] = await Promise.all([
          fetch(`${API_BASE}/admin/users`).then(r => r.json()),
          fetch(`${API_BASE}/admin/workspaces`).then(r => r.json()),
          fetch(`${API_BASE}/admin/logs?limit=6`).then(r => r.json()),
        ]);

        setStats([
          { label: "Users", value: usersRes.users?.length || 0, color: "bg-blue-500", route: "/admin/users" },
          { label: "Workspaces", value: workspacesRes.workspaces?.length || 0, color: "bg-green-500", route: "/admin/workspaces" },
          { label: "Models", value: workspacesRes.workspaces?.filter(w => w.has_model)?.length || 0, color: "bg-purple-500", route: "/admin/models" },
          { label: "Logs", value: logsRes.logs?.length || 0, color: "bg-yellow-500", route: "/admin/logs" },
        ]);

        setRecentLogs(logsRes.logs || []);
      } catch (err) {
        console.error("Dashboard load failed", err);
      }
    }

    loadDashboard();
  }, []);

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-200">
        Admin Panel
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`p-6 rounded-lg shadow hover:shadow-lg transition cursor-pointer ${stat.color} text-white`}
            onClick={() => nav(stat.route)}
          >
            <div className="text-xl font-bold">{stat.value}</div>
            <div className="mt-2">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Logs */}
      <h2 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200">
        Recent Activity
      </h2>

      <div className="space-y-3">
        {recentLogs.map((log, index) => (
          <div
            key={index}
            className="p-4 border rounded-lg shadow hover:shadow-md transition bg-white dark:bg-gray-800 flex justify-between items-center"
          >
            <div>
              <div className="font-semibold">{log.action}</div>
              <div className="text-sm text-gray-500 dark:text-gray-300">
                User: {log.username}
                {log.workspace_id && ` | Workspace: ${log.workspace_id}`}
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {new Date(log.created_at).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
