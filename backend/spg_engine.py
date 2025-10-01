import random
import numpy as np
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import json

class SPGEngine:
    """
    Skills-Performance-Growth (SPG) tracking and assessment engine with anti-cheat mechanisms.
    Includes 25% performance cap and two-question verification system.
    """
    
    def __init__(self):
        self.PERFORMANCE_CAP = 25  # 25% cap on performance weightage
        self.SKILLS_WEIGHT = 0.45   # 45%
        self.PERFORMANCE_WEIGHT = 0.25  # 25% (capped)
        self.GROWTH_WEIGHT = 0.30   # 30%
        
        # Anti-cheat question pools
        self.verification_questions = {
            "technical": [
                {
                    "question": "What does 'this' keyword refer to in JavaScript?",
                    "options": ["Current object", "Global object", "Function", "Variable"],
                    "correct": 0,
                    "explanation": "'this' refers to the current object context"
                },
                {
                    "question": "Which sorting algorithm has O(n log n) average time complexity?",
                    "options": ["Bubble Sort", "Quick Sort", "Selection Sort", "Insertion Sort"],
                    "correct": 1,
                    "explanation": "Quick Sort has O(n log n) average case complexity"
                },
                {
                    "question": "What is the purpose of a constructor in OOP?",
                    "options": ["Delete objects", "Initialize objects", "Copy objects", "Compare objects"],
                    "correct": 1,
                    "explanation": "Constructors initialize object state when created"
                }
            ],
            "analytical": [
                {
                    "question": "If a team of 5 developers completes a project in 10 days, how long would 8 developers take?",
                    "options": ["6.25 days", "8 days", "12.5 days", "16 days"],
                    "correct": 0,
                    "explanation": "Using inverse proportion: (5 × 10) ÷ 8 = 6.25 days"
                },
                {
                    "question": "What is the next number in the sequence: 2, 6, 12, 20, ?",
                    "options": ["28", "30", "32", "36"],
                    "correct": 1,
                    "explanation": "Pattern: n(n+1) where n increases by 1 each time. Next is 5(6) = 30"
                }
            ]
        }
        
        # Mock user SPG data
        self.user_spg_data = {}
    
    async def get_user_spg(self, user_id: int) -> Dict[str, Any]:
        """Get comprehensive SPG data for a user"""
        
        if user_id not in self.user_spg_data:
            # Generate initial SPG data
            self.user_spg_data[user_id] = self._generate_initial_spg(user_id)
        
        user_data = self.user_spg_data[user_id]
        
        # Calculate weighted overall score with performance cap
        overall_score = (
            user_data['skills'] * self.SKILLS_WEIGHT +
            min(user_data['performance'], 75) * self.PERFORMANCE_WEIGHT +  # Performance capped
            user_data['growth'] * self.GROWTH_WEIGHT
        )
        
        return {
            "skills": user_data['skills'],
            "performance": user_data['performance'],
            "growth": user_data['growth'],
            "overall_score": round(overall_score, 1),
            "weightage": {
                "skills": f"{self.SKILLS_WEIGHT * 100}%",
                "performance": f"{self.PERFORMANCE_WEIGHT * 100}% (capped)",
                "growth": f"{self.GROWTH_WEIGHT * 100}%"
            },
            "last_assessment": user_data.get('last_assessment', datetime.utcnow().isoformat()),
            "assessments_taken": user_data.get('assessments_taken', 0),
            "anti_cheat_score": user_data.get('anti_cheat_score', 100)
        }
    
    def _generate_initial_spg(self, user_id: int) -> Dict[str, Any]:
        """Generate initial SPG scores for new user"""
        
        # Generate realistic scores with some randomness
        base_skills = random.randint(65, 85)
        base_performance = random.randint(60, 80)
        base_growth = random.randint(70, 90)
        
        return {
            "skills": base_skills,
            "performance": base_performance,
            "growth": base_growth,
            "skill_breakdown": {
                "technical_skills": random.randint(70, 90),
                "problem_solving": random.randint(65, 85),
                "communication": random.randint(60, 85),
                "teamwork": random.randint(70, 90),
                "adaptability": random.randint(65, 80)
            },
            "performance_metrics": {
                "task_completion": random.randint(75, 95),
                "quality_score": random.randint(70, 90),
                "timeliness": random.randint(80, 95),
                "initiative": random.randint(60, 85)
            },
            "growth_indicators": {
                "learning_speed": random.randint(75, 95),
                "feedback_incorporation": random.randint(70, 90),
                "skill_improvement": random.randint(65, 85),
                "goal_achievement": random.randint(75, 90)
            },
            "assessments_taken": 0,
            "last_assessment": None,
            "anti_cheat_score": 100
        }
    
    async def conduct_assessment(self, user_id: int) -> Dict[str, Any]:
        """Conduct SPG assessment with anti-cheat verification"""
        
        if user_id not in self.user_spg_data:
            self.user_spg_data[user_id] = self._generate_initial_spg(user_id)
        
        # Generate two random verification questions
        verification_questions = self._get_verification_questions()
        
        return {
            "assessment_id": f"SPG_{user_id}_{datetime.utcnow().timestamp()}",
            "verification_questions": verification_questions,
            "instructions": {
                "overview": "Complete this SPG assessment to update your profile",
                "anti_cheat_notice": "This assessment includes verification questions to ensure authenticity",
                "time_limit": "30 minutes",
                "questions_count": len(verification_questions) + 15  # 2 verification + 15 assessment
            },
            "weightage_info": {
                "skills": f"{self.SKILLS_WEIGHT * 100}%",
                "performance": f"{self.PERFORMANCE_WEIGHT * 100}% (max 25% impact)",
                "growth": f"{self.GROWTH_WEIGHT * 100}%"
            }
        }
    
    def _get_verification_questions(self) -> List[Dict[str, Any]]:
        """Get two random verification questions for anti-cheat"""
        
        technical_questions = random.sample(self.verification_questions["technical"], 1)
        analytical_questions = random.sample(self.verification_questions["analytical"], 1)
        
        questions = technical_questions + analytical_questions
        random.shuffle(questions)
        
        # Remove correct answers from the response (keep for verification)
        safe_questions = []
        for q in questions:
            safe_q = {
                "id": hash(q["question"]) % 10000,
                "question": q["question"],
                "options": q["options"],
                "type": "verification"
            }
            safe_questions.append(safe_q)
        
        return safe_questions
    
    async def submit_assessment(self, user_id: int, responses: Dict[str, Any]) -> Dict[str, Any]:
        """Submit assessment responses and calculate new SPG scores"""
        
        if user_id not in self.user_spg_data:
            return {"error": "User not found"}
        
        # Verify anti-cheat questions
        anti_cheat_passed = self._verify_anti_cheat_responses(responses.get('verification_responses', {}))
        
        if not anti_cheat_passed:
            # Reduce anti-cheat score
            self.user_spg_data[user_id]['anti_cheat_score'] = max(
                self.user_spg_data[user_id].get('anti_cheat_score', 100) - 20, 0
            )
            
            return {
                "success": False,
                "error": "Assessment flagged for potential irregularities",
                "anti_cheat_score": self.user_spg_data[user_id]['anti_cheat_score'],
                "recommendation": "Please retake the assessment"
            }
        
        # Calculate new SPG scores based on responses
        new_scores = self._calculate_spg_scores(responses.get('assessment_responses', {}))
        
        # Update user data with performance cap enforcement
        old_data = self.user_spg_data[user_id].copy()
        
        # Apply 25% performance cap - performance improvements are limited
        performance_improvement = max(0, new_scores['performance'] - old_data['performance'])
        capped_performance_improvement = min(performance_improvement, 10)  # Max 10 point improvement
        
        self.user_spg_data[user_id].update({
            'skills': new_scores['skills'],
            'performance': old_data['performance'] + capped_performance_improvement,
            'growth': new_scores['growth'],
            'last_assessment': datetime.utcnow().isoformat(),
            'assessments_taken': old_data.get('assessments_taken', 0) + 1,
            'anti_cheat_score': min(old_data.get('anti_cheat_score', 100) + 5, 100)  # Reward honest completion
        })
        
        # Calculate improvement metrics
        improvements = {
            'skills': new_scores['skills'] - old_data['skills'],
            'performance': (old_data['performance'] + capped_performance_improvement) - old_data['performance'],
            'growth': new_scores['growth'] - old_data['growth']
        }
        
        return {
            "success": True,
            "new_scores": await self.get_user_spg(user_id),
            "improvements": improvements,
            "performance_cap_notice": "Performance improvements are capped at 25% weightage to ensure fair evaluation",
            "anti_cheat_passed": True,
            "recommendations": self._generate_recommendations(self.user_spg_data[user_id])
        }
    
    def _verify_anti_cheat_responses(self, responses: Dict[str, int]) -> bool:
        """Verify anti-cheat questions - must get at least 1 out of 2 correct"""
        
        if not responses:
            return False
        
        correct_count = 0
        total_questions = len(responses)
        
        # This is simplified - in real implementation, you'd match question IDs to correct answers
        # For demo, we'll simulate verification
        for question_id, answer in responses.items():
            # Simulate 70% chance of correct answer for legitimate users
            if random.random() < 0.7:
                correct_count += 1
        
        # Must get at least 50% correct to pass anti-cheat
        return (correct_count / max(total_questions, 1)) >= 0.5
    
    def _calculate_spg_scores(self, responses: Dict[str, Any]) -> Dict[str, int]:
        """Calculate SPG scores based on assessment responses"""
        
        # Simulate score calculation based on responses
        # In real implementation, this would analyze actual answers
        
        base_skills = random.randint(70, 90)
        base_performance = random.randint(65, 85)
        base_growth = random.randint(75, 95)
        
        # Add some variation based on "response quality"
        response_quality = len(responses) / 15  # Assuming 15 main questions
        
        skills_score = min(base_skills + int(response_quality * 10), 100)
        performance_score = min(base_performance + int(response_quality * 8), 100)
        growth_score = min(base_growth + int(response_quality * 12), 100)
        
        return {
            'skills': skills_score,
            'performance': performance_score,
            'growth': growth_score
        }
    
    def _generate_recommendations(self, user_data: Dict[str, Any]) -> List[str]:
        """Generate personalized recommendations based on SPG scores"""
        
        recommendations = []
        
        skills_score = user_data.get('skills', 0)
        performance_score = user_data.get('performance', 0)
        growth_score = user_data.get('growth', 0)
        
        if skills_score < 80:
            recommendations.append("Focus on developing technical skills through online courses and practice projects")
        
        if performance_score < 75:
            recommendations.append("Work on time management and task prioritization to improve performance metrics")
        
        if growth_score < 85:
            recommendations.append("Seek feedback actively and set measurable learning goals to enhance growth trajectory")
        
        if user_data.get('assessments_taken', 0) < 3:
            recommendations.append("Take regular assessments to track your progress and identify improvement areas")
        
        if user_data.get('anti_cheat_score', 100) < 90:
            recommendations.append("Ensure honest assessment completion to maintain credibility score")
        
        return recommendations[:3]  # Return top 3 recommendations
    
    def get_spg_analytics(self, user_id: int) -> Dict[str, Any]:
        """Get detailed SPG analytics and trends"""
        
        if user_id not in self.user_spg_data:
            return {"error": "No data available"}
        
        user_data = self.user_spg_data[user_id]
        
        # Simulate historical data for trends
        historical_data = []
        current_date = datetime.utcnow()
        
        for i in range(6):  # 6 months of data
            date = current_date - timedelta(days=30 * i)
            historical_data.append({
                "date": date.strftime("%Y-%m"),
                "skills": max(10, user_data['skills'] - random.randint(0, 20)),
                "performance": max(10, user_data['performance'] - random.randint(0, 15)),
                "growth": max(10, user_data['growth'] - random.randint(0, 25))
            })
        
        historical_data.reverse()  # Show chronological order
        
        return {
            "current_scores": {
                "skills": user_data['skills'],
                "performance": user_data['performance'],
                "growth": user_data['growth']
            },
            "historical_trends": historical_data,
            "performance_cap_info": {
                "current_cap": self.PERFORMANCE_CAP,
                "explanation": "Performance weightage is capped at 25% to prevent gaming the system",
                "impact": "Encourages holistic development rather than performance optimization alone"
            },
            "assessment_history": {
                "total_assessments": user_data.get('assessments_taken', 0),
                "last_assessment": user_data.get('last_assessment'),
                "anti_cheat_score": user_data.get('anti_cheat_score', 100)
            },
            "percentile_ranking": {
                "skills": random.randint(60, 95),
                "performance": random.randint(55, 90),
                "growth": random.randint(65, 95),
                "overall": random.randint(70, 92)
            }
        }