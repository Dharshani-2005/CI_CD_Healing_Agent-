"""
LLM Service for AI-powered code analysis and fixing
"""
import os
from typing import Dict, Any, Optional
import openai
from anthropic import Anthropic

class LLMService:
    """Service for interacting with LLMs for code analysis and fixing"""
    
    def __init__(self):
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")
        self.anthropic_api_key = os.getenv("ANTHROPIC_API_KEY", "")
        
        # Initialize clients if keys are available
        if self.openai_api_key:
            openai.api_key = self.openai_api_key
            self.use_openai = True
        else:
            self.use_openai = False
            
        if self.anthropic_api_key:
            self.anthropic_client = Anthropic(api_key=self.anthropic_api_key)
            self.use_anthropic = True
        else:
            self.use_anthropic = False
    
    async def analyze_code_error(self, error_message: str, code_snippet: str, file_path: str) -> Dict[str, Any]:
        """Analyze code error using LLM"""
        
        if not self.use_openai and not self.use_anthropic:
            # Fallback to rule-based analysis
            return self._fallback_analysis(error_message, code_snippet, file_path)
        
        prompt = f"""Analyze this code error and provide a fix:

File: {file_path}
Error: {error_message}

Code:
```python
{code_snippet}
```

Provide:
1. Bug type (LINTING, SYNTAX, LOGIC, TYPE_ERROR, IMPORT, INDENTATION)
2. Root cause
3. Suggested fix
4. Fixed code

Format as JSON:
{{
    "bug_type": "...",
    "root_cause": "...",
    "fix_description": "...",
    "fixed_code": "..."
}}
"""
        
        try:
            if self.use_openai:
                response = await self._call_openai(prompt)
            else:
                response = await self._call_anthropic(prompt)
            
            return self._parse_llm_response(response)
        except Exception as e:
            print(f"LLM analysis failed: {e}")
            return self._fallback_analysis(error_message, code_snippet, file_path)
    
    async def _call_openai(self, prompt: str) -> str:
        """Call OpenAI API"""
        try:
            response = openai.ChatCompletion.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert code analyzer and fixer."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=2000
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"OpenAI API error: {e}")
            raise
    
    async def _call_anthropic(self, prompt: str) -> str:
        """Call Anthropic API"""
        try:
            message = self.anthropic_client.messages.create(
                model="claude-3-sonnet-20240229",
                max_tokens=2000,
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )
            return message.content[0].text
        except Exception as e:
            print(f"Anthropic API error: {e}")
            raise
    
    def _parse_llm_response(self, response: str) -> Dict[str, Any]:
        """Parse LLM response"""
        import json
        import re
        
        # Try to extract JSON from response
        json_match = re.search(r'\{.*\}', response, re.DOTALL)
        if json_match:
            try:
                return json.loads(json_match.group())
            except json.JSONDecodeError:
                pass
        
        # Fallback parsing
        return {
            "bug_type": "UNKNOWN",
            "root_cause": "Could not parse LLM response",
            "fix_description": response[:200],
            "fixed_code": ""
        }
    
    def _fallback_analysis(self, error_message: str, code_snippet: str, file_path: str) -> Dict[str, Any]:
        """Fallback rule-based analysis when LLM is not available"""
        
        bug_type = "UNKNOWN"
        fix_description = "Manual review required"
        
        # Simple pattern matching
        if "IndentationError" in error_message:
            bug_type = "INDENTATION"
            fix_description = "Fix indentation using autopep8"
        elif "SyntaxError" in error_message:
            bug_type = "SYNTAX"
            fix_description = "Fix syntax error"
        elif "ImportError" in error_message or "ModuleNotFoundError" in error_message:
            bug_type = "IMPORT"
            fix_description = "Add missing import or install package"
        elif "TypeError" in error_message:
            bug_type = "TYPE_ERROR"
            fix_description = "Fix type mismatch"
        elif any(code in error_message for code in ["E501", "W503", "E302"]):
            bug_type = "LINTING"
            fix_description = "Apply code formatting"
        
        return {
            "bug_type": bug_type,
            "root_cause": error_message,
            "fix_description": fix_description,
            "fixed_code": ""
        }
    
    async def generate_fix(self, bug_type: str, file_content: str, error_line: int) -> str:
        """Generate fix for specific bug type"""
        
        if not self.use_openai and not self.use_anthropic:
            return file_content  # Return original if no LLM
        
        prompt = f"""Fix this {bug_type} error in the code:

Line {error_line} has an issue.

Code:
```python
{file_content}
```

Provide only the fixed code without explanations.
"""
        
        try:
            if self.use_openai:
                response = await self._call_openai(prompt)
            else:
                response = await self._call_anthropic(prompt)
            
            # Extract code from response
            code_match = re.search(r'```python\n(.*?)\n```', response, re.DOTALL)
            if code_match:
                return code_match.group(1)
            
            return response
        except Exception as e:
            print(f"Fix generation failed: {e}")
            return file_content
