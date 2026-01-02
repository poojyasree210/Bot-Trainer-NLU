import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const API = "http://127.0.0.1:8000";

type Model = { id: string; workspace: string; has_model: boolean };

export default function AdminModels() {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadModels(); }, []);

  async function loadModels() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/workspaces`);
      if (!res.ok) throw new Error(await res.text());
      const j = await res.json();
      setModels(
        j.workspaces?.filter((w:any) => w.has_model).map((w:any) => ({ id: w.id, workspace: w.id, has_model: true })) || []
      );
    } catch (err: any) {
      console.error("loadModels:", err);
      toast({ title: "Error fetching models", description: err.message ?? String(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  async function downloadModel(id: string) {
    try {
      const res = await fetch(`${API}/admin/workspace/${id}/model/download`);
      if (!res.ok) { toast({ title: "Download failed", variant: "destructive" }); return; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${id}_model.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      toast({ title: "Download failed", description: err.message ?? String(err), variant: "destructive" });
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-200">Models Management</h1>

      {loading ? (
        <p className="text-gray-600 dark:text-gray-300">Loading models…</p>
      ) : models.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No models found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {models.map(m => (
            <div
              key={m.id}
              className="p-4 border rounded-lg shadow hover:shadow-md transition bg-white dark:bg-gray-800 flex justify-between items-center"
            >
              <div className="font-semibold text-gray-800 dark:text-gray-200">{m.workspace}</div>
              <Button size="sm" onClick={() => downloadModel(m.id)}>Download model</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
