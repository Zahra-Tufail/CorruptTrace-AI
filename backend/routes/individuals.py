
from pathlib import Path
import pandas as pd
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/individuals", tags=["Individual Investigation"])

DATASET_PATH = (
    Path(__file__).resolve().parents[1]
    / "data"
    / "raw"
    / "CorruptTrace_Master_Dataset.csv"
)

def load_dataset():
    if not DATASET_PATH.exists():
        raise HTTPException(status_code=404, detail="Dataset not found.")

    return pd.read_csv(DATASET_PATH)


@router.get("/search")
def search_individuals(
    q: str = Query(..., min_length=1)
):
    df = load_dataset()

    results = df[
        df["individual_id"].astype(str).str.contains(q, case=False, na=False)
        | df["country_name"].astype(str).str.contains(q, case=False, na=False)
        | df["region_name"].astype(str).str.contains(q, case=False, na=False)
    ].head(50)

    columns = [
        "individual_id",
        "country_name",
        "region_name",
        "occupation_group",
        "risk_score",
        "risk_band"
    ]

    return results[columns].where(pd.notna(results[columns]), None).to_dict(orient="records")



@router.get("/{profile_id}")
def get_individual(profile_id: str):
    df = load_dataset()

    result = df[df["individual_id"].astype(str) == profile_id]

    if result.empty:
        raise HTTPException(status_code=404, detail="Profile not found.")

    record = result.iloc[0]

    def safe_value(value):
        if pd.isna(value):
            return None

        if hasattr(value, "item"):
            return value.item()

        return value

    def monthly_series(prefix):
        return [
            {
                "month": f"{year}-{month:02d}",
                "amount": safe_value(
                    record.get(f"{prefix}_{year}_{month:02d}_usd")
                )
            }
            for year in (2024, 2025)
            for month in range(1, 13)
        ]

    return {
        "profile_id": safe_value(record["individual_id"]),
        "country": safe_value(record["country_name"]),
        "region": safe_value(record["region_name"]),
        "region_type": safe_value(record["region_type"]),
        "profile_created_year": safe_value(record["profile_created_year"]),
        "occupation": safe_value(record["occupation_group"]),
        "income": safe_value(record["declared_monthly_income_usd"]),
        "average_monthly_deposits_usd": safe_value(
            record["average_monthly_deposits_usd"]
        ),
        "max_monthly_deposit_usd": safe_value(
            record["max_monthly_deposit_usd"]
        ),
        "deposit_to_income_ratio": safe_value(
            record["deposit_to_income_ratio"]
        ),
        "risk_score": safe_value(record["risk_score"]),
        "risk_band": safe_value(record["risk_band"]),
        "risk_explanation": safe_value(record["risk_explanation"]),
        "total_deposits": safe_value(record["total_deposits_usd"]),
        "total_withdrawals": safe_value(record["total_withdrawals_usd"]),
        "transaction_count": safe_value(record["transaction_count"]),
        "property_count": safe_value(record["property_count"]),
        "property_value": safe_value(record["total_property_value_usd"]),
        "average_property_value_usd": safe_value(
            record["average_property_value_usd"]
        ),
        "company_count": safe_value(record["company_count"]),
        "foreign_company_count": safe_value(record["foreign_registered_company_count"]),
        "unique_transaction_channels": safe_value(
            record["unique_transaction_channels"]
        ),
        "unique_counterparty_countries": safe_value(
            record["unique_counterparty_countries"]
        ),
        "monthly_deposits": monthly_series("deposit"),
        "monthly_withdrawals": monthly_series("withdrawal"),
        "synthetic_pattern_label": safe_value(record["synthetic_pattern_label"])
    }
