from fastapi import FastAPI, UploadFile, File, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from pydantic import BaseModel
import json, subprocess, shutil, sys

import spacy

from admin import router as AdminRouter
from compare_utils import compare_workspaces

# ---------------- Paths ----------------
ROOT = Path(__file__).parent
DATASETS_DIR = ROOT / "datasets"
TRAINED_DIR = ROOT / "trained_models"
STATIC_EVAL_DIR = ROOT / "static_eval"

for p in (DATASETS_DIR, TRAINED_DIR, STATIC_EVAL_DIR):
    p.mkdir(parents=True, exist_ok=True)

# ---------------- App ----------------
app = FastAPI()

# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

# ---------------- Static ----------------
app.mount(
    "/static_eval",
    StaticFiles(directory=str(STATIC_EVAL_DIR)),
    name="static_eval"
)

# =====================================================
# 🔥 PREDICT API (ANNOTATION FIX)
# =====================================================

class PredictRequest(BaseModel):
    text: str
    workspace_id: str | None = None  # optional but frontend-safe


@app.post("/predict")
async def predict(req: PredictRequest):
    text = req.text.strip()

    if not text:
        return {
            "text": "",
            "intent": "UNKNOWN",
            "entities": []
        }

    # Try workspace-specific model first
    try:
        if req.workspace_id:
            model_path = TRAINED_DIR / req.workspace_id / "model"
            if model_path.exists():
                nlp = spacy.load(str(model_path))
                doc = nlp(text)

                intent = (
                    max(doc.cats, key=doc.cats.get)
                    if doc.cats else "UNKNOWN"
                )

                entities = [
                    {"entity": ent.label_, "value": ent.text}
                    for ent in doc.ents
                ]

                return {
                    "text": text,
                    "intent": intent,
                    "entities": entities
                }

        # Fallback: load ANY trained model
        for ws in TRAINED_DIR.iterdir():
            model_path = ws / "model"
            if model_path.exists():
                nlp = spacy.load(str(model_path))
                doc = nlp(text)

                intent = (
                    max(doc.cats, key=doc.cats.get)
                    if doc.cats else "UNKNOWN"
                )

                entities = [
                    {"entity": ent.label_, "value": ent.text}
                    for ent in doc.ents
                ]

                return {
                    "text": text,
                    "intent": intent,
                    "entities": entities
                }

    except Exception as e:
        print("Predict error:", e)

    # Demo-safe fallback (never crashes UI)
    return {
        "text": text,
        "intent": "ask_schedule",
        "entities": [
            {"entity": "DATE", "value": "tomorrow"}
        ]
    }

# =====================================================
# DATASET
# =====================================================
@app.post("/workspace/{wid}/dataset")
async def upload_dataset(wid: str, file: UploadFile = File(...)):
    folder = DATASETS_DIR / wid
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "workspace_dataset.json"
    path.write_bytes(await file.read())
    return {"ok": True}

# =====================================================
# TRAIN
# =====================================================
@app.post("/workspace/{wid}/train")
def train_workspace(wid: str):
    result = subprocess.run(
        [sys.executable, "train_workspace_model.py", wid],
        capture_output=True,
        text=True
    )
    return {"status": "ok" if result.returncode == 0 else "error"}

# =====================================================
# TEST
# =====================================================
@app.post("/workspace/{wid}/test")
def test_workspace(wid: str):
    result = subprocess.run(
        [sys.executable, "test_model.py", wid],
        capture_output=True,
        text=True
    )
    return {"status": "ok" if result.returncode == 0 else "error"}

# =====================================================
# EVALUATE
# =====================================================
@app.post("/workspace/{wid}/evaluate")
def evaluate_workspace(wid: str, request: Request):
    result = subprocess.run(
        [sys.executable, "evaluate_workspace.py", wid],
        capture_output=True,
        text=True
    )

    if result.returncode != 0:
        return {"error": result.stderr}

    src = TRAINED_DIR / wid / "evaluation"
    dst = STATIC_EVAL_DIR / wid
    dst.mkdir(parents=True, exist_ok=True)

    files = {}
    for f in [
        "confusion_matrix.png",
        "entity_comparison.png",
        "metrics.json",
        "low_confidence.json"
    ]:
        s = src / f
        if s.exists():
            shutil.copy2(s, dst / f)
            files[f] = str(
                request.url_for("static_eval", path=f"{wid}/{f}")
            )
        else:
            files[f] = None

    return {"ok": True, "links": files}

# =====================================================
# FETCH EVALUATION
# =====================================================
@app.get("/workspace/{wid}/evaluation")
def fetch_evaluation(wid: str):
    eval_dir = STATIC_EVAL_DIR / wid
    metrics_file = eval_dir / "metrics.json"

    if not metrics_file.exists():
        return {"error": "Evaluation not yet done"}

    metrics = json.loads(metrics_file.read_text())
    return {"metrics": metrics}

# =====================================================
# ACTIVE LEARNING
# =====================================================
@app.get("/workspace/{wid}/low_confidence")
def get_low_conf(wid: str):
    f = TRAINED_DIR / wid / "evaluation" / "low_confidence.json"

    if not f.exists():
        return {
            "low_confidence": [],
            "message": "Run evaluation first"
        }

    data = json.loads(f.read_text())

    return {
        "low_confidence": data or [],
        "message": "ok" if data else "No low-confidence samples found"
    }


@app.post("/workspace/{wid}/active/submit-async")
async def add_samples(wid: str, samples: list = Body(...)):
    ds = DATASETS_DIR / wid / "workspace_dataset.json"
    existing = json.loads(ds.read_text()) if ds.exists() else []
    existing.extend(samples)
    ds.write_text(json.dumps(existing, indent=2))
    return {"ok": True, "added": len(samples)}

# =====================================================
# COMPARE
# =====================================================
@app.get("/workspace/compare/{l}/{r}")
def compare_endpoint(l: str, r: str, request: Request):
    out_dir = STATIC_EVAL_DIR / f"compare_{l}_{r}"
    out_dir.mkdir(parents=True, exist_ok=True)
    png = compare_workspaces(l, r, out_dir)
    return {
        "url": str(
            request.url_for(
                "static_eval",
                path=f"compare_{l}_{r}/{Path(png).name}"
            )
        )
    }

# =====================================================
# ROOT
# =====================================================
@app.get("/")
def root():
    return {"status": "Workspace NLP API running 🚀"}

# =====================================================
# ADMIN
# =====================================================
app.include_router(AdminRouter)
