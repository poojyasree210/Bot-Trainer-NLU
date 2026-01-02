import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "@/components/admin_ui/AdminLayout";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type User = {
  id: string;
  name?: string | null;
  email?: string | null;
  is_admin?: boolean;
  created_at?: string | null;
};

const API = "http://127.0.0.1:8000";

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setLoading(true);
    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Admin not logged in");

      const res = await fetch(`${API}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Failed to load users");

      const raw = json.users || [];
      setUsers(
        raw.map((u: any) => ({
          id: u.id,
          name: u.name ?? null,
          email: u.email ?? null,
          is_admin: u.is_admin ?? false,
          created_at: u.created_at ?? null,
        }))
      );
    } catch (err: any) {
      toast({
        title: "Error fetching users",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this user?")) return;

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) throw new Error("Admin not logged in");

      const res = await fetch(`${API}/admin/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Delete failed");

      toast({ title: "User deleted" });
      loadUsers();
    } catch (err: any) {
      toast({
        title: "Delete failed",
        description: err.message,
        variant: "destructive",
      });
    }
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return users.filter(
      (u) =>
        u.id.toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        (u.name ?? "").toLowerCase().includes(q)
    );
  }, [query, users]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageData = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <AdminLayout>
      <div className="container mx-auto p-6 text-foreground">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Users</h1>

          <div className="flex gap-3">
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search users..."
              className="px-3 py-2 rounded-md w-72
                         bg-background text-foreground
                         border border-border"
            />
            <Button onClick={() => setQuery("")}>Clear</Button>
            <Button onClick={loadUsers}>Refresh</Button>
          </div>
        </div>

        {/* BODY */}
        {loading ? (
          <p className="text-muted-foreground">Loading users…</p>
        ) : pageData.length === 0 ? (
          <p className="text-muted-foreground">No users found.</p>
        ) : (
          <>
            <div className="space-y-3">
              {pageData.map((u) => (
                <div
                  key={u.id}
                  className="
                    p-4 rounded-lg
                    border border-border
                    bg-card text-card-foreground
                    flex justify-between
                  "
                >
                  <div>
                    <div className="font-semibold">
                      {u.name ?? u.email ?? u.id}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {u.email ?? "-"} • {u.is_admin ? "Admin" : "User"}
                    </div>
                    {u.created_at && (
                      <div className="text-xs text-muted-foreground">
                        Joined: {new Date(u.created_at).toLocaleString()}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => navigator.clipboard.writeText(u.id)}
                    >
                      Copy ID
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(u.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* PAGINATION */}
            <div className="flex justify-between items-center mt-6">
              <p className="text-sm text-muted-foreground">
                Page {page} / {totalPages}
              </p>

              <div className="flex gap-2">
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
