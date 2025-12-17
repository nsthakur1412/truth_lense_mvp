# Truth Lense: Claim Analysis Platform

Truth Lense is an MVP system designed to extract, analyze, and verify factual claims from text, web articles, and YouTube videos.

## Features
- **Multi-Input**: Accepts raw text, Web URLs, and YouTube video links.
- **Claim Extraction**: Uses LLMs to identify the primary factual claim.
- **Evidence Retrieval**: Cross-references claims with Google Search results.
- **Verdict Generation**: Provides a "True/False/Misleading" verdict with confidence scores.
- **Platform Agnostic**: Available as a Web App and Chrome Extension.
- **Local LLM Support**: Compatible with LM Studio.

## Setup

### Backend
1. Navigate to `backend/`.
2. Install dependencies: `pip install -r requirements.txt`.
3. Configure `.env` with API keys (OpenAI/LM Studio, Google Search).
4. Run server: `python -m uvicorn backend.main:app --port 8000`.

### Frontend
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`.
3. Run dev server: `npm run dev`.

### Browser Extension
1. Open Chrome and go to `chrome://extensions`.
2. Enable "Developer mode".
3. Click "Load unpacked" and select the `extension/` folder.

## Usage
- **Web**: Open localhost:5173, paste a URL or text, and click "Verify".
- **Extension**: Visit any page, click the extension icon, and hit "Verify Page".

## Ethical Positioning & Limitations
- **Map, Not Authority**: This system maps evidence to claims. It does not determine absolute truth but rather consensus based on retrieved evidence.
- **Hallucination Risk**: LLMs may hallucinate. All verdicts include a "Limitations" warning.
- **Source Bias**: Reliance on Google Search may bias results towards indexed, mainstream sources.
- **Context Missing**: Short snippets may lack necessary nuance.

## Mobile Share Workflow (Concept)
The system is designed to accept URLs via URL parameters (e.g., `app.url/analyze?link=...`). A mobile "Share" intent can trigger this link to open the web app directly.
