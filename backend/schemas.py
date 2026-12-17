
from wsgiref.validate import validator

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
    

# USER REGISTRATION
class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8)


# USER RESPONSE
class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


# LOGIN RESPONSE
class TokenResponse(BaseModel):
    access_token: str
    token_type: str


# INDIVIDUAL RESPONSE
class IndividualResponse(BaseModel):
    id: int
    profile_id: str
    country: Optional[str] = None
    region: Optional[str] = None
    occupation: Optional[str] = None
    annual_income: Optional[float] = None
    risk_score: Optional[float] = None
    risk_band: Optional[str] = None

    model_config = {"from_attributes": True}


# PREDICTION RESPONSE
class PredictionResponse(BaseModel):
    id: int
    predicted_class: str
    probability: Optional[float] = None
    model_version: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
