import { useState } from "react";
import { fetchLowConfidence, submitActiveSamples } from "@/services/workspaceApi";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const ActiveLearningPage = () => {
  const [workspaceId, setWorkspaceId] = useState("");
  const [examples, setExamples] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingSample, setEditingSample] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ---------------- LOAD LOW CONFIDENCE ----------------
  const loadLowConfidence = async () => {
    if (!workspaceId) {
      toast({ title: "Provide workspace ID", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const res: any = await fetchLowConfidence(workspaceId);

      if (res.low_confidence) {
        setExamples(res.low_confidence);
        setSelected([]);

        if (res.message) {
          toast({ title: "Info", description: res.message });
        }
      } else {
        setExamples([]);
        toast({
          title: "No data",
          description: "Run evaluation to generate low-confidence samples",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to load low-confidence samples",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // ---------------- EDIT SAMPLE ----------------
  const handleEdit = (idx: number) => {
    setEditingIndex(idx);
    setEditingSample({ ...examples[idx] });
  };

  const saveEdit = () => {
    if (editingIndex === null) return;

    const copy = [...examples];
    copy[editingIndex] = editingSample;
    setExamples(copy);

    setEditingIndex(null);
    setEditingSample(null);

    toast({ title: "Saved locally" });
  };

  // ---------------- SUBMIT CORRECTIONS ----------------
  const handleSubmitCorrections = async () => {
    const toSend = selected.length ? selected.map(i => examples[i]) : examples;

    if (!toSend.length) {
      toast({ title: "No examples to submit", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const res: any = await submitActiveSamples(workspaceId, toSend);

      if (res.error) {
        toast({
          title: "Submit failed",
          description: res.error,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Submitted",
          description: `${toSend.length} samples added to dataset`,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // ---------------- UI ----------------
  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          Active Learning — Low Confidence Corrections
        </h1>
        <Button variant="ghost" onClick={() => navigate("/dashboard")}>
          Back
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        <input
          className="p-2 border rounded"
          placeholder="Workspace ID"
          value={workspaceId}
          onChange={(e) => setWorkspaceId(e.target.value)}
        />
        <Button onClick={loadLowConfidence} disabled={loading}>
          {loading ? "Loading..." : "Load low-confidence"}
        </Button>
        <Button onClick={handleSubmitCorrections} disabled={loading}>
          {loading ? "Submitting..." : "Submit corrections"}
        </Button>
      </div>

      {examples.length === 0 && (
        <p className="text-muted-foreground">
          No low-confidence examples. Run evaluation to generate them.
        </p>
      )}

      <div className="grid gap-4">
        {examples.map((ex, idx) => (
          <Card key={idx}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle>{ex.text}</CardTitle>
                <input
                  type="checkbox"
                  checked={selected.includes(idx)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelected([...selected, idx]);
                    } else {
                      setSelected(selected.filter(i => i !== idx));
                    }
                  }}
                />
              </div>
            </CardHeader>

            <CardContent>
              <p>
                <strong>Pred:</strong> {ex.pred}{" "}
                <strong>(score: {Number(ex.score).toFixed(3)})</strong>
              </p>
              <p>
                <strong>True (if present):</strong> {ex.true ?? "—"}
              </p>

              <Button variant="outline" className="mt-2" onClick={() => handleEdit(idx)}>
                Edit
              </Button>

              {editingIndex === idx && (
                <div className="mt-4">
                  <label className="block font-medium">Intent</label>
                  <input
                    className="border p-1 w-full"
                    value={editingSample.intent ?? ""}
                    onChange={(e) =>
                      setEditingSample({ ...editingSample, intent: e.target.value })
                    }
                  />

                  <label className="block font-medium mt-3">
                    Entities (JSON)
                  </label>
                  <textarea
                    className="border p-1 w-full"
                    rows={4}
                    value={JSON.stringify(editingSample.entities ?? [], null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        setEditingSample({ ...editingSample, entities: parsed });
                      } catch {}
                    }}
                  />

                  <div className="flex gap-2 mt-3">
                    <Button onClick={saveEdit}>Save</Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setEditingIndex(null);
                        setEditingSample(null);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ActiveLearningPage;
