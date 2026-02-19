"""
Main FastAPI application for Autonomous CI/CD Healing Agent with LLM Integration
"""
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import uuid
import asyncio
from datetime import datetime
import traceback

from agents.architect_agent import ArchitectAgent
from agents.devops_agent import DevOpsAgent
from agents.security_agent import SecurityAgent
from agents.evaluator_agent import EvaluatorAgent
from llm_service import LLMService
from storage import StorageService

app = FastAPI(title="RIFT 2026 - Autonomous CI/CD Healing Agent")

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize agents and services
architect = ArchitectAgent()
devops = DevOpsAgent()
security = SecurityAgent()
evaluator = EvaluatorAgent()
llm_service = LLMService()
storage = StorageService()

# Store active jobs (in-memory cache, persisted to disk)
active_jobs = {}

# Load existing jobs from storage on startup
try:
    stored_jobs = storage.get_all_jobs()
    for job in stored_jobs:
        active_jobs[job['job_id']] = job
    print(f"Loaded {len(stored_jobs)} jobs from storage")
except Exception as e:
    print(f"Error loading jobs from storage: {e}")

class HealingRequest(BaseModel):
    github_url: str
    team_name: str
    team_leader: str
    retry_limit: Optional[int] = 5

class JobStatus(BaseModel):
    job_id: str
    status: str
    created_at: datetime
    updated_at: datetime
    result: Optional[Dict[str, Any]] = None

@app.get("/")
async def root():
    """API root endpoint"""
    return {
        "service": "RIFT 2026 - Autonomous CI/CD Healing Agent",
        "version": "1.0.0",
        "status": "operational",
        "agents": ["architect", "devops", "security", "evaluator"],
        "llm_enabled": llm_service.use_openai or llm_service.use_anthropic
    }

@app.post("/api/heal")
async def start_healing(
    request: HealingRequest,
    background_tasks: BackgroundTasks
):
    """Start autonomous healing process"""
    
    # Validate GitHub URL
    if not security.validate_github_url(request.github_url):
        raise HTTPException(status_code=400, detail="Invalid GitHub URL")
    
    # Sanitize inputs
    team_name = security.sanitize_input(request.team_name)
    team_leader = security.sanitize_input(request.team_leader)
    
    # Check rate limits
    rate_check = security.check_rate_limits(team_name)
    if not rate_check["allowed"]:
        raise HTTPException(status_code=429, detail="Rate limit exceeded")
    
    # Create job
    job_id = str(uuid.uuid4())[:8]
    job = {
        "job_id": job_id,
        "status": "queued",
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat(),
        "github_url": request.github_url,
        "team_name": team_name,
        "team_leader": team_leader,
        "retry_limit": request.retry_limit,
        "result": None
    }
    
    active_jobs[job_id] = job
    
    # Save job to persistent storage
    storage.save_job(job_id, job)
    
    # Start background task
    background_tasks.add_task(
        process_healing_job,
        job_id,
        request.github_url,
        team_name,
        team_leader,
        request.retry_limit
    )
    
    return {"job_id": job_id, "status": "queued"}

@app.get("/api/status/{job_id}")
async def get_job_status(job_id: str):
    """Get status of healing job"""
    if job_id not in active_jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return active_jobs[job_id]

@app.get("/api/jobs")
async def get_all_jobs():
    """Get all jobs"""
    jobs = storage.get_all_jobs()
    return {"jobs": jobs}

@app.get("/api/errors/{job_id}")
async def get_job_errors(job_id: str):
    """Get all errors for a specific job"""
    errors = storage.get_errors(job_id)
    return {"job_id": job_id, "errors": errors}

@app.get("/api/url-errors")
async def get_url_errors(url: str):
    """Get errors for a specific URL"""
    errors = storage.get_url_errors(url)
    if errors:
        return errors
    return {"url": url, "errors": [], "message": "No errors found for this URL"}

@app.get("/api/storage-stats")
async def get_storage_stats():
    """Get storage statistics"""
    return storage.get_statistics()

@app.get("/api/architecture")
async def get_architecture():
    """Get system architecture design from Architect Agent"""
    promotion = """
    Hackathon: RIFT 2026
    Track: AI/ML • DevOps Automation • Agentic Systems
    Project: Autonomous CI/CD Healing Agent with React Dashboard
    """
    
    requirements = architect.analyze_promotion(promotion)
    architecture = architect.design_architecture(requirements)
    specs = architect.get_component_specs()
    
    return {
        "architecture": architecture.dict(),
        "component_specs": specs
    }

@app.get("/api/healing-pipeline")
async def get_healing_pipeline():
    """Get healing pipeline design from DevOps Agent"""
    pipeline = devops.design_healing_pipeline()
    return pipeline

@app.get("/api/security-policy")
async def get_security_policy():
    """Get security sandbox policy from Security Agent"""
    policy = security.define_sandbox_policy()
    return policy

@app.get("/api/metrics")
async def get_metrics():
    """Get system metrics"""
    total = len(active_jobs)
    completed = sum(1 for j in active_jobs.values() if j["status"] == "completed")
    failed = sum(1 for j in active_jobs.values() if j["status"] == "failed")
    active = sum(1 for j in active_jobs.values() if j["status"] == "processing")
    
    success_rate = (completed / total * 100) if total > 0 else 0
    
    return {
        "total_jobs": total,
        "active_jobs": active,
        "completed_jobs": completed,
        "failed_jobs": failed,
        "success_rate": round(success_rate, 2)
    }

