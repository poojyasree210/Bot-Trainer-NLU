import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/admin_ui/AdminLayout";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

const API = "http://127.0.0.1:8000";

type LogItem = {
  id?: string | number;
  user_id?: string;
  username?: string;
  action?: string;
  workspace_id?: string;
  details?: any;
  created_at?: string;
  timestamp?: string;
};

export default function AdminLogs() {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/logs`);
      const json = await res.json();

      if (!res.ok) throw new Error(json.detail ?? "Failed to load logs");

      setLogs(
        (json.logs ?? []).map((l: any) => ({
          id: l.id ?? crypto.randomUUID(),
          user_id: l.user_id,
          username: l.username,
          action: l.action,
          workspace_id: l.workspace_id,
          details: l.details,
          created_at: l.created_at,
          timestamp: l.timestamp,
        }))
      );
    } catch (err: any) {
      toast({
        title: "Error fetching logs",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return logs.filter(
      (l) =>
        (l.action ?? "").toLowerCase().includes(q) ||
        (l.user_id ?? l.username ?? "").toLowerCase().includes(q) ||
        (l.workspace_id ?? "").toLowerCase().includes(q)
    );
  }, [query, logs]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <AdminLayout>
      <div className="container mx-auto p-6 text-foreground">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Activity Logs</h1>

          <div className="flex items-center gap-3">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search logs..."
              className="
                px-3 py-2 w-96 rounded-md
                bg-background text-foreground
                border border-border
              "
            />
            <Button onClick={() => setQuery("")}>Clear</Button>
            <Button onClick={loadLogs}>Refresh</Button>
          </div>
        </div>

        {/* BODY */}
        {loading ? (
          <p className="text-muted-foreground">Loading logs…</p>
        ) : pageData.length === 0 ? (
          <p className="text-muted-foreground">No logs found.</p>
        ) : (
          <>
            <div className="space-y-3">
              {pageData.map((l) => (
                <div
                  key={l.id}
                  className="
                    p-3 rounded-lg
                    border border-border
                    bg-card text-card-foreground
                  "
                >
                  <div className="flex justify-between">
                    <div>
                      <div className="font-semibold">
                        {l.action ?? "action"}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {l.username ?? l.user_id ?? "-"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        workspace: {l.workspace_id ?? "-"}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {new Date(
                        l.timestamp ?? l.created_at ?? Date.now()
                      ).toLocaleString()}
                    </div>
                  </div>

                  {l.details && (
                    <pre className="
                      mt-2 p-2 rounded text-xs
                      bg-muted text-foreground
                      overflow-auto
                    ">
                      {JSON.stringify(l.details, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>

            {/* PAGINATION */}
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-muted-foreground">
                Page {page} / {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
