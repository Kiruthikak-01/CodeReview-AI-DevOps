import os
import json
from typing import Dict, Any, List

def review_code(source_code: str, language: str, static_findings: List[Dict[str, Any]]) -> Dict[str, Any]:
    \"\"\"
    Sends code context and findings to the AI review layer.
    Asks the model for explanation, impact, remediation, and corrected snippet.
    Validates and normalizes the AI response.
    \"\"\"
    
    # In a real implementation, you would use openai or another LLM provider
    # client = openai.OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))
    # prompt = construct_prompt(source_code, language, static_findings)
    # response = client.chat.completions.create(...)
    
    # Simulated LLM processing based on findings
    issues = []
    penalty = 0
    
    for finding in static_findings:
        severity = finding.get("severity", "low")
        if severity == "high":
            penalty += 20
        elif severity == "medium":
            penalty += 10
        else:
            penalty += 5
            
        issues.append({
            "line": finding.get("line"),
            "rule": finding.get("rule"),
            "severity": severity,
            "message": finding.get("message"),
            "explanation": f"The AI detected a {severity} severity issue. {finding.get('message')}",
            "impact": "This could lead to maintainability issues or potential bugs.",
            "remediation": "Review the code pattern and apply best practices.",
            "corrected_snippet": "# Example correction\\n# Fix applied here"
        })
        
    # Example AI-only issue (AI finds something static analysis missed)
    if "TODO" in source_code:
        issues.append({
            "line": None,
            "rule": "AI-TODO",
            "severity": "low",
            "message": "Unresolved TODO comment found in the code.",
            "explanation": "The AI model detected an unresolved TODO comment.",
            "impact": "Technical debt might increase.",
            "remediation": "Resolve the TODO before merging to production.",
            "corrected_snippet": None
        })
        penalty += 2
        
    quality_score = max(0, 100 - penalty)
    
    summary = "Code looks good overall."
    if quality_score < 70:
        summary = "Multiple critical issues found. Please review the suggested remediations."
    elif quality_score < 90:
        summary = "Some minor issues found. Consider applying the suggestions."
        
    return {
        "quality_score": quality_score,
        "issues": issues,
        "summary": summary
    }

def construct_prompt(source_code: str, language: str, static_findings: List[Dict[str, Any]]) -> str:
    \"\"\"Helper function to construct the LLM prompt.\"\"\"
    prompt = f"Analyze the following {language} code.\\n"
    prompt += "Source Code:\\n```\\n" + source_code + "\\n```\\n"
    if static_findings:
        prompt += "Static Analysis Findings:\\n" + json.dumps(static_findings, indent=2) + "\\n"
    prompt += "Provide an explanation, impact, remediation, and an optional corrected snippet for each issue."
    return prompt
