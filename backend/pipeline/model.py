
from pathlib import Path
import json
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)

BASE_DIR = Path(__file__).resolve().parents[1]

DATASET_PATH = BASE_DIR / "data" / "raw" / "CorruptTrace_Master_Dataset.csv"
MODEL_DIR = BASE_DIR / "ml_models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)


def train_model():

    print("Loading dataset...")
    df = pd.read_csv(DATASET_PATH)

    target = "synthetic_pattern_label"

    # Remove target, identifiers, and fields that could leak the answer.
    excluded = [
        "synthetic_pattern_label",
        "risk_score",
        "risk_band",
        "risk_explanation",
        "regional_indicator_year",
        "regional_indicator_name",
        "regional_indicator_data_status",
        "synthetic_anomaly_rate_pct",
    ]

    features = []

    for column in df.select_dtypes(include="number").columns:

        if column in excluded:
            continue

        if "id" in column.lower():
            continue

        if "risk" in column.lower():
            continue

        if "flag" in column.lower():
            continue

        if "indicator" in column.lower():
            continue

        features.append(column)

    X = df[features].fillna(0)
    y = df[target]

    print("Splitting dataset...")

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.20,
        random_state=42,
        stratify=y
    )

    print("Training Random Forest...")

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        random_state=42,
        class_weight="balanced",
        n_jobs=-1
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    probabilities = model.predict_proba(X_test)[:, 1]

    metrics = {
        "accuracy": round(accuracy_score(y_test, predictions), 4),
        "precision": round(precision_score(y_test, predictions, zero_division=0), 4),
        "recall": round(recall_score(y_test, predictions, zero_division=0), 4),
        "f1_score": round(f1_score(y_test, predictions, zero_division=0), 4),
        "auc_score": round(roc_auc_score(y_test, probabilities), 4),
        "confusion_matrix": confusion_matrix(y_test, predictions).tolist(),
        "model_name": "Random Forest",
        "test_records": len(y_test),
        "training_records": len(y_train),
        "features_used": features
    }

    joblib.dump(
        {"model": model, "features": features},
        MODEL_DIR / "random_forest.pkl"
    )

    with open(MODEL_DIR / "metrics.json", "w") as file:
        json.dump(metrics, file, indent=4)

    print("\nMODEL EVALUATION")
    print("-------------------------")
    print("Accuracy:", metrics["accuracy"])
    print("Precision:", metrics["precision"])
    print("Recall:", metrics["recall"])
    print("F1 Score:", metrics["f1_score"])
    print("ROC-AUC:", metrics["auc_score"])
    print("Confusion Matrix:", metrics["confusion_matrix"])
    print("\nModel and metrics saved successfully.")


if __name__ == "__main__":
    train_model()
