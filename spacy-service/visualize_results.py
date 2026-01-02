import json
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path


def save_visuals_from_eval_dir(eval_dir: str):
    eval_path = Path(eval_dir)

    # ------------------------------
    # CONFUSION MATRIX
    # ------------------------------
    cm_file = eval_path / "intent_confusion_matrix.csv"
    if cm_file.exists():
        try:
            df_cm = pd.read_csv(cm_file, index_col=0)

            plt.figure(figsize=(8, 6))
            sns.heatmap(df_cm, annot=True, cmap="Blues", fmt="g")
            plt.title("Intent Confusion Matrix")
            plt.tight_layout()
            plt.savefig(eval_path / "confusion_matrix.png")
            plt.close()

            print(f"📘 Saved: {eval_path/'confusion_matrix.png'}")
        except Exception as e:
            print(f"[warn] Could not generate confusion matrix heatmap: {e}")
    else:
        print(f"[warn] No confusion CSV found at: {cm_file}")

    # ------------------------------
    # ENTITY COMPARISON
    # ------------------------------
    entity_file = eval_path / "entity_eval_results.json"
    if entity_file.exists():
        try:
            with open(entity_file, "r", encoding="utf-8") as f:
                items = json.load(f)

            true_counts = {}
            pred_counts = {}

            for item in items:
                # TRUE
                for e in item.get("true_entities", []):
                    true_counts[e["label"]] = true_counts.get(e["label"], 0) + 1

                # PREDICTED
                for e in item.get("predicted_entities", []):
                    pred_counts[e["entity"]] = pred_counts.get(e["entity"], 0) + 1

            labels = sorted(set(list(true_counts.keys()) + list(pred_counts.keys())))

            df = pd.DataFrame({
                "Entity Label": labels,
                "True Count": [true_counts.get(l, 0) for l in labels],
                "Predicted Count": [pred_counts.get(l, 0) for l in labels],
            }).set_index("Entity Label")

            plt.figure(figsize=(12, 6))
            df.plot(kind="bar")
            plt.title("True vs Predicted Entity Counts")
            plt.tight_layout()
            plt.savefig(eval_path / "entity_comparison.png")
            plt.close()

            print(f"📗 Saved: {eval_path/'entity_comparison.png'}")
        except Exception as e:
            print(f"[warn] Could not generate entity comparison image: {e}")
    else:
        print(f"[warn] No entity evaluation file found at: {entity_file}")


# CLI support
if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("❌ Usage: python visualize_results.py <eval_dir>")
    else:
        save_visuals_from_eval_dir(sys.argv[1])
