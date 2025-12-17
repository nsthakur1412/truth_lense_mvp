import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from backend.models import AnalysisRequest, AnalysisResponse
from backend.pipeline import ClaimAnalysisPipeline

load_dotenv()

app = FastAPI(title="Claim Analysis Platform API")

# Allow CORS for frontend and extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For MVP, allow all. In production, restrict this.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pipeline = ClaimAnalysisPipeline()

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_claim(request: AnalysisRequest):
    try:
        if not request.input_text:
            raise HTTPException(status_code=400, detail="Input text cannot be empty")
            
        response = await pipeline.run(request)
        return response
    except Exception as e:
        # In a real app, log the full error
        print(f"Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "ok"}
