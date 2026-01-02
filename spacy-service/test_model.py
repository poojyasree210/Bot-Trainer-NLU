import spacy

# Load your custom trained model
nlp = spacy.load("custom_nlu_model")

# Test sentences
texts = [
    "Book a flight to Paris",
    "Order a pizza from Domino’s",
    "Enroll me in the Data Science course",
    "Pay my phone bill",
    "Book a doctor’s appointment",
    "Tell me a joke"
]

for text in texts:
    doc = nlp(text)
    intent = max(doc.cats, key=doc.cats.get)
    print(f"\nText: {text}")
    print(f"Predicted Intent: {intent}")
    print("Entities:", [(ent.text, ent.label_) for ent in doc.ents])
