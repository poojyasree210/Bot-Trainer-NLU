// src/pages/ComparisionPage.tsx
import { useState } from "react";
import { compareWorkspaces, API_BASE } from "@/services/workspaceApi";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const ComparisionPage = () => {
  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");
  const [compareUrl, setCompareUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCompare = async () => {
    setLoading(true);
    setCompareUrl(null);
    try {
      const res = await compareWorkspaces(leftId.trim(), rightId.trim());
      if ((res as any).error) {
        alert("Compare failed: " + (res as any).error);
        setCompareUrl(null);
      } else {
        // res.url should be a full static URL returned by backend
        setCompareUrl((res as any).url);
      }
    } catch (err) {
      alert("Compare request failed: " + String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Workspace Comparison</h1>
        <div>
          <Button variant="ghost" onClick={() => navigate("/dashboard")}>Back</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <input className="p-2 border rounded" placeholder="Left workspace ID" value={leftId} onChange={(e)=>setLeftId(e.target.value)} />
        <input className="p-2 border rounded" placeholder="Right workspace ID" value={rightId} onChange={(e)=>setRightId(e.target.value)} />
      </div>

      <Button onClick={handleCompare} disabled={!leftId || !rightId || loading}>{loading ? "Comparing..." : "Compare"}</Button>

      {compareUrl && (
        <Card className="mt-6">
          <CardHeader><CardTitle>Comparison Result</CardTitle></CardHeader>
          <CardContent>
            <img src={compareUrl} alt="workspace comparison" className="w-full rounded border" />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ComparisionPage;
