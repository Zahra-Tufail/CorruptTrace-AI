
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.regions import router as regions_router
from database import engine, Base
from routes.individuals import router as individuals_router
import models
from routes.metrics import router as metrics_router
from routes.auth import router as auth_router
from routes.predictions import router as predictions_router
from routes.admin import router as admin_router
from routes.admin import router as admin_router

app = FastAPI(
    title="CorruptTrace AI",
    description="Financial Anomaly Detection and Geographical Intelligence Platform",
    version="1.0.0"
)

# Allow the Next.js frontend to communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Create database tables
Base.metadata.create_all(bind=engine)

# Register authentication routes
app.include_router(auth_router)
app.include_router(regions_router)
app.include_router(individuals_router)
app.include_router(metrics_router)
app.include_router(predictions_router)
app.include_router(admin_router)
app.include_router(admin_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to CorruptTrace AI",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected"
    }
