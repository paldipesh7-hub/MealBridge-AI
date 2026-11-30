
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.users import router as users_router
from app.api.organizations import router as organizations_router
from app.api.food_donations import router as food_donations_router
from app.api.food_donation_requests import router as food_donation_requests_router
from app.api.pickups import router as pickups_router
from app.api.notifications import router as notifications_router


app = FastAPI(
    title="MealBridge AI API",
    description="Backend API for the MealBridge AI food rescue and redistribution platform.",
    version="1.0.0",
)


# Configure CORS using comma-separated frontend origins.
frontend_origins = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)

allowed_origins = [
    origin.strip()
    for origin in frontend_origins.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(users_router)
app.include_router(organizations_router)
app.include_router(food_donations_router)
app.include_router(food_donation_requests_router)
app.include_router(pickups_router)
app.include_router(notifications_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to MealBridge AI API!",
        "status": "running",
        "project": "MealBridge AI",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MealBridge AI Backend",
    }
