"""
Architect Agent - Designs the overall system architecture
Converts promotion requirements into technical specifications
"""
from typing import Dict, Any, List
from pydantic import BaseModel
import json

class SystemArchitecture(BaseModel):
    """Defines the complete system architecture"""
    inputs: Dict[str, List[str]]
    outputs: Dict[str, List[str]]
    tech_stack: Dict[str, Any]
    data_flow: List[Dict[str, str]]
    constraints: List[str]

class ArchitectAgent:
    """Agent responsible for system architecture design"""
    
    def __init__(self):
        self.name = "Architect Agent"
        self.role = "System Architecture Designer"
        
    def analyze_promotion(self, promotion_text: str) -> Dict[str, Any]:
        """Extract core requirements from hackathon promotion"""
        
        # Parse the promotion to extract key components
        requirements = {
            "core_functionality": "self_healing_cicd",
            "frontend_required": True,
            "backend_required": True,
            "automation_level": "full_autonomous",
            "key_features": [
                "automatic_failure_detection",
                "code_fix_generation",
                "git_automation",
                "ci_cd_integration",
                "dashboard_visualization"
            ]
        }
        return requirements
    
    def design_architecture(self, requirements: Dict[str, Any]) -> SystemArchitecture:
        """Create complete system architecture based on requirements"""
        
        architecture = SystemArchitecture(
            inputs={
                "user_inputs": [
                    "github_repository_url",
                    "team_name",
                    "team_leader_name",
                    "retry_limit"
                ],
                "system_inputs": [
                    "repository_files",
                    "test_files",
                    "ci_configuration",
                    "lint_reports",
                    "stack_traces",
                    "execution_logs"
                ]
            },
            outputs={
                "frontend_outputs": [
                    "repository_analyzed_status",
                    "ai_fix_branch_name",
                    "failure_detection_count",
                    "applied_fixes_list",
                    "ci_cd_final_status",
                    "score_breakdown",
                    "timeline_visualization"
                ],
                "backend_outputs": [
                    "results.json",
                    "ai_fix_branch",
                    "ai_commit_messages",
                    "iteration_logs"
                ]
            },
            tech_stack={
                "frontend": {
                    "framework": "React",
                    "state_management": "Context API",
                    "charts": "Recharts",
                    "deployment": "Vercel"
                },
                "backend": {
                    "framework": "FastAPI",
                    "multi_agent": "LangGraph",
                    "sandbox": "Docker",
                    "git": "GitPython"
                },
                "devops": {
                    "containerization": "Docker",
                    "ci_cd": "GitHub Actions",
                    "monitoring": "Custom Logger"
                }
            },
            data_flow=[
                {"step": "1", "from": "user", "to": "frontend", "data": "repository_details"},
                {"step": "2", "from": "frontend", "to": "api", "data": "healing_request"},
                {"step": "3", "from": "api", "to": "agents", "data": "analysis_task"},
                {"step": "4", "from": "agents", "to": "docker", "data": "test_execution"},
                {"step": "5", "from": "docker", "to": "agents", "data": "failure_logs"},
                {"step": "6", "from": "agents", "to": "git", "data": "fix_commits"},
                {"step": "7", "from": "agents", "to": "frontend", "data": "results"},
            ],
            constraints=[
                "no_direct_main_push",
                "resource_limited_docker",
                "timeout_protection",
                "configurable_retry_limit",
                "no_hardcoded_paths"
            ]
        )
        
        return architecture
    
    def get_component_specs(self) -> Dict[str, Any]:
        """Return detailed specifications for each component"""
        return {
            "frontend_specs": {
                "routes": ["/", "/dashboard", "/history", "/analytics"],
                "components": ["RepoForm", "StatusBoard", "FixTimeline", "ScoreCard"],
                "api_endpoints": ["/api/heal", "/api/status/{job_id}", "/api/history"]
            },
            "backend_specs": {
                "api_routes": ["POST /heal", "GET /status/{job_id}", "GET /metrics"],
                "agent_count": 5,
                "max_concurrent_jobs": 10,
                "timeout_seconds": 300
            },
            "agent_specs": {
                "architect": "system_design",
                "devops": "healing_logic",
                "executor": "fix_implementation",
                "security": "safety_checks",
                "evaluator": "scoring"
            }
        }