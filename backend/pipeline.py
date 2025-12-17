import os
import json
from typing import Optional
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from backend.models import AnalysisRequest, AnalysisResponse, Evidence
from backend.utils import get_youtube_video_id, fetch_youtube_transcript, fetch_web_content, search_google

class ClaimAnalysisPipeline:
    def __init__(self):
        # Support for LM Studio / Local LLMs
        # Set OPENAI_API_BASE=http://localhost:1234/v1 in .env
        self.llm = ChatOpenAI(
            model=os.getenv("LLM_MODEL", "gpt-4o-mini"), 
            temperature=0,
            base_url=os.getenv("OPENAI_API_BASE"), # Defaults to OpenAI if None
            api_key=os.getenv("OPENAI_API_KEY", "dummy") # Local LLMs often need a non-empty string
        )
        
    async def run(self, request: AnalysisRequest) -> AnalysisResponse:
        # Step 1: Input Normalization
        text_content = self._normalize_input(request)
        
        # Step 2: Claim Extraction
        claim_data = await self._extract_claim(text_content)
        
        # Step 3: Verifiability Check
        is_verifiable = await self._check_verifiability(claim_data['claim_text'])
        
        if not is_verifiable:
            return self._create_unverifiable_response(request, claim_data)

        # Step 4: Evidence Retrieval
        search_results = search_google(claim_data['claim_text'])
        
        # Step 5 & 6: Evaluation & Verdict
        verdict_data = await self._evaluate_and_verdict(claim_data['claim_text'], search_results)
        
        # Step 7: Explanation
        explanation_data = await self._generate_explanation(claim_data['claim_text'], verdict_data, search_results)
        
        return AnalysisResponse(
            input_type=request.input_type,
            extracted_claim=claim_data['claim_text'],
            claim_type=claim_data['claim_type'],
            verdict=verdict_data['verdict'],
            confidence_score=verdict_data['confidence_score'],
            short_explanation=explanation_data['short'],
            long_explanation=explanation_data['long'],
            evidence=verdict_data['evidence'],
            limitations="Automated analysis may be incomplete. Always verify with primary sources."
        )

    def _normalize_input(self, request: AnalysisRequest) -> str:
        if request.input_type == "text":
            return request.input_text
        
        url = request.input_text
        video_id = get_youtube_video_id(url)
        if video_id:
            return fetch_youtube_transcript(video_id)
        
        return fetch_web_content(url)

    async def _extract_claim(self, text: str) -> dict:
        prompt = ChatPromptTemplate.from_template(
            """Extract one primary factual claim from the following text. 
            Ignore opinions, emotions, and predictions.
            Output JSON with keys: 'claim_text' and 'claim_type' (statistical | historical | causal | policy | scientific).
            
            Text: {text}
            """
        )
        chain = prompt | self.llm
        response = await chain.ainvoke({"text": text[:2000]}) # Limit context
        try:
            # simple parsing, ideally use PydanticOutputParser
            content = response.content.strip()
            if content.startswith("```json"):
                content = content[7:-3]
            return json.loads(content)
        except:
            return {"claim_text": "Could not extract claim", "claim_type": "Unknown"}

    async def _check_verifiability(self, claim_text: str) -> bool:
        prompt = ChatPromptTemplate.from_template(
            """Is the following claim verifiable using objective evidence? 
            Reply with ONLY 'YES' or 'NO'.
            
            Claim: {claim}
            """
        )
        chain = prompt | self.llm
        response = await chain.ainvoke({"claim": claim_text})
        return "YES" in response.content.upper()

    def _create_unverifiable_response(self, request, claim_data):
        return AnalysisResponse(
            input_type=request.input_type,
            extracted_claim=claim_data['claim_text'],
            claim_type=claim_data['claim_type'],
            verdict="Unsupported",
            confidence_score=0,
            short_explanation="Claim is not verifiable.",
            long_explanation="The extracted claim appears to be subjective, predictive, or otherwise not verifiable with objective evidence.",
            evidence=[]
        )

    async def _evaluate_and_verdict(self, claim: str, search_results: list) -> dict:
        evidence_text = "\n".join([f"- {r['title']}: {r['snippet']}" for r in search_results])
        
        prompt = ChatPromptTemplate.from_template(
            """Evaluate the claim based on the evidence.
            Claim: {claim}
            Evidence:
            {evidence}
            
            Return JSON with:
            - verdict (True | Partially True | Misleading | Unsupported | Context Missing)
            - confidence_score (0-100)
            - evidence_analysis (list of dicts with source, type, relevance_score)
            """
        )
        chain = prompt | self.llm
        response = await chain.ainvoke({"claim": claim, "evidence": evidence_text})
        try:
            content = response.content.strip()
            if content.startswith("```json"):
                content = content[7:-3]
            data = json.loads(content)
            
            # Map back to Evidence model
            evidence_list = []
            for i, item in enumerate(data.get('evidence_analysis', [])):
                if i < len(search_results):
                     evidence_list.append(Evidence(
                        source=search_results[i]['title'],
                        type="news", # simplified
                        relevance_score=item.get('relevance_score', 0.5),
                        url=search_results[i]['link']
                    ))
            
            return {
                "verdict": data.get('verdict', "Unsupported"),
                "confidence_score": data.get('confidence_score', 0),
                "evidence": evidence_list
            }
        except:
             return {"verdict": "Unsupported", "confidence_score": 0, "evidence": []}

    async def _generate_explanation(self, claim: str, verdict_data: dict, search_results: list) -> dict:
        prompt = ChatPromptTemplate.from_template(
            """Generate a short (max 3 lines) and long explanation for the verdict.
            Claim: {claim}
            Verdict: {verdict}
            
            Return JSON with 'short' and 'long' keys.
            """
        )
        chain = prompt | self.llm
        response = await chain.ainvoke({"claim": claim, "verdict": verdict_data['verdict']})
        try:
            content = response.content.strip()
            if content.startswith("```json"):
                content = content[7:-3]
            return json.loads(content)
        except:
            return {"short": "Analysis failed.", "long": "Could not generate explanation."}
