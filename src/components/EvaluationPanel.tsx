import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { evaluateWorkspaceModel } from "@/services/workspaceApi";
import {
  getConfusionMatrixUrl,
  getEntityComparisonUrl,
  getMetricsJsonUrl,
} from "@/services/workspaceApi";
import { Image as ImageIcon } from "lucide-react";

interface Props {
  workspaceId: string;
}

const EvaluationPanel = ({ workspaceId }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(Date.now());

  const runEvaluation = async () => {
    setLoading(true);
    setError(null);

    const res = await evaluateWorkspaceModel(workspaceId);

    setLoading(false);

    if (res?.error) {
      setError(res.error);
      return;
    }

    // ✅ force image reload AFTER backend finishes
    setRefreshKey(Date.now());
  };

  useEffect(() => {
    if (workspaceId) runEvaluation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspaceId]);

  if (loading) return <p>Running evaluation...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  const cacheBust = `?t=${refreshKey}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Model Evaluation</h3>
        <Button onClick={runEvaluation}>Re-run Evaluation</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Confusion Matrix */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-blue-500" />
              <CardTitle>Confusion Matrix</CardTitle>
            </div>
            <CardDescription>Intent confusion</CardDescription>
          </CardHeader>
          <CardContent>
            <img
              src={getConfusionMatrixUrl(workspaceId) + cacheBust}
              alt="Confusion Matrix"
              className="max-w-full rounded border"
            />
          </CardContent>
        </Card>

        {/* Entity Comparison */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-green-500" />
              <CardTitle>Entity Comparison</CardTitle>
            </div>
            <CardDescription>True vs predicted entities</CardDescription>
          </CardHeader>
          <CardContent>
            <img
              src={getEntityComparisonUrl(workspaceId) + cacheBust}
              alt="Entity Comparison"
              className="max-w-full rounded border"
            />
          </CardContent>
        </Card>
      </div>

      {/* Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Metrics</CardTitle>
          <CardDescription>Classification metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <a
            href={getMetricsJsonUrl(workspaceId) + cacheBust}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            View metrics.json
          </a>
        </CardContent>
      </Card>
    </div>
  );
};

export default EvaluationPanel;
