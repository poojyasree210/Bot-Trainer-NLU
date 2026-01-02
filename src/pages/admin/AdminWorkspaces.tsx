// src/pages/admin/AdminWorkspaces.tsx
import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/admin_ui/AdminLayout";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

import DatasetPreviewModal from "@/components/DatasetPreviewModal";
import { WorkspaceModal } from "@/components/WorkspaceModal";
import EvaluationPanel from "@/components/EvaluationPanel";

const API = "http://127.0.0.1:8000";

type WS = {
  id: string;
  has_dataset: boolean;
  dataset_samples?: number;
  has_model?: boolean;
};

export default function AdminWorkspaces() {
  const [workspaces, setWorkspaces] = useState<WS[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDataset, setPreviewDataset] = useState<any | null>(null);

  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const [evaluationWS, setEvaluationWS] = useState<WS | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/workspaces`);
      const json = await res.json();
      setWorkspaces(json.workspaces || []);
    } catch {
      toast({ title: "Error loading workspaces", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function deleteWS(id: string) {
    if (!confirm("Delete workspace?")) return;

    try {
      const res = await fetch(`${API}/admin/workspace/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error();

      toast({ title: "Workspace deleted" });
      setWorkspaces((prev) => prev.filter((w) => w.id !== id));
    } catch {
      toast({ title: "Failed to delete workspace", variant: "destructive" });
    }
  }

  const filtered = workspaces.filter((ws) =>
    ws.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-4">
        <h1 className="text-2xl font-bold">Workspaces</h1>

        <div className="flex gap-2">
          <input
            placeholder="Search workspace id..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 border rounded-md w-full md:w-64"
          />
          <Button onClick={() => setSearch("")}>Clear</Button>
          <Button onClick={load}>Refresh</Button>
        </div>
      </div>

      {loading ? (
        <p>Loading workspaces...</p>
      ) : filtered.length === 0 ? (
        <p>No workspaces found</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((ws) => (
            <div key={ws.id} className="p-4 border rounded-lg shadow">
              <h2 className="font-semibold">{ws.id}</h2>
              <p className="text-sm mt-1">
                dataset: {ws.has_dataset ? "yes" : "no"} • model:{" "}
                {ws.has_model ? "yes" : "no"}
              </p>

              <div className="flex flex-wrap gap-2 mt-3">
                {/* PREVIEW */}
                <Button
                  size="sm"
                  onClick={async () => {
                    const res = await fetch(
                      `${API}/admin/workspace/${ws.id}/dataset`
                    );
                    const json = await res.json();
                    setPreviewDataset(json);
                    setPreviewOpen(true);
                  }}
                >
                  Preview
                </Button>

                {/* DATASET */}
                <Button
                  size="sm"
                  disabled={!ws.has_dataset}
                  onClick={() => setWorkspaceModalOpen(true)}
                >
                  Dataset
                </Button>

                {/* MODEL */}
                <Button
                  size="sm"
                  disabled={!ws.has_model}
                  onClick={() =>
                    window.open(
                      `${API}/admin/workspace/${ws.id}/model/download`,
                      "_blank"
                    )
                  }
                >
                  Model
                </Button>

                {/* EVALUATE */}
                <Button
                  size="sm"
                  disabled={!ws.has_model}
                  onClick={() => setEvaluationWS(ws)}
                >
                  Evaluate
                </Button>

                {/* DELETE */}
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteWS(ws.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DatasetPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        dataset={previewDataset}
      />

      <WorkspaceModal
        open={workspaceModalOpen}
        onOpenChange={setWorkspaceModalOpen}
        onWorkspaceCreated={load}
      />

      {evaluationWS && (
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => setEvaluationWS(null)}
            className="mb-2"
          >
            Close Evaluation
          </Button>
          <EvaluationPanel workspaceId={evaluationWS.id} />
        </div>
      )}
    </AdminLayout>
  );
}
