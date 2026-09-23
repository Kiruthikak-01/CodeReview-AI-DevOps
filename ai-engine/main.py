from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import services.static_analysis as static_analysis
import services.ai_reviewer as ai_reviewer

app = FastAPI(title="CodeReview AI - AI Review Engine")

class CodeSubmission(BaseModel):
    source_code: str
    language: str
    submission_id: str

class Issue(BaseModel):
    file: Optional[str] = None
    line: Optional[int] = None
    rule: Optional[str] = None
    severity: str
    message: str
    explanation: Optional[str] = None
    impact: Optional[str] = None
    remediation: Optional[str] = None
    corrected_snippet: Optional[str] = None

class ReviewResult(BaseModel):
    submission_id: str
    quality_score: int
    issues: List[Issue]
    summary: str

@app.post("/analyze", response_model=ReviewResult)
async def analyze_code(submission: CodeSubmission):
    try:
        # Step 11: Receive source code and language information from backend
        # Step 12 & 13: Run static analysis and collect findings
        static_findings = static_analysis.run_analysis(submission.source_code, submission.language)
        
        # Step 14, 15 & 16: AI Review layer
        ai_review_results = ai_reviewer.review_code(submission.source_code, submission.language, static_findings)
        
        # Format the final result
        issues = ai_review_results.get("issues", [])
        formatted_issues = []
        for issue in issues:
            formatted_issues.append(Issue(**issue))
            
        result = ReviewResult(
            submission_id=submission.submission_id,
            quality_score=ai_review_results.get("quality_score", 100),
            issues=formatted_issues,
            summary=ai_review_results.get("summary", "Analysis complete.")
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "healthy"}
