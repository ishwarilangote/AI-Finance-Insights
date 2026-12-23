from collections import defaultdict
import os
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from google import genai
from sqlalchemy.orm import Session
from .. import models
from ..database import get_db

load_dotenv()

router = APIRouter(prefix="/api/insights", tags=["insights"])


@router.post("/summary")
def generate_insights(db: Session = Depends(get_db)):
    rows = db.query(models.Transaction).all()
    if not rows:
        return {
            "source": "empty",
            "insights": "Add a few income and expense transactions first to generate AI insights.",
        }

    income = sum(r.amount for r in rows if r.type == "income")
    expenses = sum(r.amount for r in rows if r.type == "expense")
    by_category = defaultdict(float)
    for r in rows:
        if r.type == "expense":
            by_category[r.category] += r.amount

    top_categories = sorted(by_category.items(), key=lambda x: x[1], reverse=True)[:5]
    top_text = ", ".join(f"{cat}: ${amt:.2f}" for cat, amt in top_categories) or "none"

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        savings = income - expenses
        return {
            "source": "rule_based_fallback",
            "insights": (
                f"Income is ${income:.2f} and expenses are ${expenses:.2f} "
                f"(net ${savings:.2f}). Top expense categories: {top_text}. "
                "Set GEMINI_API_KEY in backend/.env for live Gemini coaching."
            ),
        }

    prompt = (
        "You are a concise personal finance coach. Analyze this user's ledger and return "
        "3 short bullet points: (1) spending highlights, (2) one concrete savings tip, "
        "(3) one potential anomaly or watch-out.\n"
        f"Total income: ${income:.2f}\n"
        f"Total expenses: ${expenses:.2f}\n"
        f"Top expense categories: {top_text}\n"
        f"Transaction count: {len(rows)}"
    )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )
        return {
            "source": "gemini",
            "insights": response.text or "No insights returned.",
        }
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {exc}") from exc
