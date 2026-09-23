import re
from typing import List, Dict, Any

def run_analysis(source_code: str, language: str) -> List[Dict[str, Any]]:
    \"\"\"
    Run deterministic static-analysis tools.
    Collect relevant findings such as file, line, rule, severity, and message.
    \"\"\"
    findings = []
    lines = source_code.split('\\n')
    
    # Simple simulated static analysis for Python as an example
    if language.lower() in ["python", "py"]:
        for i, line in enumerate(lines):
            # Check for generic exception catching
            if re.search(r'except\s+Exception\s*as\s*\w+:', line) or re.search(r'except\s*:', line):
                findings.append({
                    "line": i + 1,
                    "rule": "B036",
                    "severity": "medium",
                    "message": "Too broad exception clause. Avoid catching generic exceptions."
                })
            # Check for print statements in production code
            if re.search(r'print\s*\(', line):
                findings.append({
                    "line": i + 1,
                    "rule": "T201",
                    "severity": "low",
                    "message": "print found. Consider using logging instead."
                })
            # Check for hardcoded secrets / eval
            if re.search(r'eval\s*\(', line):
                findings.append({
                    "line": i + 1,
                    "rule": "S307",
                    "severity": "high",
                    "message": "Use of eval() is dangerous and can lead to arbitrary code execution."
                })
                
    elif language.lower() in ["javascript", "js", "typescript", "ts"]:
        for i, line in enumerate(lines):
            # Check for console.log
            if re.search(r'console\.log\s*\(', line):
                findings.append({
                    "line": i + 1,
                    "rule": "no-console",
                    "severity": "low",
                    "message": "Unexpected console statement."
                })
            # Check for eval
            if re.search(r'eval\s*\(', line):
                findings.append({
                    "line": i + 1,
                    "rule": "no-eval",
                    "severity": "high",
                    "message": "eval() can be dangerous."
                })
                
    return findings
