import json

with open("entity_eval_results.json") as f:
    data = json.load(f)

print(data)
