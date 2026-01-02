export const API_BASE = "http://127.0.0.1:8000";

/* =====================================================
   USER WORKSPACE APIs (DO NOT TOUCH – already working)
===================================================== */

// ================= DATASET =================
export const uploadDatasetToBackend = async (workspaceId: string, file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/workspace/${workspaceId}/dataset`, {
    method: "POST",
    body: formData,
  });
  return res.ok ? res.json() : { error: res.statusText };
};

// ================= TRAIN / TEST / EVAL =================
export const trainWorkspaceModel = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/workspace/${workspaceId}/train`, { method: "POST" })).json();

export const testWorkspaceModel = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/workspace/${workspaceId}/test`, { method: "POST" })).json();

export const evaluateWorkspaceModel = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/workspace/${workspaceId}/evaluate`, { method: "POST" })).json();

// ================= EVALUATION FETCH =================
export const fetchEvaluation = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/workspace/${workspaceId}/evaluation`)).json();

// ================= COMPARISON =================
export const compareWorkspaces = async (leftId: string, rightId: string) =>
  (await fetch(`${API_BASE}/workspace/compare/${leftId}/${rightId}`)).json();

// ================= ACTIVE LEARNING =================
export const fetchLowConfidence = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/workspace/${workspaceId}/low_confidence`)).json();

export const submitActiveSamples = async (workspaceId: string, samples: any[]) =>
  (await fetch(`${API_BASE}/workspace/${workspaceId}/active/submit-async`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(samples),
  })).json();

/* =====================================================
   ✅ STATIC EVALUATION HELPERS (FIX FOR IMAGES)
===================================================== */

export const getConfusionMatrixUrl = (workspaceId: string) =>
  `${API_BASE}/static_eval/${workspaceId}/confusion_matrix.png`;

export const getEntityComparisonUrl = (workspaceId: string) =>
  `${API_BASE}/static_eval/${workspaceId}/entity_comparison.png`;

export const getMetricsJsonUrl = (workspaceId: string) =>
  `${API_BASE}/static_eval/${workspaceId}/metrics.json`;

/* =====================================================
   ADMIN WORKSPACE APIs (UNCHANGED)
===================================================== */

export const adminPreviewDataset = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/admin/workspace/${workspaceId}/dataset`)).json();

export const adminDownloadModelUrl = (workspaceId: string) =>
  `${API_BASE}/admin/workspace/${workspaceId}/model/download`;

export const adminEvaluateWorkspace = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/admin/workspace/${workspaceId}/evaluate`, {
    method: "POST",
  })).json();

export const adminDeleteWorkspace = async (workspaceId: string) =>
  (await fetch(`${API_BASE}/admin/workspace/${workspaceId}`, {
    method: "DELETE",
  })).json();
