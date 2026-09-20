from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.db.models import User, Project, Submission, Review, Issue
from app.schemas.review import DashboardStats
from app.core.dependencies import get_current_user
from app.routers.reviews import serialize_review

router = APIRouter()

@router.get("", response_model=DashboardStats)
def get_dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    reviews = db.query(Review).join(Submission).join(Project).filter(Project.owner_id == current_user.id).order_by(Review.created_at.desc()).all()
    
    if not reviews:
        return {
            "totalReviews": 0,
            "criticalIssues": 0,
            "highIssues": 0,
            "avgQualityScore": 100.0,
            "recentReviews": []
        }
        
    total_reviews = len(reviews)
    recent_reviews = [serialize_review(r) for r in reviews[:10]] # Limit to recent 10
    
    # Calculate stats across all reviews
    total_critical = 0
    total_high = 0
    total_score = 0.0
    valid_scores_count = 0
    
    for r in reviews:
        issues = r.issues
        total_critical += sum(1 for i in issues if i.severity == "critical")
        total_high += sum(1 for i in issues if i.severity == "high")
        
        if r.overall_score is not None:
            total_score += r.overall_score
            valid_scores_count += 1
            
    avg_score = 100.0
    if valid_scores_count > 0:
        avg_score = round(total_score / valid_scores_count, 1)
        
    return {
        "totalReviews": total_reviews,
        "criticalIssues": total_critical,
        "highIssues": total_high,
        "avgQualityScore": avg_score,
        "recentReviews": recent_reviews
    }
