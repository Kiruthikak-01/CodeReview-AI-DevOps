import sys
import os

try:
    from app.core.config import settings
    from app.db.database import SessionLocal, engine
    from app.db import models
    from app.schemas.auth import RegisterCredentials
    from app.routers import auth, projects, reviews
    from app.schemas.review import SubmissionPayload
    
    print("Imports successful!")
    
    # 1. Test database creation
    models.Base.metadata.drop_all(bind=engine)
    models.Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")
    
    db = SessionLocal()
    
    # 2. Test Registration (which triggers hashing)
    print("Testing Registration...")
    user_cred = RegisterCredentials(email="test@user.com", name="Test User", password="password123")
    auth_resp = auth.register(user_in=user_cred, db=db)
    user = auth_resp["user"]
    print(f"Registered User ID: {user.id}")
    
    # 3. Test Project Creation
    print("Testing Project Creation...")
    from app.schemas.project import ProjectCreate
    proj_in = ProjectCreate(name="My NextJS App", description="Test project")
    proj = projects.create_project(project_in=proj_in, db=db, current_user=user)
    print(f"Created Project ID: {proj.id}")
    
    # 4. Test Code Review Submission
    print("Testing Code Submission...")
    sub_in = SubmissionPayload(
        projectId=proj.id,
        filename="app.js",
        language="JavaScript",
        code="console.log('test');"
    )
    rev = reviews.create_review(payload=sub_in, db=db, current_user=user)
    print(f"Created Review ID: {rev['id']} with status '{rev['status']}'")
    
    # 5. Fetch Dashboard
    from app.routers.dashboard import get_dashboard
    dash = get_dashboard(db=db, current_user=user)
    print(f"Dashboard Stats: {dash['totalReviews']} total reviews, avg score: {dash['avgQualityScore']}")
    
    print("ALL TESTS PASSED WITH ZERO ERRORS!")
    
except Exception as e:
    print(f"ERROR OCCURRED: {str(e)}")
    import traceback
    traceback.print_exc()
