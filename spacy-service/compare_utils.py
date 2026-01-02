# compare_utils.py
from pathlib import Path
import json
import matplotlib
matplotlib.use("Agg")   # <-- ADD THIS LINE

import matplotlib.pyplot as plt

import numpy as np

ROOT = Path(__file__).parent
TRAINED_DIR = ROOT / "trained_models"

def load_metrics_for(wid: str):
    metrics_file = TRAINED_DIR / wid / "evaluation" / "metrics.json"
    if not metrics_file.exists():
        return None
    try:
        return json.loads(metrics_file.read_text(encoding="utf-8"))
    except:
        return None

def f1_from_metrics(metrics, key="intent"):
    if not metrics:
        return 0.0
    # Support multiple formats:
    # - If metrics has 'intent' -> {'f1': ...}
    if key in metrics and isinstance(metrics[key], dict) and "f1" in metrics[key]:
        return float(metrics[key].get("f1", 0) or 0)
    # - Else if sklearn's classification_report structure exists:
    if "weighted avg" in metrics and isinstance(metrics["weighted avg"], dict):
        # older sklearn uses "f1-score" key
        return float(metrics["weighted avg"].get("f1-score", metrics["weighted avg"].get("f1", 0)) or 0)
    return 0.0

def compare_workspaces(left_id: str, right_id: str, out_dir: Path):
    left_metrics = load_metrics_for(left_id)
    right_metrics = load_metrics_for(right_id)

    if left_metrics is None and right_metrics is None:
        raise Exception("No metrics for either workspace.")

    left_intent_f1 = f1_from_metrics(left_metrics, "intent")
    right_intent_f1 = f1_from_metrics(right_metrics, "intent")

    left_entity_f1 = (left_metrics.get("entities", {}).get("f1", 0) if left_metrics else 0) or 0
    right_entity_f1 = (right_metrics.get("entities", {}).get("f1", 0) if right_metrics else 0) or 0

    labels = ["Intent F1", "Entity F1"]
    left_vals = [left_intent_f1, left_entity_f1]
    right_vals = [right_intent_f1, right_entity_f1]

    x = np.arange(len(labels))
    width = 0.35

    plt.figure(figsize=(6,4))
    plt.bar(x - width/2, left_vals, width, label=f"{left_id[:8]}")
    plt.bar(x + width/2, right_vals, width, label=f"{right_id[:8]}")
    plt.ylim(0, 1)
    plt.xticks(x, labels)
    plt.ylabel("Score (0-1)")
    plt.title("Workspace Comparison")
    plt.legend()
    plt.tight_layout()
    output_file = out_dir / "comparison.png"
    plt.savefig(output_file)
    plt.close()
    return str(output_file)
