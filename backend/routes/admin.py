
from pathlib import Path
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import User, ActivityLog
from dependencies import get_admin_user

router = APIRouter(
    prefix="/admin",
    tags=["Administration"]
)

BASE_DIR = Path(__file__).resolve().parents[1]
MODEL_PATH = BASE_DIR / "ml_models" / "random_forest.pkl"
METRICS_PATH = BASE_DIR / "ml_models" / "metrics.json"


@router.get("/users")
def get_users(
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    users = db.query(User).order_by(User.id.desc()).all()

    return [
        {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at
        }
        for user in users
    ]


@router.get("/activity-logs")
def get_activity_logs(
    db: Session = Depends(get_db),
    admin=Depends(get_admin_user)
):
    logs = (
        db.query(ActivityLog)
        .order_by(ActivityLog.id.desc())
        .limit(100)
        .all()
    )

    return [
        {
            "id": log.id,
            "user_id": log.user_id,
            "action": log.action,
            "details": log.details,
            "created_at": log.created_at
        }
        for log in logs
    ]


@router.get("/model-status")
def get_model_status(admin=Depends(get_admin_user)):
    metrics = None

    if METRICS_PATH.exists():
        with open(METRICS_PATH, "r") as file:
            metrics = json.load(file)

    return {
        "model_name": "Random Forest",
        "model_version": "Random Forest v1",
        "model_available": MODEL_PATH.exists(),
        "metrics_available": METRICS_PATH.exists(),
        "metrics": metrics
    }
