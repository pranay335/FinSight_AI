from fastapi import APIRouter, HTTPException
from ...models.db_models import Portfolio
from typing import List

router = APIRouter()

@router.get("/", response_model=List[Portfolio])
async def get_portfolios():
    return await Portfolio.find_all().to_list()

@router.get("/{role}", response_model=Portfolio)
async def get_portfolio_by_role(role: str):
    p = await Portfolio.find_one(Portfolio.owner_role == role)
    if not p:
        raise HTTPException(status_code=404, detail="Portfolio not found for this role")
    return p
