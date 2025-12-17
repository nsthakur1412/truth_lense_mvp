from pydantic import BaseModel, Field
from typing import List, Optional, Literal

class Evidence(BaseModel):
    source: str
    type: Literal["dataset", "report", "study", "news", "other"]
    date: Optional[str] = None
    relevance_score: float
    url: Optional[str] = None

class AnalysisRequest(BaseModel):
    input_text: str
    input_type: Literal["text", "url"]

class AnalysisResponse(BaseModel):
    input_type: Literal["text", "url"]
    extracted_claim: str
    claim_type: Optional[str] = None
    verdict: Literal["True", "Partially True", "Misleading", "Unsupported", "Context Missing"]
    confidence_score: int = Field(..., ge=0, le=100)
    short_explanation: str
    long_explanation: str
    evidence: List[Evidence] = []
    limitations: Optional[str] = None
