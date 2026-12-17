
from pathlib import Path
import joblib
import pandas as pd

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Prediction
from activity import log_activity
from dependencies import get_current_user

router = APIRouter(
    prefix="/predictions",
    tags=["ML Predictions"]
)

BASE_DIR = Path(__file__).resolve().parents[1]

DATASET_PATH = (
    BASE_DIR / "data" / "raw" / "CorruptTrace_Master_Dataset.csv"
)

MODEL_PATH = BASE_DIR / "ml_models" / "random_forest.pkl"


@router.get("/{profile_id}")
def predict_individual(
    profile_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    # Check saved model
    if not MODEL_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Trained ML model not found."
        )

    # Check dataset
    if not DATASET_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Master dataset not found."
        )

    # Load model and its original feature list
    saved_model = joblib.load(MODEL_PATH)
    model = saved_model["model"]
    features = saved_model["features"]

    # Find individual
    df = pd.read_csv(DATASET_PATH)

    result = df[
        df["individual_id"].astype(str) == profile_id
    ]

    if result.empty:
        raise HTTPException(
            status_code=404,
            detail="Individual profile not found."
        )

    # Prepare features exactly as during training
    input_data = result[features].fillna(0)

    # Generate prediction
    prediction = int(model.predict(input_data)[0])

    probabilities = model.predict_proba(input_data)[0]
    probability = float(
        probabilities[list(model.classes_).index(prediction)]
    )

    # Interpret the predicted cohort
    predicted_class = (
        "Pattern-like"
        if prediction == 1
        else "Baseline-like"
    )

    # Save prediction history
    new_prediction = Prediction(
        user_id=current_user.id,
        individual_id=None,
        predicted_class=predicted_class,
        probability=round(probability, 4),
        model_version="Random Forest v1"
    )

    db.add(new_prediction)
    db.commit()
    db.refresh(new_prediction)
    log_activity(
    db,
    current_user.id,
    "ML Prediction",
    f"Prediction generated for profile {profile_id}."
)

    return {
        "profile_id": profile_id,
        "predicted_class": predicted_class,
        "predicted_label": prediction,
        "probability": round(probability, 4),
        "confidence_percentage": round(probability * 100, 2),
        "model_name": "Random Forest",
        "model_version": "Random Forest v1",
        "interpretation": (
            "The model identifies this profile as resembling "
            "the planted synthetic pattern cohort."
            if prediction == 1
            else
            "The model identifies this profile as resembling "
            "the baseline cohort."
        ),
        "disclaimer": (
            "This is a model classification of synthetic dataset "
            "patterns, not evidence of actual corruption or wrongdoing."
        ),
        "prediction_record_id": new_prediction.id
    }
