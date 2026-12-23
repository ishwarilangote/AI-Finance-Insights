from collections import defaultdict
import numpy as np
from fastapi import APIRouter, Depends
from sklearn.linear_model import LinearRegression
from sqlalchemy.orm import Session
from .. import models
from ..database import get_db

router = APIRouter(prefix="/api/forecast", tags=["forecast"])

@router.get("/next-month")
def predict_next_month(db: Session = Depends(get_db)):
    rows = db.query(models.Transaction).filter(models.Transaction.type == "expense").all()

    by_month = defaultdict(float)
    for r in rows:
        month_key = (r.date or "")[:7]
        if len(month_key) == 7:
            by_month[month_key] += r.amount

    months = sorted(by_month.keys())
    values = [by_month[m] for m in months]

    if len(values) == 0:
        return {
            "predicted_expenses": 0.0,
            "method": "no_data",
            "months_used": 0,
        }

    if len(values) == 1:
        return {
            "predicted_expenses": round(values[0], 2),
            "method": "single_month_fallback",
            "months_used": 1,
        }

    X = np.arange(len(values)).reshape(-1, 1)
    y = np.array(values, dtype=float)

    model = LinearRegression()
    model.fit(X, y)
    pred = float(model.predict(np.array([[len(values)]]))[0])
    pred = max(0.0, pred)

    return {
        "predicted_expenses": round(pred, 2),
        "method": "linear_regression",
        "months_used": len(values),
        "history": [{"month": m, "expenses": round(v, 2)} for m, v in zip(months, values)],
    }
