import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Integer, ForeignKey, DateTime, Float, Enum as SQLAlchemyEnum
from sqlalchemy.orm import relationship
from app.db.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True, default=generate_uuid)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="Developer")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    projects = relationship("Project", back_populates="owner", cascade="all, delete-orphan")

class Project(Base):
    __tablename__ = "projects"

    id = Column(String, primary_key=True, index=True, default=generate_uuid)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    owner_id = Column(String, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    owner = relationship("User", back_populates="projects")
    submissions = relationship("Submission", back_populates="project", cascade="all, delete-orphan")

class Submission(Base):
    __tablename__ = "submissions"

    id = Column(String, primary_key=True, index=True, default=generate_uuid)
    project_id = Column(String, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String, nullable=True) # Used by frontend
    source_code = Column(Text, nullable=False)
    description = Column(String, nullable=True)
    language = Column(String, nullable=False)
    version = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="submissions")
    review = relationship("Review", back_populates="submission", uselist=False, cascade="all, delete-orphan")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(String, primary_key=True, index=True, default=generate_uuid)
    submission_id = Column(String, ForeignKey("submissions.id", ondelete="CASCADE"), nullable=False, unique=True)
    status = Column(String, default="pending") # pending, analyzing, completed, failed
    summary = Column(Text, nullable=True)
    
    overall_score = Column(Float, nullable=True)
    security_score = Column(Float, nullable=True)
    bugs_score = Column(Float, nullable=True)
    performance_score = Column(Float, nullable=True)
    maintainability_score = Column(Float, nullable=True)
    code_style_score = Column(Float, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    submission = relationship("Submission", back_populates="review")
    issues = relationship("Issue", back_populates="review", cascade="all, delete-orphan")

class Issue(Base):
    __tablename__ = "issues"

    id = Column(String, primary_key=True, index=True, default=generate_uuid)
    review_id = Column(String, ForeignKey("reviews.id", ondelete="CASCADE"), nullable=False)
    
    issue_type = Column(String, nullable=False) # Frontend: title
    severity = Column(String, nullable=False) # critical, high, medium, low, info
    category = Column(String, nullable=False) # Security, Bugs, Performance, Maintainability, Code Style
    
    file = Column(String, nullable=True)
    line = Column(Integer, nullable=True)
    
    message = Column(Text, nullable=False) # Frontend: description
    explanation = Column(Text, nullable=True) # Frontend: whyItMatters
    recommendation = Column(Text, nullable=False) # Frontend: suggestion
    suggested_fix_snippet = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    review = relationship("Review", back_populates="issues")
