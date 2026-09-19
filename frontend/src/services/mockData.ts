import { Review, DashboardStats } from '../types/review';
import { User } from '../types/auth';

export const MOCK_USER: User = {
  id: 'usr-101',
  name: 'DevOps Lead Engineer',
  email: 'developer@codereview.ai',
  role: 'Lead Engineer',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
};

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'rev-9081',
    filename: 'auth_controller.py',
    language: 'python',
    code: `import os
import sqlite3
import hashlib

def login_user(username, password):
    # DANGEROUS: SQL Injection vulnerability!
    conn = sqlite3.connect("database.db")
    cursor = conn.cursor()
    query = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password + "'"
    cursor.execute(query)
    user = cursor.fetchone()
    
    # HARDCODED SECRET
    SECRET_KEY = "super_secret_admin_key_12345"
    
    if not user:
        print("Login failed")
        return None
        
    try:
        data = user[1]
    except:
        # Bare except clause
        pass
        
    return {"status": "success", "key": SECRET_KEY}
`,
    description: 'User authentication service module handling credentials check.',
    score: 54,
    categoryScores: {
      security: 35,
      bugs: 55,
      performance: 75,
      maintainability: 60,
      codeStyle: 50,
    },
    status: 'completed',
    createdAt: '2026-09-19T20:15:00Z',
    totalIssues: 4,
    criticalIssues: 2,
    highIssues: 1,
    mediumIssues: 1,
    lowIssues: 0,
    infoIssues: 0,
    summary: 'Critical security vulnerabilities found in authentication logic including SQL injection and hardcoded API secrets.',
    issues: [
      {
        id: 'iss-1',
        title: 'SQL Injection Vulnerability via String Concatenation',
        severity: 'critical',
        category: 'Security',
        file: 'auth_controller.py',
        line: 9,
        description: 'Constructing SQL queries using string concatenation with un-sanitized user inputs creates severe SQL Injection risks.',
        whyItMatters: 'Attacking payloads can bypass authentication or extract sensitive data from the database.',
        suggestion: 'Use parameterized queries with placeholders (`?` or `%s`).',
        suggestedFixSnippet: `cursor.execute("SELECT * FROM users WHERE username = ? AND password = ?", (username, hashed_password))`
      },
      {
        id: 'iss-2',
        title: 'Hardcoded Secret Key in Source Code',
        severity: 'critical',
        category: 'Security',
        file: 'auth_controller.py',
        line: 14,
        description: 'Sensitive credentials and secret keys must never be committed directly to version control.',
        whyItMatters: 'Hardcoded credentials can be read by anyone with repository read access.',
        suggestion: 'Load secret keys from environment variables (`os.environ.get("SECRET_KEY")`).',
        suggestedFixSnippet: `SECRET_KEY = os.getenv("SECRET_KEY")`
      },
      {
        id: 'iss-3',
        title: 'Bare Exception Handler Suppresses Errors',
        severity: 'high',
        category: 'Maintainability',
        file: 'auth_controller.py',
        line: 23,
        description: 'Catching all exceptions using a bare `except:` hides unexpected runtime crashes.',
        whyItMatters: 'Hides bugs and makes debugging in production difficult.',
        suggestion: 'Catch explicit exception types like `IndexError` or log the traceback.',
        suggestedFixSnippet: `except IndexError as err:\n    logger.error("Failed to parse user tuple: %s", err)`
      },
      {
        id: 'iss-4',
        title: 'Plaintext Password Verification',
        severity: 'medium',
        category: 'Bugs',
        file: 'auth_controller.py',
        line: 9,
        description: 'Comparing passwords directly in plaintext rather than cryptographically salted hashes.',
        whyItMatters: 'Exposes user passwords if database is compromised.',
        suggestion: 'Use bcrypt or Argon2 for password hashing.',
        suggestedFixSnippet: `if bcrypt.checkpw(password.encode('utf-8'), hashed_user_pw):`
      }
    ]
  },
  {
    id: 'rev-9082',
    filename: 'apiClient.ts',
    language: 'typescript',
    code: `export async function fetchData(url: string) {
  const res = await fetch(url);
  const data = await res.json();
  return data;
}
`,
    description: 'Utility API wrapper for remote JSON data fetching.',
    score: 88,
    categoryScores: {
      security: 90,
      bugs: 85,
      performance: 92,
      maintainability: 85,
      codeStyle: 88,
    },
    status: 'completed',
    createdAt: '2026-09-18T14:30:00Z',
    totalIssues: 1,
    criticalIssues: 0,
    highIssues: 0,
    mediumIssues: 1,
    lowIssues: 0,
    infoIssues: 0,
    summary: 'Clean lightweight module with minor missing HTTP error handling.',
    issues: [
      {
        id: 'iss-5',
        title: 'Missing Response Status Check (res.ok)',
        severity: 'medium',
        category: 'Bugs',
        file: 'apiClient.ts',
        line: 2,
        description: 'Calling `res.json()` on 4xx/5xx responses will parse response body instead of throwing an error.',
        whyItMatters: 'Functions may return unexpected error objects instead of failing cleanly.',
        suggestion: 'Check `if (!res.ok) throw new Error(...)` before parsing JSON.',
        suggestedFixSnippet: `if (!res.ok) {\n  throw new Error(\`HTTP error! status: \${res.status}\`);\n}`
      }
    ]
  },
  {
    id: 'rev-9083',
    filename: 'Server.cpp',
    language: 'cpp',
    code: `#include <iostream>
#include <cstring>

void processInput(char* userInput) {
    char buffer[64];
    // Dangerous unsafe string copy!
    strcpy(buffer, userInput);
    std::cout << "Buffer: " << buffer << std::endl;
}
`,
    description: 'C++ low-level socket packet parser handler.',
    score: 42,
    categoryScores: {
      security: 20,
      bugs: 40,
      performance: 80,
      maintainability: 50,
      codeStyle: 60,
    },
    status: 'completed',
    createdAt: '2026-09-17T09:12:00Z',
    totalIssues: 2,
    criticalIssues: 1,
    highIssues: 1,
    mediumIssues: 0,
    lowIssues: 0,
    infoIssues: 0,
    summary: 'Critical buffer overflow vulnerability identified in C++ string parsing.',
    issues: [
      {
        id: 'iss-6',
        title: 'Unbounded Buffer Overflow via strcpy()',
        severity: 'critical',
        category: 'Security',
        file: 'Server.cpp',
        line: 7,
        description: 'Using `strcpy` without checking input string bounds can overwrite stack frames.',
        whyItMatters: 'Enables remote code execution (RCE) via stack corruption.',
        suggestion: 'Use bounds-checked functions like `strncpy` or `std::string`.',
        suggestedFixSnippet: `strncpy(buffer, userInput, sizeof(buffer) - 1);\nbuffer[sizeof(buffer) - 1] = '\\0';`
      }
    ]
  }
];

