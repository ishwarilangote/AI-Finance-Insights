from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import models
from ..database import get_db

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    rows = db.query(models.Transaction).all()

    income = sum(r.amount for r in rows if r.type == "income")
    expenses = sum(r.amount for r in rows if r.type == "expense")
    balance = income - expenses
    savings_rate = round(max(0.0, (balance / income) * 100), 1) if income > 0 else 0.0

    by_category = defaultdict(float)
    by_month = defaultdict(lambda: {"month": "", "income": 0.0, "expenses": 0.0})

    for r in rows:
        month_key = (r.date or "")[:7] or "unknown"
        bucket = by_month[month_key]
        bucket["month"] = month_key
        if r.type == "income":
            bucket["income"] += r.amount
        else:
            by_category[r.category] += r.amount
            bucket["expenses"] += r.amount

    categories = [
        {"name": k, "value": round(v, 2)}
        for k, v in sorted(by_category.items(), key=lambda x: x[1], reverse=True)
    ]
    monthly = [by_month[k] for k in sorted(by_month.keys())]

    return {
        "income": round(income, 2),
        "expenses": round(expenses, 2),
        "balance": round(balance, 2),
        "savings_rate": savings_rate,
        "categories": categories,
        "monthly": monthly,
    }
