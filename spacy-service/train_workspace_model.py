import json
import random
from pathlib import Path
import spacy
from spacy.training import Example


def train_workspace(workspace_id: str, epochs: int = 15):
    print(f"\n==== TRAINING STARTED FOR WORKSPACE: {workspace_id} ====\n", flush=True)

    # ------------------------------
    # Load dataset
    # ------------------------------
    dataset_path = Path("datasets") / workspace_id / "workspace_dataset.json"
    if not dataset_path.exists():
        print(f"❌ Dataset not found: {dataset_path}")
        return

    print(f"Loading dataset → {dataset_path}")
    data = json.loads(dataset_path.read_text(encoding="utf-8"))
    print(f"Loaded {len(data)} samples.\n")

    # ------------------------------
    # Load base model
    # ------------------------------
    print("Loading base model en_core_web_sm…")
    nlp = spacy.load("en_core_web_sm")

    # ------------------------------
    # TEXT CLASSIFICATION
    # ------------------------------
    if "textcat" not in nlp.pipe_names:
        textcat = nlp.add_pipe("textcat", last=True)
    else:
        textcat = nlp.get_pipe("textcat")

    intents = sorted(list({item["intent"] for item in data}))
    print(f"Detected intents: {intents}")

    for label in intents:
        textcat.add_label(label)

    # ------------------------------
    # NER
    # ------------------------------
    if "ner" not in nlp.pipe_names:
        ner = nlp.add_pipe("ner", last=True)
    else:
        ner = nlp.get_pipe("ner")

    entity_labels = set()
    for item in data:
        for ent in item.get("entities", []):
            entity_labels.add(ent["label"])

    print(f"Detected entity labels: {list(entity_labels)}")

    for lbl in entity_labels:
        ner.add_label(lbl)

    # ------------------------------
    # Build Examples (FIXED VERSION)
    # ------------------------------
    print("Preparing training examples…")
    examples = []
    skipped = 0

    for item in data:
        text = item["text"]
        doc = nlp.make_doc(text)

        # Cats (intents)
        cats = {label: 1.0 if label == item["intent"] else 0.0 for label in intents}

        # Entities with SAFE span alignment
        ents = []
        for ent in item.get("entities", []):
            start = int(ent["start"])
            end = int(ent["end"])
            label = ent["label"]

            # Try "contract" alignment
            span = doc.char_span(start, end, label=label, alignment_mode="contract")

            # If that fails, try "expand"
            if span is None:
                span = doc.char_span(start, end, label=label, alignment_mode="expand")

            # If still fails, skip
            if span is None:
                skipped += 1
                continue

            ents.append((span.start_char, span.end_char, label))

        ann = {"cats": cats, "entities": ents}
        examples.append(Example.from_dict(doc, ann))

    if skipped:
        print(f"⚠️ Skipped {skipped} entity spans due to alignment issues.\n")

    # ------------------------------
    # Initialize optimizer
    # ------------------------------
    print("Initializing optimizer…")
    optimizer = nlp.initialize()

    # ------------------------------
    # Training loop
    # ------------------------------
    print("\n==== TRAINING EPOCHS ====\n")
    for epoch in range(epochs):
        random.shuffle(examples)
        losses = {}
        nlp.update(examples, sgd=optimizer, losses=losses)
        print(f"Epoch {epoch+1}/{epochs} — Losses: {losses}", flush=True)

    # ------------------------------
    # Save model
    # ------------------------------
    output_path = Path("trained_models") / workspace_id / "model"
    output_path.mkdir(parents=True, exist_ok=True)

    nlp.to_disk(output_path)
    print(f"\n🎉 Training complete! Model saved at: {output_path}\n")

    return str(output_path)


# ------------------------------
# Run from CLI
# ------------------------------
if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python train_workspace_model.py <workspace_id>")
    else:
        train_workspace(sys.argv[1])
