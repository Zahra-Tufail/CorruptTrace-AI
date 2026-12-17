
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/regions",
    tags=["Regional Intelligence"]
)

DATASET_PATH = (
    Path(__file__).resolve().parents[1]
    / "data"
    / "raw"
    / "CorruptTrace_Master_Dataset.csv"
)


def load_dataset():
    if not DATASET_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Master dataset was not found."
        )

    try:
        return pd.read_csv(DATASET_PATH)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not read dataset: {str(error)}"
        )


def clean_records(data):
    return data.astype(object).where(
        pd.notna(data), None
    ).to_dict(orient="records")


@router.get("/overview")
def get_regional_overview():
    df = load_dataset()

    total_profiles = len(df)
    total_countries = int(df["country_name"].nunique())
    total_regions = int(df["region_name"].nunique())

    flagged_profiles = int(
        df["synthetic_pattern_label"].fillna(0).sum()
    )

    average_risk = round(
        float(df["risk_score"].mean()), 2
    )

    total_deposits = round(
        float(df["total_deposits_usd"].sum()), 2
    )

    total_withdrawals = round(
        float(df["total_withdrawals_usd"].sum()), 2
    )

    country_data = (
        df.groupby("country_name")
        .agg(
            profiles=("individual_id", "count"),
            average_risk=("risk_score", "mean"),
            total_deposits=("total_deposits_usd", "sum"),
            total_withdrawals=("total_withdrawals_usd", "sum"),
            flagged_profiles=("synthetic_pattern_label", "sum")
        )
        .reset_index()
        .sort_values("average_risk", ascending=False)
    )

    country_data["average_risk"] = (
        country_data["average_risk"].round(2)
    )

    country_data["total_deposits"] = (
        country_data["total_deposits"].round(2)
    )

    country_data["total_withdrawals"] = (
        country_data["total_withdrawals"].round(2)
    )

    region_data = (
        df.groupby(["country_name", "region_name", "region_type"])
        .agg(
            profiles=("individual_id", "count"),
            average_risk=("risk_score", "mean"),
            total_deposits=("total_deposits_usd", "sum"),
            flagged_profiles=("synthetic_pattern_label", "sum"),
            indicator_rate=("synthetic_anomaly_rate_pct", "first"),
            indicator_year=("regional_indicator_year", "first")
        )
        .reset_index()
        .sort_values("average_risk", ascending=False)
    )

    region_data["average_risk"] = (
        region_data["average_risk"].round(2)
    )

    region_data["total_deposits"] = (
        region_data["total_deposits"].round(2)
    )

    return {
        "summary": {
            "total_profiles": total_profiles,
            "total_countries": total_countries,
            "total_regions": total_regions,
            "flagged_profiles": flagged_profiles,
            "average_risk_score": average_risk,
            "total_deposits_usd": total_deposits,
            "total_withdrawals_usd": total_withdrawals
        },
        "countries": clean_records(country_data),
        "regions": clean_records(region_data)
    }
