import spacy
from spacy.training.example import Example
import json
from pathlib import Path

print("🔹 Loading base model 'en_core_web_sm'...")
nlp = spacy.load("en_core_web_sm")

# ✅ Add TextCategorizer if not already in the pipeline
if "textcat" not in nlp.pipe_names:
    textcat = nlp.add_pipe("textcat", last=True)
else:
    textcat = nlp.get_pipe("textcat")

# Add your intent labels
labels = ["book_travel", "food_order", "education_query", "finance_query", "health_query", "general_query"]
for label in labels:
    textcat.add_label(label)

# ✅ Load your JSON training data
with open("training_data.json", "r", encoding="utf-8") as f:
    train_data = json.load(f)

examples = []
for item in train_data:
    doc = nlp.make_doc(item["text"])
    ents = []
    for ent in item.get("entities", []):
        start = ent.get("start")
        end = ent.get("end")
        label = ent.get("label")
        if start is not None and end is not None:
            ents.append((start, end, label))
    cats = {label: label == item["intent"] for label in labels}
    examples.append(Example.from_dict(doc, {"entities": ents, "cats": cats}))

# ✅ Train both NER and Intent Classifier
optimizer = nlp.initialize()
for epoch in range(10):
    losses = {}
    nlp.update(examples, sgd=optimizer, losses=losses)
    print(f"Epoch {epoch+1} Losses: {losses}")

# ✅ Save the trained model
output_dir = Path("trained_model")
output_dir.mkdir(exist_ok=True)
nlp.to_disk(output_dir)
print("✅ Model trained and saved to 'trained_model/'")
