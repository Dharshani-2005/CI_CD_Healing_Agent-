"""
DevOps Agent - Designs CI/CD healing logic and pipeline automation
"""
from typing import Dict, Any, List, Optional
from enum import Enum
import re

class BugType(str, Enum):
    LINTING = "LINTING"
    SYNTAX = "SYNTAX"
    LOGIC = "LOGIC"
    TYPE_ERROR = "TYPE_ERROR"
    IMPORT = "IMPORT"
    INDENTATION = "INDENTATION"
    UNKNOWN = "UNKNOWN"

class HealingStrategy:
    """Defines the healing approach for different bug types"""
    
    @staticmethod
    def get_strategy(bug_type: BugType) -> Dict[str, Any]:
        strategies = {
            BugType.LINTING: {
                "tool": "autopep8",
                "command": "autopep8 --in-place --aggressive --aggressive {file}",
                "confidence": 0.95
            },
            BugType.SYNTAX: {
                "tool": "black",
                "command": "black {file}",
                "confidence": 0.90
            },
            BugType.LOGIC: {
                "tool": "custom_patch",
                "command": "analyze_and_fix_logic",
                "confidence": 0.70
            },
            BugType.TYPE_ERROR: {
                "tool": "mypy",
                "command": "mypy --strict {file}",
                "confidence": 0.85
            },
            BugType.IMPORT: {
                "tool": "autoimport",
                "command": "autoimport -i {file}",
                "confidence": 0.88
            },
            BugType.INDENTATION: {
                "tool": "autopep8",
                "command": "autopep8 --in-place --select=E101,E121 {file}",
                "confidence": 0.98
            }
        }
        return strategies.get(bug_type, {
            "tool": "unknown",
            "command": "skip",
            "confidence": 0.0
        })

class DevOpsAgent:
    """Agent responsible for CI/CD healing logic"""
    
    def __init__(self):
        self.name = "DevOps Agent"
        self.role = "Pipeline Healing Specialist"
        self.healing_strategies = HealingStrategy()
        
    def analyze_failure(self, test_output: str, stack_trace: str) -> Dict[str, Any]:
        """Analyze failure logs to determine bug type and location"""
        
        failure_analysis = {
            "bug_type": self._classify_bug(test_output, stack_trace),
            "affected_files": self._extract_affected_files(stack_trace),
            "line_numbers": self._extract_line_numbers(stack_trace),
            "error_message": self._extract_error_message(test_output),
            "confidence": 0.0
        }
        
        # Calculate confidence based on pattern matching
        failure_analysis["confidence"] = self._calculate_confidence(failure_analysis)
        
        return failure_analysis
    
    def _classify_bug(self, test_output: str, stack_trace: str) -> BugType:
        """Classify the type of bug based on patterns"""
        
        patterns = {
            BugType.LINTING: r"(PEP 8|pep8|E\d{3}|W\d{3}|linting)",
            BugType.SYNTAX: r"(SyntaxError|invalid syntax|unexpected EOF)",
            BugType.LOGIC: r"(AssertionError|Expected.*but got|logic error)",
            BugType.TYPE_ERROR: r"(TypeError|unsupported operand type|not callable)",
            BugType.IMPORT: r"(ImportError|ModuleNotFoundError|No module named)",
            BugType.INDENTATION: r"(IndentationError|unexpected indent|unindent)",
        }
        
        combined_text = (test_output + " " + stack_trace).lower()
        
        for bug_type, pattern in patterns.items():
            if re.search(pattern, combined_text, re.IGNORECASE):
                return bug_type
                
        return BugType.UNKNOWN
    
    def _extract_affected_files(self, stack_trace: str) -> List[str]:
        """Extract file names from stack trace"""
        file_pattern = r'File "([^"]+)"'
        files = re.findall(file_pattern, stack_trace)
        return list(set(files))  # Remove duplicates
    
    def _extract_line_numbers(self, stack_trace: str) -> Dict[str, List[int]]:
        """Extract line numbers for each affected file"""
        line_pattern = r'File "([^"]+)", line (\d+)'
        matches = re.findall(line_pattern, stack_trace)
        
        line_numbers = {}
        for file, line in matches:
            if file not in line_numbers:
                line_numbers[file] = []
            line_numbers[file].append(int(line))
            
        return line_numbers
    
    def _extract_error_message(self, test_output: str) -> str:
        """Extract the main error message"""
        # Look for common error patterns
        patterns = [
            r"Error: (.+)",
            r"Exception: (.+)",
            r"FAIL: (.+)",
            r"AssertionError: (.+)"
        ]
        
        for pattern in patterns:
            match = re.search(pattern, test_output)
            if match:
                return match.group(1).strip()
                
        return "Unknown error"
    
    def _calculate_confidence(self, analysis: Dict[str, Any]) -> float:
        """Calculate confidence in the bug classification"""
        confidence = 0.5  # Base confidence
        
        # More specific patterns increase confidence
        if analysis["bug_type"] != BugType.UNKNOWN:
            confidence += 0.2
            
        if len(analysis["affected_files"]) > 0:
            confidence += 0.1
            
        if len(analysis["error_message"]) > 10:
            confidence += 0.1
            
        return min(confidence, 1.0)
    
    def design_healing_pipeline(self) -> Dict[str, Any]:
        """Design the complete healing pipeline"""
        return {
            "stages": [
                {
                    "name": "clone",
                    "action": "git_clone",
                    "retry_count": 3,
                    "timeout": 30
                },
                {
                    "name": "analyze",
                    "action": "static_analysis",
                    "tools": ["pylint", "mypy", "bandit"]
                },
                {
                    "name": "test",
                    "action": "run_tests",
                    "frameworks": ["pytest", "unittest", "nose"]
                },
                {
                    "name": "detect",
                    "action": "classify_failures",
                    "max_iterations": 5
                },
                {
                    "name": "fix",
                    "action": "apply_healing",
                    "strategy": "iterative"
                },
                {
                    "name": "verify",
                    "action": "revalidate",
                    "required_passes": 1
                },
                {
                    "name": "commit",
                    "action": "git_push",
                    "branch_pattern": "{team}_{leader}_AI_Fix"
                }
            ],
            "parallel_execution": False,
            "rollback_on_failure": True,
            "max_total_time": 300  # 5 minutes
        }