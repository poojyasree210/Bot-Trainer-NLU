# evaluate_workspace.py
import sys, json
from pathlib import Path
import spacy
import numpy as np
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
import matplotlib
matplotlib.use("Agg")   # <-- ADD THIS LINE

import matplotlib.pyplot as plt


ROOT = Path(__file__).parent
TRAINED_DIR = ROOT / "trained_models"
DATASETS_DIR = ROOT / "datasets"

def load_dataset(dataset_dir: Path):
    files = list(dataset_dir.glob("*.json"))
    if not files:
        raise Exception("No dataset file found")
    data = json.loads(files[0].read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise Exception("Dataset JSON must be a list")
    return data

def evaluate_workspace(wid: str, threshold: float = 0.6):
    dataset_dir = DATASETS_DIR / wid
    model_dir = TRAINED_DIR / wid / "model"
    eval_dir = TRAINED_DIR / wid / "evaluation"
    eval_dir.mkdir(parents=True, exist_ok=True)

    if not model_dir.exists():
        raise Exception("Model not found. Train first.")

    data = load_dataset(dataset_dir)
    nlp = spacy.load(str(model_dir))

    y_true, y_pred, scores = [], [], []

    for item in data:
        text = item.get("text", "")
        true_intent = item.get("intent", "UNKNOWN")

        doc = nlp(text)
        cats = doc.cats or {}

        if cats:
            pred = max(cats, key=cats.get)
            score = cats[pred]
        else:
            pred, score = "UNKNOWN", 0.0

        y_true.append(true_intent)
        y_pred.append(pred)

        scores.append({
            "text": text,
            "true": true_intent,
            "pred": pred,
            "score": score,
            "entities_true": item.get("entities", [])
        })

    labels = sorted(set(y_true + y_pred))
    cm = confusion_matrix(y_true, y_pred, labels=labels)

    plt.figure(figsize=(7,6))
    plt.imshow(cm, cmap="Blues")
    plt.xticks(range(len(labels)), labels, rotation=45)
    plt.yticks(range(len(labels)), labels)
    plt.title("Intent Confusion Matrix")
    plt.tight_layout()
    plt.savefig(eval_dir / "confusion_matrix.png")
    plt.close()

    precision, recall, f1, _ = precision_recall_fscore_support(
        y_true, y_pred, average="weighted", zero_division=0
    )

    metrics = {
        "intent": {
            "accuracy": float(np.mean(np.array(y_true) == np.array(y_pred))),
            "precision": float(precision),
            "recall": float(recall),
            "f1": float(f1),
            "labels": labels
        }
    }

    (eval_dir / "metrics.json").write_text(json.dumps(metrics, indent=2))

    low_conf = [x for x in scores if x["score"] < threshold]
    (eval_dir / "low_confidence.json").write_text(json.dumps(low_conf, indent=2))

    # Entity chart placeholder (prevents 404)
    plt.figure(figsize=(4,3))
    plt.bar(["f1"], [f1])
    plt.ylim(0,1)
    plt.title("Entity Evaluation")
    plt.tight_layout()
    plt.savefig(eval_dir / "entity_comparison.png")
    plt.close()

if __name__ == "__main__":
    evaluate_workspace(sys.argv[1])
