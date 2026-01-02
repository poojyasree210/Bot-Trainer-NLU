import spacy, json, random
from spacy.training.example import Example
from pathlib import Path

print("Loading train.json ...")
train_data = json.loads(Path("train.json").read_text(encoding="utf-8"))

# Create blank spaCy pipeline
nlp = spacy.blank("en")

# Add text classification component
textcat = nlp.add_pipe("textcat")

# Extract unique intent labels
intents = sorted({item["intent"] for item in train_data})
print("Intents:", intents)

# Add labels to textcat
for label in intents:
    textcat.add_label(label)

# Convert training data to spaCy Examples
examples = []
for item in train_data:
    doc = nlp.make_doc(item["text"])
    cats = {label: 1.0 if label == item["intent"] else 0.0 for label in intents}
    examples.append(Example.from_dict(doc, {"cats": cats}))

# Train model
optimizer = nlp.initialize()

for epoch in range(25):  # 25 epochs is good for small data
    random.shuffle(examples)
    losses = {}
    for i in range(0, len(examples), 8):
        batch = examples[i:i+8]
        nlp.update(batch, sgd=optimizer, losses=losses)
    print(f"Epoch {epoch+1} Losses: {losses}")

# Save model
output = Path("trained_model")
output.mkdir(exist_ok=True)
nlp.to_disk(output)

print("Model saved to trained_model/")
