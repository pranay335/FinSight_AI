from fastapi import APIRouter, Depends

from app.core.dependencies import get_regulatory_service
from app.schemas.regulatory import RBIIngestRequest, RBIIngestResponse
from app.services.regulatory_service import RegulatoryService

router = APIRouter(prefix="/regulatory", tags=["regulatory"])


@router.post("/rbi/ingest-csv", response_model=RBIIngestResponse)
def ingest_rbi_csv(
    payload: RBIIngestRequest,
    regulatory_service: RegulatoryService = Depends(get_regulatory_service),
) -> RBIIngestResponse:
    row_count, columns, preview = regulatory_service.ingest_rbi_csv(
        csv_url=str(payload.csv_url),
        max_rows=payload.max_rows,
    )
    return RBIIngestResponse(
        source="rbi-dbie",
        rows_loaded=row_count,
        columns=columns,
        preview=preview,
    )
