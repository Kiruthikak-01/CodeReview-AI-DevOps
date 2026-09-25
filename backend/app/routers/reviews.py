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
    
    # Create review shell
    db_review = Review(
        submission_id=db_submission.id,
        status="analyzing"
    )
    db.add(db_review)
    db.flush()

    # Execute real multi-stage Static Analysis + Security Assessment + AI Review
    from app.services.analyzer import analyze_source_code
    from datetime import datetime, timezone

    analysis = analyze_source_code(payload.code, payload.language, payload.filename)

    db_review.overall_score = analysis["overall_score"]
    db_review.security_score = analysis["category_scores"]["security"]
    db_review.bugs_score = analysis["category_scores"]["bugs"]
    db_review.performance_score = analysis["category_scores"]["performance"]
    db_review.maintainability_score = analysis["category_scores"]["maintainability"]
    db_review.code_style_score = analysis["category_scores"]["codeStyle"]
    db_review.summary = analysis["summary"]
    db_review.status = "completed"
    db_review.completed_at = datetime.now(timezone.utc)

    created_issues = []
    for f in analysis["findings"]:
        db_issue = Issue(
            review_id=db_review.id,
            issue_type=f["title"],
            severity=f["severity"],
            category=f["category"],
            file=f.get("file", payload.filename),
            line=f.get("line"),
            message=f["description"],
            explanation=f.get("explanation"),
            recommendation=f["recommendation"],
            suggested_fix_snippet=f.get("suggested_fix_snippet")
        )
        db.add(db_issue)
        created_issues.append(db_issue)

    db.commit()
    db.refresh(db_review)
    db.refresh(db_submission)

    return serialize_review(db_review, created_issues)

@router.get("", response_model=List[ReviewResponse])
def list_reviews(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Get all reviews belonging to user's projects
    # Join Project -> Submission -> Review
    reviews = db.query(Review).join(Submission).join(Project).filter(Project.owner_id == current_user.id).all()
    return [serialize_review(r) for r in reviews]

@router.get("/compare/{review_a_id}/{review_b_id}")
def compare_reviews(review_a_id: str, review_b_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Compare two reviews to assess security/quality delta and resolved vs new findings."""
    rev_a = db.query(Review).join(Submission).join(Project).filter(Review.id == review_a_id, Project.owner_id == current_user.id).first()
    rev_b = db.query(Review).join(Submission).join(Project).filter(Review.id == review_b_id, Project.owner_id == current_user.id).first()
    if not rev_a or not rev_b:
        raise HTTPException(status_code=404, detail="One or both reviews not found for comparison")

    ser_a = serialize_review(rev_a)
    ser_b = serialize_review(rev_b)

    score_delta = round((rev_b.overall_score or 0) - (rev_a.overall_score or 0), 1)
    security_delta = round((rev_b.security_score or 0) - (rev_a.security_score or 0), 1)

    titles_a = {i.title for i in ser_a["issues"]}
    titles_b = {i.title for i in ser_b["issues"]}

    resolved = [i for i in ser_a["issues"] if i.title not in titles_b]
    new_found = [i for i in ser_b["issues"] if i.title not in titles_a]

    return {
        "reviewA": ser_a,
        "reviewB": ser_b,
        "scoreDelta": score_delta,
        "securityDelta": security_delta,
        "resolvedIssues": resolved,
        "newIssues": new_found,
        "verdict": "IMPROVED" if score_delta > 0 else "REGRESSED" if score_delta < 0 else "UNCHANGED"
    }

@router.get("/{review_id}", response_model=ReviewResponse)
def get_review(review_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    review = db.query(Review).join(Submission).join(Project).filter(
        Review.id == review_id,
        Project.owner_id == current_user.id
    ).first()
    
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
        
    return serialize_review(review)
