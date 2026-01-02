import json
from pathlib import Path
import spacy
from sklearn.metrics import classification_report, confusion_matrix
import matplotlib.pyplot as plt
import seaborn as sns

def evaluate_model(model_dir: str, test_json_path: str, output_dir: str):
    model_path = Path(model_dir)
    test_path = Path(test_json_path)
    out_dir = Path(output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    print("Loading test.json...")
    test_data = json.loads(test_path.read_text(encoding="utf-8"))

    print("Loading trained intent model...")
    nlp = spacy.load(model_path)

    y_true, y_pred = [], []

    # ---------- INTENT EVALUATION ----------
    for item in test_data:
        text = item["text"]
        true_intent = item["intent"]
        doc = nlp(text)
        pred = doc.cats
        pred_label = max(pred, key=pred.get)

        y_true.append(true_intent)
        y_pred.append(pred_label)

    report = classification_report(y_true, y_pred, output_dict=True)
    (out_dir / "metrics.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    # ---------- CONFUSION MATRIX ----------
    labels = sorted(list(set(y_true)))
    cm = confusion_matrix(y_true, y_pred, labels=labels)

    with open(out_dir / "intent_confusion_matrix.csv", "w", encoding="utf-8") as f:
        f.write("," + ",".join(labels) + "\n")
        for i, row in enumerate(cm):
            f.write(labels[i] + "," + ",".join(map(str, row)) + "\n")

    sns.heatmap(cm, annot=True, cmap="Blues", xticklabels=labels, yticklabels=labels)
    plt.title("Intent Confusion Matrix")
    plt.tight_layout()
    plt.savefig(out_dir / "confusion_matrix.png")
    plt.close()

    # ---------- ENTITY EVALUATION ----------
    correct, total = 0, 0
    for item in test_data:
        text = item["text"]
        doc = nlp(text)
        pred_entities = [(ent.label_, ent.start_char, ent.end_char) for ent in doc.ents]
        for t in item.get("entities", []):
            total += 1
            if (t["label"], t["start"], t["end"]) in pred_entities:
                correct += 1

    entity_results = {"correct": correct, "total": total}
    (out_dir / "entity_eval_results.json").write_text(json.dumps(entity_results, indent=2), encoding="utf-8")

    plt.bar(["Correct", "Wrong"], [correct, total - correct], color=["green", "red"])
    plt.title("Entity Extraction Comparison")
    plt.tight_layout()
    plt.savefig(out_dir / "entity_comparison.png")
    plt.close()

    # ---------- LOW CONFIDENCE FOR ACTIVE LEARNING ----------
    CONF_THRESHOLD = 0.60
    low_conf = []
    for item in test_data:
        text = item["text"]
        true_intent = item["intent"]
        doc = nlp(text)
        pred = doc.cats
        pred_label = max(pred, key=pred.get)
        conf = float(pred[pred_label])

        if conf < CONF_THRESHOLD or pred_label != true_intent:
            low_conf.append({
                "text": text,
                "true_intent": true_intent,
                "predicted_intent": pred_label,
                "confidence": conf,
                "entities": item.get("entities", [])
            })

    (out_dir / "low_confidence.json").write_text(json.dumps(low_conf, indent=2), encoding="utf-8")
    print("Low confidence examples saved:", out_dir / "low_confidence.json")

    print("Evaluation completed.")
    return True
