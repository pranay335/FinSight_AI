from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_macro_service
from app.schemas.macro import MacroIndicatorResponse
from app.services.macro_service import MacroService

router = APIRouter(prefix="/macro", tags=["macro"])


@router.get("/indicators", response_model=MacroIndicatorResponse)
def get_macro_indicators(
    country: str = Query(default="IN", min_length=2, max_length=3),
    macro_service: MacroService = Depends(get_macro_service),
) -> MacroIndicatorResponse:
    indicators = macro_service.get_macro_indicators(country=country)
    return MacroIndicatorResponse(country=country.upper(), indicators=indicators)
