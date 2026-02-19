"""
Security Agent - Ensures safe execution and prevents system abuse
"""
from typing import Dict, Any, List, Optional
import re
import os
from pathlib import Path

class SecurityAgent:
    """Agent responsible for security validation and sandboxing"""
    
    def __init__(self):
        self.name = "Security Agent"
        self.role = "System Security Guardian"
        
        # Dangerous patterns to block
        self.dangerous_patterns = [
            r"os\.system\s*\(",
            r"subprocess\.",
            r"eval\s*\(",
            r"exec\s*\(",
            r"__import__\s*\(",
            r"open\s*\(.*['\"].*['\"]\s*,\s*['\"]w['\"]",
            r"rm\s+-rf",
            r"sudo",
            r"chmod\s+777",
            r"chown",
            r">\s*/etc/",
            r"passwd",
            r"shadow",
        ]
        
        # Allowed file extensions
        self.allowed_extensions = {
            '.py', '.js', '.jsx', '.ts', '.tsx', '.html', '.css',
            '.json', '.yml', '.yaml', '.md', '.txt', '.cfg',
            '.conf', '.ini', '.toml'
        }
        
    def validate_repository(self, repo_path: str) -> Dict[str, Any]:
        """Validate repository for security issues"""
        
        validation_results = {
            "safe": True,
            "warnings": [],
            "blocked_files": [],
            "dangerous_code": []
        }
        
        # Walk through repository
        for root, dirs, files in os.walk(repo_path):
            # Skip hidden directories
            dirs[:] = [d for d in dirs if not d.startswith('.')]
            
            for file in files:
                file_path = os.path.join(root, file)
                rel_path = os.path.relpath(file_path, repo_path)
                
                # Check file extension
                ext = os.path.splitext(file)[1].lower()
                if ext and ext not in self.allowed_extensions:
                    validation_results["warnings"].append(
                        f"Unusual file extension: {rel_path}"
                    )
                
                # Scan for dangerous code
                if ext in {'.py', '.js', '.sh', '.bash'}:
                    dangerous = self._scan_for_dangerous_code(file_path)
                    if dangerous:
                        validation_results["dangerous_code"].extend(dangerous)
                        validation_results["safe"] = False
        
        return validation_results
    
    def _scan_for_dangerous_code(self, file_path: str) -> List[Dict[str, Any]]:
        """Scan file for dangerous code patterns"""
        findings = []
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
            for i, line in enumerate(content.split('\n'), 1):
                for pattern in self.dangerous_patterns:
                    if re.search(pattern, line, re.IGNORECASE):
                        findings.append({
                            "file": file_path,
                            "line": i,
                            "pattern": pattern,
                            "code": line.strip()
                        })
                        
        except (UnicodeDecodeError, IOError):
            # Skip binary files
            pass
            
        return findings
    
    def define_sandbox_policy(self) -> Dict[str, Any]:
        """Define Docker sandbox security policy"""
        return {
            "resources": {
                "memory_limit": "512m",
                "cpu_limit": 0.5,
                "disk_limit": "1g",
                "network": "none",  # No network access
                "read_only_root": True
            },
            "allowed_commands": [
                "python", "pytest", "black", "autopep8", "mypy",
                "pylint", "flake8", "bandit"
            ],
            "blocked_commands": [
                "rm", "chmod", "chown", "sudo", "su",
                "wget", "curl", "nc", "netcat"
            ],
            "environment_variables": [
                "PYTHONPATH=/workspace",
                "PYTHONUNBUFFERED=1"
            ],
            "mounts": {
                "read_only": ["/workspace/requirements.txt"],
                "read_write": ["/workspace/temp"]
            }
        }
    
    def validate_branch_name(self, branch_name: str) -> bool:
        """Validate branch name format for security"""
        # Only allow alphanumeric, underscores, hyphens
        pattern = r'^[A-Z0-9_]+_AI_Fix$'
        return bool(re.match(pattern, branch_name))
    
    def check_rate_limits(self, team_name: str) -> Dict[str, Any]:
        """Check rate limiting for teams"""
        # This would connect to Redis in production
        return {
            "allowed": True,
            "remaining_requests": 100,
            "reset_time": 3600
        }
    
    def sanitize_input(self, user_input: str) -> str:
        """Sanitize user input to prevent injection"""
        # Remove any dangerous characters
        sanitized = re.sub(r'[;&|`$>]', '', user_input)
        return sanitized
    
    def validate_github_url(self, url: str) -> bool:
        """Validate GitHub repository URL"""
        pattern = r'^https?://github\.com/[\w-]+/[\w.-]+/?$'
        return bool(re.match(pattern, url))
