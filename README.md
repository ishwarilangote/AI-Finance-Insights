# AI Finance Insights

Full-stack AI-powered expense tracker built with a React (Vite + Tailwind CSS + Recharts) frontend and a FastAPI (SQLAlchemy + SQLite) backend, including monthly expense forecasting (`scikit-learn`) and spending insights (Gemini).

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Recharts, Lucide Icons
- **Backend:** FastAPI, SQLAlchemy, SQLite, `scikit-learn`, `google-genai`

## Project Structure
- `backend/` — FastAPI app, SQLite database (`expenses.db`), routers (`transactions`, `analytics`, `forecast`, `insights`)
- `frontend/` — Vite + React dashboard UI

## Run Locally

### Backend (port 8000)
```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
