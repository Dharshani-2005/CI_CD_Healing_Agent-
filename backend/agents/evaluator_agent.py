"""
Evaluator Agent - Calculates scores and evaluates performance
"""
from typing import Dict, Any, List
from datetime import datetime

class EvaluatorAgent:
    """Agent responsible for scoring and evaluation"""
    
    def __init__(self):
        self.name = "Evaluator Agent"
        self.role = "Performance Evaluator"
        
        # Scoring constants
        self.BASE_SCORE = 100
        self.SPEED_BONUS = 10
        self.EFFICIENCY_PENALTY = 2
        self.MAX_COMMITS = 20
        
    def calculate_score(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate final score based on performance metrics"""
        
        score_breakdown = {
            "base_score": self.BASE_SCORE,
            "speed_bonus": 0,
            "efficiency_penalty": 0,
            "bonus_points": [],
            "penalty_points": [],
            "final_score": self.BASE_SCORE
        }
        
        # Calculate speed bonus
        if "runtime_seconds" in results.get("metrics", {}):
            runtime = results["metrics"]["runtime_seconds"]
            if runtime < 300:  # 5 minutes
                score_breakdown["speed_bonus"] = self.SPEED_BONUS
                score_breakdown["bonus_points"].append({
                    "reason": "Completed in under 5 minutes",
                    "points": self.SPEED_BONUS
                })
        
        # Calculate efficiency penalty
        total_commits = len(results.get("iterations", []))
        if total_commits > self.MAX_COMMITS:
            penalty = (total_commits - self.MAX_COMMITS) * self.EFFICIENCY_PENALTY
            score_breakdown["efficiency_penalty"] = min(penalty, 30)  # Cap at 30 points
            score_breakdown["penalty_points"].append({
                "reason": f"Excessive commits ({total_commits})",
                "points": -score_breakdown["efficiency_penalty"]
            })
        
        # Calculate final score
        final_score = (
            score_breakdown["base_score"] +
            score_breakdown["speed_bonus"] -
            score_breakdown["efficiency_penalty"]
        )
        
        # Add quality bonuses
        if results.get("success", False):
            quality_bonus = self._calculate_quality_bonus(results)
            score_breakdown["bonus_points"].append({
                "reason": "Code quality metrics",
                "points": quality_bonus
            })
            final_score += quality_bonus
        
        score_breakdown["final_score"] = max(0, final_score)  # Ensure non-negative
        
        return score_breakdown
    
    def _calculate_quality_bonus(self, results: Dict[str, Any]) -> int:
        """Calculate bonus points for code quality"""
        bonus = 0
        
        # Check if all issues were fixed
        total_fixed = 0
        total_detected = 0
        
        for iteration in results.get("iterations", []):
            total_fixed += len(iteration.get("fixed_issues", []))
            total_detected += len(iteration.get("failures_detected", []))
        
        if total_detected > 0:
            fix_rate = total_fixed / total_detected
            if fix_rate > 0.9:
                bonus += 15
            elif fix_rate > 0.7:
                bonus += 10
            elif fix_rate > 0.5:
                bonus += 5
        
        # Check branch naming compliance
        if results.get("final_branch") and "_AI_Fix" in results["final_branch"]:
            bonus += 5
            
        return bonus
    
    def evaluate_code_quality(self, repo_path: str) -> Dict[str, Any]:
        """Evaluate code quality metrics"""
        # This would integrate with linters
        return {
            "score": 85,
            "issues": [
                {"severity": "low", "count": 5},
                {"severity": "medium", "count": 2},
                {"severity": "high", "count": 0}
            ],
            "test_coverage": 78.5,
            "complexity": "moderate"
        }
    
    def generate_report(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Generate comprehensive evaluation report"""
        
        score_data = self.calculate_score(results)
        
        report = {
            "job_id": results.get("job_id", "unknown"),
            "timestamp": datetime.utcnow().isoformat(),
            "overall_status": "PASSED" if results.get("success") else "FAILED",
            "score": score_data,
            "summary": {
                "iterations": len(results.get("iterations", [])),
                "fixes_applied": sum(
                    len(it.get("fixed_issues", []))
                    for it in results.get("iterations", [])
                ),
                "branch": results.get("final_branch"),
                "success": results.get("success", False)
            },
            "recommendations": self._generate_recommendations(results)
        }
        
        return report
    
    def _generate_recommendations(self, results: Dict[str, Any]) -> List[str]:
        """Generate improvement recommendations"""
        recommendations = []
        
        if not results.get("success"):
            recommendations.append(
                "Consider simplifying code structure for better AI analysis"
            )
            
        iterations = len(results.get("iterations", []))
        if iterations > self.MAX_COMMITS:
            recommendations.append(
                "Reduce commit frequency - batch related fixes together"
            )
            
        # Add more recommendations based on failure patterns
        failures_seen = set()
        for it in results.get("iterations", []):
            for failure in it.get("failures_detected", []):
                failures_seen.add(failure.get("type", "unknown"))
                
        if "IMPORT" in failures_seen:
            recommendations.append(
                "Add missing dependencies to requirements.txt"
            )
        if "LINTING" in failures_seen:
            recommendations.append(
                "Use a code formatter like Black to maintain consistent style"
            )
            
        return recommendations
    
    def get_metrics_summary(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Get summary of key metrics"""
        return {
            "total_iterations": len(results.get("iterations", [])),
            "success_rate": 1.0 if results.get("success") else 0.0,
            "avg_fixes_per_iteration": (
                sum(len(it.get("fixed_issues", [])) for it in results.get("iterations", [])) /
                max(len(results.get("iterations", [])), 1)
            ),
            "final_score": self.calculate_score(results)["final_score"]
        }