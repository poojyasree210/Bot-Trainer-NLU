import json, random
from pathlib import Path

def split_dataset(workspace_id, test_ratio=0.2):
    """
    Split dataset for a specific workspace.
    Example:
      datasets/student.json  ---> student_train.json + student_test.json
      datasets/trainer.json  ---> trainer_train.json + trainer_test.json
    """

    random.seed(42)

    dataset_path = Path("datasets") / f"{workspace_id}.json"

    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found: {dataset_path}")

    data = json.loads(dataset_path.read_text(encoding="utf-8"))

    random.shuffle(data)
    split_idx = int(len(data) * (1 - test_ratio))

    train = data[:split_idx]
    test = data[split_idx:]

    # Save train + test
    (Path("datasets") / f"{workspace_id}_train.json").write_text(
        json.dumps(train, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )

    (Path("datasets") / f"{workspace_id}_test.json").write_text(
        json.dumps(test, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )

    print(f"[{workspace_id}] Saved {len(train)} train and {len(test)} test examples.")

    return len(train), len(test)
