const BACKEND_URL = "http://127.0.0.1:8000";

import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  Upload,
  Play,
  TestTube,
  CheckCircle,
  ArrowLeft,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import DatasetPreviewModal from "@/components/DatasetPreviewModal";
import ChatSection from "@/components/ChatSection";

import {
  uploadDatasetToBackend,
  trainWorkspaceModel,
  testWorkspaceModel,
  evaluateWorkspaceModel,
  fetchEvaluation,
} from "@/services/workspaceApi";

interface Workspace {
  id: string;
  name: string;
  type: string;
  created_at: string;
}

const WorkspaceView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);

  const [dataset, setDataset] = useState<any>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  const [trainStatus, setTrainStatus] = useState<string | null>(null);
  const [testStatus, setTestStatus] = useState<string | null>(null);

  const [evalData, setEvalData] = useState<any>(null);
  const [visualsReady, setVisualsReady] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ---------------- AUTH + LOAD WORKSPACE ---------------- */
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (id) fetchWorkspace();
  }, [user, id]);

  const fetchWorkspace = async () => {
    try {
      const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      setWorkspace(data);
    } catch (err: any) {
      toast({
        title: "Failed to load workspace",
        description: err.message,
        variant: "destructive",
      });
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- DATASET UPLOAD ---------------- */
  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["csv", "json"].includes(ext)) {
      toast({
        title: "Invalid file",
        description: "Only CSV or JSON allowed",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      let previewRows: any[] = [];
      let totalRows = 0;

      if (ext === "json") {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        previewRows = arr.slice(0, 5);
        totalRows = arr.length;
      } else {
        const lines = text.split("\n").filter(Boolean);
        const headers = lines[0].split(",");
        totalRows = Math.max(0, lines.length - 1);

        previewRows = lines.slice(1, 6).map((line) => {
          const values = line.split(",");
          const row: any = {};
          headers.forEach((h, i) => (row[h] = values[i] ?? ""));
          return row;
        });
      }

      const backendRes = await uploadDatasetToBackend(id!, file);
      if ((backendRes as any).error) {
        toast({
          title: "Upload failed",
          description: (backendRes as any).error,
          variant: "destructive",
        });
        return;
      }

      const datasetInfo = {
        name: file.name,
        size: file.size,
        type: ext,
        preview: previewRows,
        totalRows,
      };

      setDataset(datasetInfo);
      localStorage.setItem(`dataset_${id}`, JSON.stringify(datasetInfo));

      toast({
        title: "Dataset uploaded",
        description: file.name,
      });
    };

    reader.readAsText(file);
  };

  const handleUploadClick = () => fileInputRef.current?.click();

  /* ---------------- TRAIN / TEST / EVALUATE ---------------- */
  const runTrain = async () => {
    if (!dataset) {
      toast({
        title: "No dataset",
        description: "Upload dataset first",
        variant: "destructive",
      });
      return;
    }

    setTrainStatus("running");
    const res = await trainWorkspaceModel(id!);

    if ((res as any).error) {
      setTrainStatus("error");
      toast({
        title: "Training failed",
        description: (res as any).error,
        variant: "destructive",
      });
    } else {
      setTrainStatus("done");
      toast({ title: "Training complete" });
    }
  };

  const runTest = async () => {
    setTestStatus("running");
    const res = await testWorkspaceModel(id!);

    if ((res as any).error) {
      setTestStatus("error");
      toast({
        title: "Testing failed",
        description: (res as any).error,
        variant: "destructive",
      });
    } else {
      setTestStatus("done");
      toast({ title: "Testing complete" });
    }
  };

  const runEvaluate = async () => {
    const res = await evaluateWorkspaceModel(id!);

    if ((res as any).error) {
      toast({
        title: "Evaluation failed",
        description: (res as any).error,
        variant: "destructive",
      });
      return;
    }

    // fetch metrics + image links
    const summary = await fetchEvaluation(id!);
    if ((summary as any).error) {
      toast({
        title: "Failed to fetch evaluation",
        description: (summary as any).error,
        variant: "destructive",
      });
      return;
    }

    setEvalData(summary);
    setVisualsReady(true);

    toast({
      title: "Evaluation complete",
      description: "Metrics and visuals generated",
    });
  };

  /* ---------------- RESTORE DATASET ---------------- */
  useEffect(() => {
    const saved = localStorage.getItem(`dataset_${id}`);
    if (saved) setDataset(JSON.parse(saved));
  }, [id]);

  /* ---------------- RENDER ---------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <p className="p-8 text-center">Loading workspace…</p>
      </div>
    );
  }

  if (!workspace) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate("/dashboard")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>

        <h2 className="text-3xl font-bold mt-4">{workspace.name}</h2>
        <p className="text-muted-foreground mb-8">
          Created on {new Date(workspace.created_at).toLocaleDateString()}
        </p>

        {/* DATASET */}
        <h3 className="text-xl font-semibold mb-4">Dataset</h3>
        <div className="flex gap-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleFileUpload}
            className="hidden"
          />

          <Card className="flex-1">
            <CardHeader>
              <Upload className="h-6 w-6 text-blue-600 mb-2" />
              <CardTitle>Upload Dataset</CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={handleUploadClick}>
                Choose File
              </Button>
              {dataset && (
                <p className="text-sm mt-2 text-muted-foreground">
                  {dataset.name} ({dataset.totalRows} rows)
                </p>
              )}
            </CardContent>
          </Card>

          <Card className="flex-1">
            <CardHeader>
              <Eye className="h-6 w-6 text-purple-600 mb-2" />
              <CardTitle>Preview Dataset</CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                disabled={!dataset}
                onClick={() => setPreviewModalOpen(true)}
              >
                Preview
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* ACTIONS */}
        <h3 className="text-xl font-semibold mt-10 mb-4">Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <Play className="h-6 w-6 text-green-600 mb-2" />
              <CardTitle>Train</CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={runTrain}>
                Train
              </Button>
              <p className="mt-2 text-sm">{trainStatus ?? "Not started"}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <TestTube className="h-6 w-6 text-pink-600 mb-2" />
              <CardTitle>Test</CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={runTest}>
                Test
              </Button>
              <p className="mt-2 text-sm">{testStatus ?? "Not started"}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CheckCircle className="h-6 w-6 text-orange-600 mb-2" />
              <CardTitle>Evaluate</CardTitle>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={runEvaluate}>
                Evaluate
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* VISUALS */}
        {visualsReady && (
          <div className="mt-10">
            <h3 className="text-xl font-semibold mb-4">Evaluation</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <ImageIcon className="h-6 w-6 text-blue-500 mb-2" />
                  <CardTitle>Confusion Matrix</CardTitle>
                </CardHeader>
                <CardContent>
                  {evalData?.links?.confusion_matrix && (
  <img
    src={`${BACKEND_URL}${evalData.links.confusion_matrix}`}
    className="rounded border"
    alt="Confusion Matrix"
  />
)}

                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <ImageIcon className="h-6 w-6 text-green-500 mb-2" />
                  <CardTitle>Entity Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  {evalData?.links?.entity_comparison && (
  <img
    src={`${BACKEND_URL}${evalData.links.entity_comparison}`}
    className="rounded border"
    alt="Entity Comparison"
  />
)}

                </CardContent>
              </Card>
            </div>

            <pre className="mt-6 p-4 bg-muted rounded">
              {JSON.stringify(evalData?.metrics ?? {}, null, 2)}
            </pre>
          </div>
        )}

        <ChatSection
          botType={workspace.type.toLowerCase()}
          botName={`${workspace.name} Assistant`}
        />
      </div>

      <DatasetPreviewModal
        open={previewModalOpen}
        onOpenChange={setPreviewModalOpen}
        dataset={dataset}
      />
    </div>
  );
};

export default WorkspaceView;
