from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

class ReviewIssueResponse(BaseModel):
    id: str
    title: str # Maps to issue_type
    severity: str # critical, high, medium, low, info
    category: str # Security, Bugs, Performance, Maintainability, Code Style
    description: str # Maps to message
    whyItMatters: Optional[str] = None # Maps to explanation
    suggestion: str # Maps to recommendation
    suggestedFixSnippet: Optional[str] = None
    file: Optional[str] = None
    line: Optional[int] = None

    class Config:
        from_attributes = True
        # For mapping from DB model to Pydantic if field names differ
        populate_by_name = True

class CategoryScores(BaseModel):
    security: float
    bugs: float
    performance: float
    maintainability: float
    codeStyle: float

class ReviewResponse(BaseModel):
    id: str
    filename: Optional[str] = None
    language: str
    code: str
    description: Optional[str] = None
    score: float
    categoryScores: CategoryScores
    status: str
    createdAt: str # Use string representation for ISO 8601
    totalIssues: int
    criticalIssues: int
    highIssues: int
    mediumIssues: int
    lowIssues: int
    infoIssues: int
    issues: List[ReviewIssueResponse]
    summary: Optional[str] = None

    class Config:
        from_attributes = True

class SubmissionPayload(BaseModel):
    filename: Optional[str] = "source_code.py"
    language: str
    code: str
    description: Optional[str] = None
    projectId: Optional[str] = None

class DashboardStats(BaseModel):
    totalReviews: int
    criticalIssues: int
    highIssues: int
    avgQualityScore: float
    recentReviews: List[ReviewResponse]
