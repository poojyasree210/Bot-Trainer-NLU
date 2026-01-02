import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const API_BASE = "http://127.0.0.1:8000";

export default function CompareWorkspaces() {
  const [ws1, setWs1] = useState("");
  const [ws2, setWs2] = useState("");
  const [imgUrl, setImgUrl] = useState("");

  const handleCompare = async () => {
    if (!ws1 || !ws2) {
      toast({ title: "Missing IDs", description: "Enter both workspace IDs", variant: "destructive" });
      return;
    }

    const res = await fetch(`${API_BASE}/compare/${ws1}/${ws2}`);
    const data = await res.json();

    if (data.error) {
      toast({ title: "Compare Error", description: data.error, variant: "destructive" });
      return;
    }

    setImgUrl(`${API_BASE}${data.image_url}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">

        <h2 className="text-3xl font-bold mb-6">Compare Workspaces</h2>

        <Card className="mb-10">
          <CardHeader>
            <CardTitle>Enter Workspace IDs</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="flex flex-col gap-4">
              <input className="border p-2 rounded" placeholder="Workspace ID 1" value={ws1} onChange={(e) => setWs1(e.target.value)} />
              <input className="border p-2 rounded" placeholder="Workspace ID 2" value={ws2} onChange={(e) => setWs2(e.target.value)} />

              <Button className="w-full" onClick={handleCompare}>Compare</Button>
            </div>
          </CardContent>
        </Card>

        {imgUrl && (
          <Card>
            <CardHeader><CardTitle>Comparison Visualization</CardTitle></CardHeader>
            <CardContent>
              <img src={imgUrl} alt="Comparison Chart" className="rounded border shadow" />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
