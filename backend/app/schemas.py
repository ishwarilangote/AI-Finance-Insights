from pydantic import BaseModel, Field

class TransactionCreate(BaseModel):
    title: str = Field(..., min_length=1)
    category: str = Field(..., min_length=1)
    type: str = Field(..., pattern="^(income|expense)$")
    amount: float = Field(..., gt=0)
    date: str

class TransactionOut(TransactionCreate):
    id: int

    class Config:
        from_attributes = True
