from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import User, Project, Submission, Review, Issue
from app.schemas.review import SubmissionPayload, ReviewResponse, CategoryScores, ReviewIssueResponse
from app.core.dependencies import get_current_user
import uuid

router = APIRouter()

def serialize_review(review: Review, issues: List[Issue] = None) -> dict:
    if issues is None:
        issues = review.issues
        
    category_scores = CategoryScores(
        security=review.security_score or 100.0,
        bugs=review.bugs_score or 100.0,
        performance=review.performance_score or 100.0,
        maintainability=review.maintainability_score or 100.0,
        codeStyle=review.code_style_score or 100.0
    )
    
    issue_list = []
    for issue in issues:
        issue_list.append(ReviewIssueResponse(
            id=issue.id,
            title=issue.issue_type,
            severity=issue.severity,
            category=issue.category,
            description=issue.message,
            whyItMatters=issue.explanation,
            suggestion=issue.recommendation,
            suggestedFixSnippet=issue.suggested_fix_snippet,
            file=issue.file,
            line=issue.line
        ))
        
    return {
        "id": review.id,
        "filename": review.submission.filename if review.submission else "unknown",
        "language": review.submission.language if review.submission else "unknown",
        "code": review.submission.source_code if review.submission else "",
        "description": review.summary or "Pending AI Analysis",
        "score": review.overall_score or 100.0,
        "categoryScores": category_scores,
        "status": review.status,
        "createdAt": review.created_at.isoformat() + "Z",
        "totalIssues": len(issue_list),
        "criticalIssues": sum(1 for i in issue_list if i.severity == "critical"),
        "highIssues": sum(1 for i in issue_list if i.severity == "high"),
        "mediumIssues": sum(1 for i in issue_list if i.severity == "medium"),
        "lowIssues": sum(1 for i in issue_list if i.severity == "low"),
        "infoIssues": sum(1 for i in issue_list if i.severity == "info"),
        "issues": issue_list,
        "summary": review.summary
    }

@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(payload: SubmissionPayload, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify project
    if not payload.projectId:
        project = db.query(Project).filter(Project.owner_id == current_user.id).first()
        if not project:
            # Auto-create a default project instead of failing
            project = Project(name="Default Workspace", description="Auto-generated workspace", owner_id=current_user.id)
            db.add(project)
            db.commit()
            db.refresh(project)
    else:
        project = db.query(Project).filter(Project.id == payload.projectId, Project.owner_id == current_user.id).first()
        if not project:
            raise HTTPException(status_code=403, detail="Not authorized to submit to this project")

    # Create submission
    db_submission = Submission(
        project_id=project.id,
        filename=payload.filename,
        source_code=payload.code,
        language=payload.language,
        description=payload.description
    )
    db.add(db_submission)
    db.flush() # Get submission ID without commiting
    
    # Create review shell (PENDING)
    db_review = Review(
        submission_id=db_submission.id,
        status="pending"
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    db.refresh(db_submission)
    
    # Return mapped dict which Pydantic converts to ReviewResponse
    return serialize_review(db_review, [])

@router.get("", response_model=List[ReviewResponse])
def list_reviews(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Get all reviews belonging to user's projects
    # Join Project -> Submission -> Review
    reviews = db.query(Review).join(Submission).join(Project).filter(Project.owner_id == current_user.id).all()
    return [serialize_review(r) for r in reviews]

@router.get("/{review_id}", response_model=ReviewResponse)
def get_review(review_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    review = db.query(Review).join(Submission).join(Project).filter(
        Review.id == review_id,
        Project.owner_id == current_user.id
    ).first()
    
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
        
    return serialize_review(review)
