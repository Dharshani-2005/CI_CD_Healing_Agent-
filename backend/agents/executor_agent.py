"""
Executor Agent - Implements fixes and manages the healing process
"""
import os
import subprocess
import tempfile
from typing import Dict, Any, List, Optional
from pathlib import Path
import git
import docker
from .devops_agent import DevOpsAgent, BugType, HealingStrategy

class ExecutorAgent:
    """Agent responsible for executing fixes in sandboxed environment"""
    
    def __init__(self):
        self.name = "Executor Agent"
        self.role = "Fix Implementation Specialist"
        self.devops_agent = DevOpsAgent()
        
        # Initialize Docker client with error handling
        try:
            self.docker_client = docker.from_env()
        except Exception as e:
            print(f"Warning: Docker client initialization failed: {e}")
            print("Running in mock mode - Docker operations will be simulated")
            self.docker_client = None
            
        self.healing_strategies = HealingStrategy()
        
    async def execute_healing_cycle(
        self,
        repo_url: str,
        team_name: str,
        leader_name: str,
        retry_limit: int = 5
    ) -> Dict[str, Any]:
        """Execute the complete healing cycle"""
        
        results = {
            "job_id": self._generate_job_id(),
            "status": "started",
            "iterations": [],
            "final_branch": None,
            "success": False,
            "metrics": {}
        }
        
        with tempfile.TemporaryDirectory() as tmp_dir:
            # Clone repository
            repo_path = await self._clone_repository(repo_url, tmp_dir)
            if not repo_path:
                results["status"] = "failed_clone"
                return results
            
            # Create branch for fixes
            branch_name = self._create_branch_name(team_name, leader_name)
            repo = git.Repo(repo_path)
            
            # Create and switch to new branch
            if branch_name not in repo.branches:
                new_branch = repo.create_head(branch_name)
                new_branch.checkout()
            
            # Healing iterations
            for iteration in range(retry_limit):
                iteration_result = await self._run_healing_iteration(
                    repo_path, iteration + 1
                )
                
                results["iterations"].append(iteration_result)
                
                # Check if all tests pass
                if iteration_result["tests_passed"]:
                    # Commit and push fixes
                    commit_hash = self._commit_changes(
                        repo,
                        f"[AI-AGENT] Auto-fix iteration {iteration + 1}\n\n"
                        f"Fixed: {', '.join(iteration_result['fixed_issues'])}"
                    )
                    
                    # Push to remote
                    origin = repo.remotes.origin
                    origin.push(branch_name)
                    
                    results["final_branch"] = branch_name
                    results["success"] = True
                    results["status"] = "completed"
                    break
                    
                elif iteration == retry_limit - 1:
                    results["status"] = "failed_max_retries"
            
            # Calculate metrics
            results["metrics"] = self._calculate_metrics(results)
            
        return results
    
    async def _clone_repository(self, repo_url: str, target_dir: str) -> Optional[str]:
        """Clone repository to temporary directory"""
        try:
            repo_path = os.path.join(target_dir, "repo")
            git.Repo.clone_from(repo_url, repo_path)
            return repo_path
        except Exception as e:
            print(f"Clone failed: {e}")
            return None
    
    def _create_branch_name(self, team_name: str, leader_name: str) -> str:
        """Create standardized branch name"""
        # Clean and format names
        team_clean = team_name.upper().replace(" ", "_")
        leader_clean = leader_name.upper().replace(" ", "_")
        
        return f"{team_clean}_{leader_clean}_AI_Fix"
    
    async def _run_healing_iteration(
        self,
        repo_path: str,
        iteration_number: int
    ) -> Dict[str, Any]:
        """Run a single healing iteration"""
        
        iteration_result = {
            "iteration": iteration_number,
            "tests_run": [],
            "failures_detected": [],
            "fixed_issues": [],
            "tests_passed": False,
            "logs": []
        }
        
        # Run tests in Docker sandbox
        test_results = await self._run_tests_in_sandbox(repo_path)
        iteration_result["tests_run"] = test_results["test_files"]
        
        if test_results["all_passed"]:
            iteration_result["tests_passed"] = True
            return iteration_result
        
        # Analyze failures
        for failure in test_results["failures"]:
            analysis = self.devops_agent.analyze_failure(
                failure["output"],
                failure.get("stack_trace", "")
            )
            
            failure_info = {
                "type": analysis["bug_type"].value,
                "file": analysis["affected_files"],
                "message": analysis["error_message"],
                "confidence": analysis["confidence"]
            }
            iteration_result["failures_detected"].append(failure_info)
            
            # Attempt to fix
            fix_result = await self._apply_fix(
                repo_path,
                analysis,
                failure["file"]
            )
            
            if fix_result["success"]:
                iteration_result["fixed_issues"].append(fix_result["fix_description"])
                iteration_result["logs"].extend(fix_result["logs"])
        
        return iteration_result
    
    async def _run_tests_in_sandbox(self, repo_path: str) -> Dict[str, Any]:
        """Run tests in isolated Docker container"""
        
        results = {
            "all_passed": True,
            "test_files": [],
            "failures": [],
            "output": ""
        }
        
        # If Docker client is not available, simulate test execution
        if self.docker_client is None:
            print("Running in mock mode - simulating test execution")
            results["output"] = "Mock test execution - Docker not available"
            results["all_passed"] = False
            results["failures"] = [{
                "file": "test_example.py",
                "output": "Mock failure for demonstration",
                "stack_trace": "Simulated stack trace"
            }]
            return results
        
        try:
            # Mount repository to Docker container
            volumes = {repo_path: {"bind": "/workspace", "mode": "rw"}}
            
            # Run test container
            container = self.docker_client.containers.run(
                "python:3.11-slim",
                command="bash -c 'cd /workspace && pip install -r requirements.txt && pytest -v --tb=short'",
                volumes=volumes,
                working_dir="/workspace",
                mem_limit="512m",
                cpu_period=100000,
                cpu_quota=50000,  # 0.5 CPU
                detach=True
            )
            
            # Wait for completion with timeout
            result = container.wait(timeout=300)
            
            # Get logs
            logs = container.logs().decode('utf-8')
            results["output"] = logs
            
            # Parse test results
            if result["StatusCode"] != 0:
                results["all_passed"] = False
                results["failures"] = self._parse_test_failures(logs)
                
            container.remove()
            
        except Exception as e:
            results["all_passed"] = False
            results["failures"].append({
                "file": "unknown",
                "output": str(e),
                "stack_trace": ""
            })
            
        return results
    
    async def _apply_fix(
        self,
        repo_path: str,
        analysis: Dict[str, Any],
        target_file: str
    ) -> Dict[str, Any]:
        """Apply automated fix based on analysis"""
        
        result = {
            "success": False,
            "fix_description": "",
            "logs": []
        }
        
        bug_type = analysis["bug_type"]
        strategy = self.healing_strategies.get_strategy(bug_type)
        
        if strategy["command"] == "skip":
            result["logs"].append(f"No fix strategy for {bug_type.value}")
            return result
        
        try:
            file_path = os.path.join(repo_path, target_file)
            
            if strategy["tool"] in ["autopep8", "black"]:
                # Run formatter
                cmd = strategy["command"].format(file=file_path)
                process = subprocess.run(
                    cmd,
                    shell=True,
                    capture_output=True,
                    text=True,
                    cwd=repo_path
                )
                
                if process.returncode == 0:
                    result["success"] = True
                    result["fix_description"] = f"Applied {strategy['tool']} formatting to {target_file}"
                    result["logs"].append(process.stdout)
                else:
                    result["logs"].append(process.stderr)
                    
            elif strategy["tool"] == "custom_patch":
                # Implement custom logic fix
                result = await self._apply_custom_logic_fix(
                    file_path, analysis
                )
                
        except Exception as e:
            result["logs"].append(f"Fix application failed: {str(e)}")
            
        return result
    
    async def _apply_custom_logic_fix(
        self,
        file_path: str,
        analysis: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Apply custom logic fixes for complex bugs"""
        # This would contain more sophisticated logic
        # For now, return placeholder
        return {
            "success": False,
            "fix_description": "Custom logic fix not implemented",
            "logs": ["Complex logic fixes require manual intervention"]
        }
    
    def _commit_changes(self, repo: git.Repo, message: str) -> str:
        """Commit changes to repository"""
        repo.git.add(A=True)  # Add all changes
        commit = repo.index.commit(message)
        return commit.hexsha
    
    def _generate_job_id(self) -> str:
        """Generate unique job ID"""
        import uuid
        return str(uuid.uuid4())[:8]
    
    def _parse_test_failures(self, logs: str) -> List[Dict[str, str]]:
        """Parse test failures from pytest output"""
        failures = []
        lines = logs.split('\n')
        
        for i, line in enumerate(lines):
            if "FAILED" in line:
                # Parse failed test line
                parts = line.split("FAILED")[-1].strip()
                failures.append({
                    "file": parts.split("::")[0] if "::" in parts else parts,
                    "output": line,
                    "stack_trace": "\n".join(lines[i:i+5])  # Get context
                })
                
        return failures
    
    def _calculate_metrics(self, results: Dict[str, Any]) -> Dict[str, Any]:
        """Calculate performance metrics"""
        iterations = len(results["iterations"])
        total_fixes = sum(
            len(it["fixed_issues"]) for it in results["iterations"]
        )
        
        return {
            "total_iterations": iterations,
            "total_fixes_applied": total_fixes,
            "success": results["success"],
            "runtime_seconds": 0,  # Would calculate actual time
            "branch_created": results["final_branch"] is not None
        }