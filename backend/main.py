from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
import uvicorn
import json
from datetime import datetime, timedelta
import jwt
import hashlib
import os

# Import custom modules
from matching import FairMatchingEngine
from spg_engine import SPGEngine
from blockchain import BlockchainManager

app = FastAPI(
    title="PMInternAI API",
    description="AI-powered internship platform with fairness-first matching",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")

# Initialize engines
matching_engine = FairMatchingEngine()
spg_engine = SPGEngine()
blockchain_manager = BlockchainManager()

# Pydantic models
class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: str

class UserProfile(BaseModel):
    personalInfo: Dict[str, Any]
    education: Dict[str, Any]
    skills: Dict[str, Any]
    experience: Dict[str, Any]
    preferences: Dict[str, Any]

class ChatMessage(BaseModel):
    message: str
    user_role: str
    context: Optional[List[Dict]] = []

class MatchQuery(BaseModel):
    user_role: str
    search: Optional[str] = ""
    location: Optional[str] = ""
    category: Optional[str] = ""
    sort_by: Optional[str] = "match_score"

# In-memory storage (replace with database in production)
users_db = {
    "demo@applicant.com": {
        "id": 1,
        "name": "Demo Applicant",
        "email": "demo@applicant.com",
        "password": "demo123",
        "role": "applicant",
        "profile": {}
    },
    "demo@company.com": {
        "id": 2,
        "name": "Demo Company",
        "email": "demo@company.com",
        "password": "demo123",
        "role": "company",
        "profile": {}
    },
    "demo@admin.com": {
        "id": 3,
        "name": "Admin User",
        "email": "demo@admin.com",
        "password": "demo123",
        "role": "admin",
        "profile": {}
    }
}

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password (simple hash for demo)"""
    return plain_password == hashed_password  # In production, use proper hashing

def create_access_token(data: dict) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=24)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm="HS256")

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current user from JWT token"""
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return users_db.get(email)
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Authentication endpoints
@app.post("/api/auth/login")
async def login(user_data: UserLogin):
    """User login endpoint"""
    user = users_db.get(user_data.email)
    
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if user["role"] != user_data.role:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid role for this user"
        )
    
    access_token = create_access_token(data={"sub": user["email"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }

# Profile endpoints
@app.get("/api/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get user profile"""
    return {"profile": current_user.get("profile", {})}

@app.post("/api/profile")
async def update_profile(profile_data: UserProfile, current_user: dict = Depends(get_current_user)):
    """Update user profile"""
    current_user["profile"] = profile_data.dict()
    return {"message": "Profile updated successfully"}

# Matching endpoints
@app.get("/api/matches")
async def get_matches(
    search: str = "",
    location: str = "",
    category: str = "",
    sort_by: str = "match_score",
    user_role: str = "applicant",
    current_user: dict = Depends(get_current_user)
):
    """Get AI-matched opportunities or candidates"""
    try:
        matches = await matching_engine.get_matches(
            user_id=current_user["id"],
            user_role=user_role,
            filters={
                "search": search,
                "location": location,
                "category": category
            },
            sort_by=sort_by
        )
        return {"matches": matches}
    except Exception as e:
        return {"matches": [], "error": str(e)}

@app.post("/api/admin/allocate")
async def admin_allocate(current_user: dict = Depends(get_current_user)):
    """Admin endpoint for allocation management"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        allocation_result = await matching_engine.admin_allocate()
        return allocation_result
    except Exception as e:
        return {"error": str(e)}

# Chat endpoints
@app.post("/api/chat")
async def chat_with_ai(chat_data: ChatMessage, current_user: dict = Depends(get_current_user)):
    """AI chatbot endpoint"""
    try:
        response = await get_ai_response(chat_data.message, chat_data.user_role, chat_data.context)
        return {"response": response}
    except Exception as e:
        return {"response": "I apologize, but I'm having trouble processing your request right now. Please try again later."}

async def get_ai_response(message: str, user_role: str, context: List[Dict]) -> str:
    """Generate AI response based on user role and message"""
    message_lower = message.lower()
    
    if user_role == "applicant":
        if "interview" in message_lower or "preparation" in message_lower:
            return "For interview preparation, I recommend: 1) Practice common technical questions 2) Use our Metaverse VR preparation module 3) Research the company thoroughly 4) Prepare examples of your projects 5) Practice behavioral questions using the STAR method."
        elif "resume" in message_lower or "cv" in message_lower:
            return "For an effective resume: 1) Keep it concise (1-2 pages) 2) Highlight relevant technical skills 3) Include quantifiable achievements 4) Tailor it to each application 5) Use our AI resume analysis tool for feedback."
        elif "skill" in message_lower or "learn" in message_lower:
            return "Based on current market trends, I recommend focusing on: 1) Programming languages (Python, JavaScript) 2) Cloud technologies (AWS, Azure) 3) Data analysis tools 4) Version control (Git) 5) Communication skills."
        else:
            return "I can help you with career guidance, interview preparation, resume building, skill development, and internship search strategies. What specific area would you like to explore?"
    
    elif user_role == "company":
        if "diversity" in message_lower or "equity" in message_lower:
            return "Our platform ensures 40%+ representation through: 1) Demographic boost algorithms 2) Bias auditing with AIF360 3) Equitable matching criteria 4) Regular diversity reporting. Your current equity score can be improved by adjusting selection criteria."
        elif "candidate" in message_lower or "evaluate" in message_lower:
            return "For effective candidate evaluation: 1) Use our SPG (Skills-Performance-Growth) scoring 2) Review AI-generated match scores 3) Consider cultural fit alongside technical skills 4) Use structured interviews 5) Leverage our bias-aware recommendations."
        else:
            return "I can assist with recruitment strategies, candidate evaluation, diversity metrics, bias mitigation, and hiring best practices. What would you like to know more about?"
    
    elif user_role == "admin":
        if "analytics" in message_lower or "metrics" in message_lower:
            return "Key platform metrics show: 1) 42.3% equity representation (exceeding 40% target) 2) 87% match accuracy 3) 15,420 active users 4) 234 live internships 5) 98.5% system uptime."
        elif "system" in message_lower or "performance" in message_lower:
            return "System performance is optimal: 1) Average response time: 1.2s 2) Platform health: 98.5% 3) Database performance: Excellent 4) API reliability: 99.9% 5) User satisfaction: High."
        else:
            return "I can provide insights on platform analytics, system performance, user management, bias auditing, and operational metrics. What specific information do you need?"
    
    return "Thank you for your question. I'm here to help with PMInternAI platform queries. Could you please provide more specific details about what you'd like to know?"

# SPG Engine endpoints
@app.get("/api/spg/data")
async def get_spg_data(current_user: dict = Depends(get_current_user)):
    """Get SPG (Skills-Performance-Growth) data"""
    try:
        spg_data = await spg_engine.get_user_spg(current_user["id"])
        return {"spg_data": spg_data}
    except Exception as e:
        return {"spg_data": {"skills": 75, "performance": 68, "growth": 82}}

@app.post("/api/spg/assessment")
async def spg_assessment(current_user: dict = Depends(get_current_user)):
    """Conduct SPG assessment"""
    try:
        assessment_result = await spg_engine.conduct_assessment(current_user["id"])
        return assessment_result
    except Exception as e:
        return {"error": str(e)}

# Admin endpoints
@app.get("/api/admin/stats")
async def get_admin_stats(current_user: dict = Depends(get_current_user)):
    """Get admin statistics"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return {
        "stats": {
            "totalUsers": 15420,
            "activeInternships": 234,
            "totalMatches": 8765,
            "biasScore": 42.3,
            "platformHealth": 98.5
        }
    }

@app.get("/api/admin/equity-data")
async def get_equity_data(current_user: dict = Depends(get_current_user)):
    """Get equity distribution data"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return {
        "equity_data": [
            {"name": "Rural", "value": 28, "color": "#3B82F6"},
            {"name": "SC", "value": 8, "color": "#10B981"},
            {"name": "ST", "value": 6, "color": "#F59E0B"},
            {"name": "OBC", "value": 12, "color": "#8B5CF6"},
            {"name": "Others", "value": 46, "color": "#6B7280"}
        ]
    }

@app.get("/api/admin/performance-data")
async def get_performance_data(current_user: dict = Depends(get_current_user)):
    """Get performance trends data"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    return {
        "performance_data": [
            {"month": "Jan", "matches": 1200, "bias_score": 38},
            {"month": "Feb", "matches": 1350, "bias_score": 40},
            {"month": "Mar", "matches": 1180, "bias_score": 39},
            {"month": "Apr", "matches": 1420, "bias_score": 42},
            {"month": "May", "matches": 1680, "bias_score": 43},
            {"month": "Jun", "matches": 1890, "bias_score": 42}
        ]
    }

# Notification endpoints
@app.get("/api/notifications/{role}")
async def get_notifications(role: str, current_user: dict = Depends(get_current_user)):
    """Get notifications for user role"""
    return {"notifications": []}

# Company endpoints
@app.get("/api/company/stats")
async def get_company_stats(current_user: dict = Depends(get_current_user)):
    """Get company statistics"""
    if current_user["role"] != "company":
        raise HTTPException(status_code=403, detail="Company access required")
    
    return {
        "stats": {
            "totalInternships": 5,
            "activeApplications": 32,
            "interviewsScheduled": 8,
            "equityScore": 78
        }
    }

# Health check
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)