export const MOCK_DASHBOARD_STATS: DashboardStats = {
  totalReviews: 28,
  criticalIssues: 5,
  highIssues: 8,
  avgQualityScore: 78,
  recentReviews: MOCK_REVIEWS,
};

export const STARTER_CODE_TEMPLATES: Record<string, { filename: string; code: string }> = {
  python: {
    filename: 'vulnerable_demo.py',
    code: `import os
import sqlite3

def authenticate(username, password):
    # SQL Injection risk
    conn = sqlite3.connect("app.db")
    cursor = conn.cursor()
    query = f"SELECT * FROM users WHERE user='{username}' AND pass='{password}'"
    cursor.execute(query)
    
    # Hardcoded credential
    API_KEY = "sk_live_9921498124981294"
    
    try:
        user = cursor.fetchone()
        return user
    except:
        pass
`,
  },
  javascript: {
    filename: 'server.js',
    code: `const express = require('express');
const app = express();

app.get('/user', (req, res) => {
  const id = req.query.id;
  // XSS and Eval danger
  const userData = eval("({ id: " + id + " })");
  res.send("<div>User: " + id + "</div>");
});
`,
  },
  typescript: {
    filename: 'handler.ts',
    code: `export function calculateTotal(items: any[]) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}
`,
  },
  cpp: {
    filename: 'main.cpp',
    code: `#include <iostream>
#include <cstring>

void handleInput(char* input) {
    char buf[32];
    strcpy(buf, input);
}
`,
  },
  go: {
    filename: 'main.go',
    code: `package main

import (
	"fmt"
	"os/exec"
)

func runCommand(userCmd string) {
	// Command Injection
	out, _ := exec.Command("bash", "-c", userCmd).Output()
	fmt.Println(string(out))
}
`,
  },
};
