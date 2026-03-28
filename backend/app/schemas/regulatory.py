from pydantic import BaseModel, Field, HttpUrl


class RBIIngestRequest(BaseModel):
    csv_url: HttpUrl
    max_rows: int = Field(default=100, ge=1, le=5000)


class RBIIngestResponse(BaseModel):
    source: str
    rows_loaded: int
    columns: list[str] = Field(default_factory=list)
    preview: list[dict[str, str]] = Field(default_factory=list)