async def process_healing_job(
    job_id: str,
    github_url: str,
    team_name: str,
    team_leader: str,
    retry_limit: int
):
    """Background task to process healing job with LLM"""
    
    job = active_jobs[job_id]
    job["status"] = "processing"
    job["updated_at"] = datetime.utcnow().isoformat()
    storage.save_job(job_id, job)
    
    try:
        # Simulate healing process with LLM
        results = await simulate_healing_with_llm(
            github_url,
            team_name,
            team_leader,
            retry_limit,
            job_id
        )
        
        # Evaluate results
        report = evaluator.generate_report(results)
        
        # Update job with results
        job["status"] = "completed" if results["success"] else "failed"
        job["result"] = report
        
        # Save final result
        storage.save_result(job_id, report)
        
    except Exception as e:
        print(f"Job {job_id} failed: {str(e)}")
        print(traceback.format_exc())
        
        error_data = {
            "error": str(e),
            "traceback": traceback.format_exc(),
            "github_url": github_url
        }
        
        job["status"] = "failed"
        job["result"] = error_data
        
        # Save error to storage
        storage.save_error(job_id, error_data)
        storage.save_url_errors(github_url, [error_data])
    
    job["updated_at"] = datetime.utcnow().isoformat()
    storage.save_job(job_id, job)

async def simulate_healing_with_llm(
    repo_url: str,
    team_name: str,
    team_leader: str,
    retry_limit: int,
    job_id: str
) -> Dict[str, Any]:
    """Simulate healing process with LLM integration"""
    
    # Create branch name
    branch_name = f"{team_name.upper().replace(' ', '_')}_{team_leader.upper().replace(' ', '_')}_AI_Fix"
    
    # Simulate iterations
    iterations = []
    success = False
    
    # Sample errors to demonstrate
    sample_errors = [
        {
            "type": "LINTING",
            "file": "main.py",
            "line": 45,
            "message": "E501 line too long (92 > 79 characters)",
            "code": "def very_long_function_name_that_exceeds_the_line_length_limit(param1, param2, param3):"
        },
        {
            "type": "IMPORT",
            "file": "utils.py",
            "line": 12,
            "message": "ModuleNotFoundError: No module named 'requests'",
            "code": "import requests"
        },
        {
            "type": "SYNTAX",
            "file": "config.py",
            "line": 8,
            "message": "SyntaxError: invalid syntax",
            "code": "def get_config(\n    return config"
        }
    ]
    
    for i in range(min(retry_limit, 3)):
        await asyncio.sleep(1)  # Simulate processing time
        
        iteration = {
            "iteration": i + 1,
            "tests_run": ["test_main.py", "test_utils.py", "test_config.py"],
            "failures_detected": [],
            "fixed_issues": [],
            "tests_passed": False,
            "logs": []
        }
        
        if i < len(sample_errors):
            error = sample_errors[i]
            
            # Use LLM to analyze error
            analysis = await llm_service.analyze_code_error(
                error["message"],
                error["code"],
                error["file"]
            )
            
            failure = {
                "type": analysis.get("bug_type", error["type"]),
                "file": [error["file"]],
                "line": error["line"],
                "message": error["message"],
                "confidence": 0.9,
                "llm_analysis": analysis.get("root_cause", ""),
                "suggested_fix": analysis.get("fix_description", "")
            }
            
            iteration["failures_detected"].append(failure)
            
            # Save error to storage
            error_entry = {
                "iteration": i + 1,
                "type": error["type"],
                "file": error["file"],
                "line": error["line"],
                "message": error["message"],
                "llm_analysis": analysis.get("root_cause", ""),
                "suggested_fix": analysis.get("fix_description", ""),
                "github_url": repo_url
            }
            storage.save_error(job_id, error_entry)
            
            # Simulate fix
            fix_description = f"Fixed {error['type']} in {error['file']}: {analysis.get('fix_description', 'Applied automated fix')}"
            iteration["fixed_issues"].append(fix_description)
            iteration["logs"].append(f"[AI-AGENT] {fix_description}")
            iteration["logs"].append(f"LLM Analysis: {analysis.get('root_cause', 'N/A')}")
            
        else:
            # All tests passed
            iteration["tests_passed"] = True
            iteration["logs"].append("All tests passed!")
            success = True
        
        iterations.append(iteration)
        
        # Update job progress in storage
        job = active_jobs[job_id]
        if job["result"] is None:
            job["result"] = {"iterations": []}
        job["result"]["iterations"] = iterations
        job["updated_at"] = datetime.utcnow().isoformat()
        storage.save_job(job_id, job)
        
        if success:
            break
    
    # Calculate metrics
    total_fixes = sum(len(it["fixed_issues"]) for it in iterations)
    
    return {
        "job_id": job_id,
        "status": "completed" if success else "failed",
        "iterations": iterations,
        "final_branch": branch_name if success else None,
        "success": success,
        "metrics": {
            "total_iterations": len(iterations),
            "total_fixes_applied": total_fixes,
            "success": success,
            "runtime_seconds": len(iterations) * 60,  # Simulated
            "branch_created": success
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
