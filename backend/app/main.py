from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from .routers import analytics, forecast, insights, transactions

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Finance Insights API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transactions.router)
app.include_router(analytics.router)

@app.get("/health")
def health():
    return {"status": "ok"}

