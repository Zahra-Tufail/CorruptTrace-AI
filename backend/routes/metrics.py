
from pathlib import Path
import json

from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/metrics", tags=["Model Performance"])

METRICS_PATH = (
    Path(__file__).resolve().parents[1]
    / "ml_models"
    / "metrics.json"
)


@router.get("/overview")
def get_model_metrics():

    if not METRICS_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Model evaluation metrics not found. Train the model first."
        )

    with open(METRICS_PATH, "r") as file:
        metrics = json.load(file)

    return metrics
