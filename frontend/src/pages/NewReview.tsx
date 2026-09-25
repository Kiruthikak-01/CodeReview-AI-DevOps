import { useState, FormEvent, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../services/reviewService';
import CodeEditor from '../components/CodeEditor';
import Button from '../components/Button';
import {
  Code2,
  FileCode,
  Play,
  AlertCircle,
  Upload,
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  FolderGit2,
  GitBranch,
  FileText,
  Terminal,
} from 'lucide-react';

interface CodeTemplate {
  name: string;
  filename: string;
  language: string;
  description: string;
  tags: string[];
  code: string;
}

const WORKSPACE_TEMPLATES: CodeTemplate[] = [
  {
    name: 'Python Security & Injection Test',
    filename: 'auth_service.py',
    language: 'python',
    description: 'Contains dangerous eval(), string-concatenated SQL queries, and bare exceptions.',
    tags: ['OWASP A03', 'Critical', 'Bandit'],
    code: `import os
import sqlite3

def authenticate_user(username, password_raw):
    # SECURITY RISK 1: String concatenated SQL injection
    conn = sqlite3.connect("users.db")
    cursor = conn.cursor()
    query = "SELECT * FROM users WHERE username = '" + username + "' AND password = '" + password_raw + "'"
    cursor.execute(query)
    user = cursor.fetchone()

    # SECURITY RISK 2: Dangerous dynamic code evaluation
    calc_expression = "100 * 2.5"
    discount = eval(calc_expression)

    # CODE SMELL: Unstructured stdout print in production
    print("User authenticated successfully: " + str(user))
    return user

def process_payment(payload):
    try:
        # BARE EXCEPTION: Silently swallows critical runtime failures
        gateway_call(payload)
    except:
        pass
`,
  },
  {
    name: 'TypeScript Async Pipeline Smell',
    filename: 'telemetry_sink.ts',
    language: 'typescript',
    description: 'Contains empty catch block, console leaks, and unhandled promise rejections.',
    tags: ['ESLint', 'Maintainability'],
    code: `import { Request, Response } from 'express';

export async function handleTelemetry(req: Request, res: Response) {
  try {
    const rawPayload = req.body;
    console.log("Telemetry payload received:", rawPayload);
    
    // EMPTY CATCH BLOCK: Swallows critical pipeline failures
    await dispatchToAnalytics(rawPayload);
  } catch () {
    // Suppresses runtime error without logging or telemetry
  }

  res.status(200).json({ status: "processed" });
}

async function dispatchToAnalytics(data: any): Promise<void> {
  if (!data) throw new Error("Invalid payload");
}
`,
  },
  {
    name: 'C/C++ Memory Boundary Vulnerability',
    filename: 'packet_parser.c',
    language: 'c',
    description: 'Unbounded strcpy buffer copy prone to stack smashing.',
    tags: ['Buffer Overflow', 'CWE-120'],
    code: `#include <stdio.h>
#include <string.h>

void parse_packet(char *user_input) {
    char local_buffer[64];
    
    // CRITICAL: Unchecked memory copy vulnerable to buffer overflow
    strcpy(local_buffer, user_input);
    printf("Processed packet: %s\\n", local_buffer);
}

int main(int argc, char *argv[]) {
    if (argc > 1) {
        parse_packet(argv[1]);
    }
    return 0;
}
`,
  },
  {
    name: 'Clean Reference Implementation',
    filename: 'clean_service.py',
    language: 'python',
    description: 'Parameterized queries, structured logging, safe type casting, 100% Quality Gate pass.',
    tags: ['Clean Code', 'Quality Gate: PASS'],
    code: `import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

class UserService:
    def __init__(self, db_client):
        self.db = db_client

    def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Safe parameterized database lookup."""
        try:
            query = "SELECT id, email, role FROM users WHERE id = :user_id"
            result = self.db.execute(query, {"user_id": user_id})
            return result.fetchone()
        except Exception as err:
            logger.error("Failed to query user %s: %s", user_id, err, exc_info=True)
            raise
`,
  },
];

const ANALYSIS_PIPELINE_STAGES = [
  'Source Ingestion & AST Parsing',
  'Syntax Validation',
  'Static Analysis (Ruff / ESLint)',
  'Security Assessment (Semgrep / OWASP)',
  'Dependency & Bounds Evaluation',
  'AI Review (LLM Interpretation)',
  'Quality Gate Scoring',
  'Finding Normalization',
  'Telemetry & Report Generation',
];

export function NewReview() {
  const [selectedTemplate, setSelectedTemplate] = useState<number>(0);
  const [language, setLanguage] = useState<string>(WORKSPACE_TEMPLATES[0].language);
  const [filename, setFilename] = useState<string>(WORKSPACE_TEMPLATES[0].filename);
  const [code, setCode] = useState<string>(WORKSPACE_TEMPLATES[0].code);
  const [description, setDescription] = useState<string>('Standard security and quality verification');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [currentStageIndex, setCurrentStageIndex] = useState<number>(-1);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleSelectTemplate = (index: number) => {
    setSelectedTemplate(index);
    const tmpl = WORKSPACE_TEMPLATES[index];
    setLanguage(tmpl.language);
    setFilename(tmpl.filename);
    setCode(tmpl.code);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFilename(file.name);
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'py') setLanguage('python');
    else if (ext === 'js') setLanguage('javascript');
    else if (ext === 'ts' || ext === 'tsx') setLanguage('typescript');
    else if (ext === 'go') setLanguage('go');
    else if (ext === 'c' || ext === 'cpp') setLanguage('c');
    else if (ext === 'sql') setLanguage('sql');

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) setCode(content);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!code || code.trim().length === 0) {
      setError('Source code cannot be empty. Please enter or upload source code.');
      return;
    }

    setIsSubmitting(true);
    setCurrentStageIndex(0);

    // Simulate multi-stage visual progression representing backend steps
    const interval = setInterval(() => {
      setCurrentStageIndex((prev) => {
        if (prev < ANALYSIS_PIPELINE_STAGES.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 280);

    try {
      const review = await reviewService.submitReview({
        filename: filename || 'source_code.' + language,
        language,
        code,
        description,
      });

      clearInterval(interval);
      setCurrentStageIndex(ANALYSIS_PIPELINE_STAGES.length);

      // Brief delay to display complete pipeline confirmation
      setTimeout(() => {
        navigate(`/review/${review.id}`);
      }, 400);
    } catch (err: any) {
      clearInterval(interval);
      setIsSubmitting(false);
      setError(
        err.response?.data?.detail ||
          'Analysis execution failed. Review the execution logs for diagnostic details.'
      );
    }
  };

  const lineCount = code.split('\n').length;
  const charCount = code.length;

  return (
    <div className="space-y-5">
      {/* Top Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1f2b46]">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 uppercase tracking-wider">
              <Terminal className="w-3 h-3" />
              DevSecOps Studio
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Branch: main • AST Analysis Engine v1.4
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-100 tracking-tight mt-1">
            Analysis Workspace
          </h1>
          <p className="text-xs text-slate-400">
            Submit, inspect, and evaluate source code through the multi-stage DevSecOps static analysis and AI review pipeline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".py,.js,.ts,.tsx,.go,.c,.cpp,.sql,.java,.rs"
          />
          <Button
            variant="secondary"
            size="sm"
            icon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload Source File
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <div>
            <div className="font-bold">Analysis Execution Error</div>
            <div className="text-[11px] text-rose-300/80">{error}</div>
          </div>
        </div>
      )}

      {/* 3-Column Analysis Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Explorer & Templates (3 Cols) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="dev-card p-3 space-y-2">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#1f2b46]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5 text-sky-400" />
                Security Test Suites
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Presets</span>
            </div>

            <div className="space-y-1.5">
              {WORKSPACE_TEMPLATES.map((tmpl, idx) => (
                <button
                  key={tmpl.name}
                  type="button"
                  onClick={() => handleSelectTemplate(idx)}
                  className={`w-full text-left p-2.5 rounded-md border transition-all text-xs cursor-pointer ${
                    selectedTemplate === idx
                      ? 'bg-[#182238] border-sky-500/50 text-sky-300 shadow-sm'
                      : 'bg-[#0e1422] border-[#1f2b46] text-slate-300 hover:border-[#2c3c61]'
                  }`}
                >
                  <div className="font-semibold text-slate-200 truncate">{tmpl.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">{tmpl.filename}</div>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {tmpl.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] px-1 py-0.2 rounded bg-black/40 text-slate-300 border border-[#1f2b46]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Metadata Inputs */}
          <div className="dev-card p-3 space-y-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block pb-1 border-b border-[#1f2b46]">
              Artifact Metadata
            </span>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">File Name / Path</label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#0e1422] border border-[#1f2b46] rounded text-xs text-slate-200 font-mono focus:border-sky-500 focus:outline-none"
                placeholder="e.g. auth_controller.py"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">Language Grammar</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#0e1422] border border-[#1f2b46] rounded text-xs text-slate-200 font-mono focus:border-sky-500 focus:outline-none"
              >
                <option value="python">Python 3.12 (Ruff / Bandit)</option>
                <option value="typescript">TypeScript 5.3 (ESLint)</option>
                <option value="javascript">JavaScript ESNext</option>
                <option value="c">C / C++ (Buffer Check)</option>
                <option value="go">Go 1.22</option>
                <option value="sql">SQL / DDL Query</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400">Review Objective</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-2.5 py-1.5 bg-[#0e1422] border border-[#1f2b46] rounded text-xs text-slate-200 focus:border-sky-500 focus:outline-none resize-none"
                placeholder="Specific instructions or security considerations..."
              />
            </div>
          </div>
        </div>

        {/* Center Column: Monaco-Style Editor (6 Cols) */}
        <div className="lg:col-span-6 space-y-2">
          <div className="dev-card overflow-hidden border border-[#1f2b46]">
            {/* Editor Toolbar */}
            <div className="bg-[#0e1422] px-3 py-2 border-b border-[#1f2b46] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-mono font-bold text-slate-200">{filename}</span>
                <span className="text-[10px] text-slate-400 font-mono uppercase bg-[#131b2e] px-1.5 py-0.5 rounded border border-[#1f2b46]">
                  {language}
                </span>
              </div>

              <div className="text-[10px] text-slate-400 font-mono flex items-center gap-3">
                <span>{lineCount} lines</span>
                <span>{charCount} chars</span>
              </div>
            </div>

            {/* Monaco-style Code Component */}
            <div className="min-h-[460px] bg-[#0b0f17]">
              <CodeEditor
                value={code}
                onChange={setCode}
                language={language}
                height="460px"
              />
            </div>

            {/* Editor Footer Action Bar */}
            <div className="bg-[#0e1422] p-3 border-t border-[#1f2b46] flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">
                Ready for automated DevSecOps validation
              </span>

              <Button
                variant="primary"
                size="md"
                icon={<Play className="w-4 h-4" />}
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Analyzing Source Code...' : 'Initiate Analysis'}
              </Button>
            </div>
          </div>
        </div>

        {/* Right Column: Processing Sequence & Realtime Telemetry (3 Cols) */}
        <div className="lg:col-span-3 space-y-3">
          <div className="dev-card p-3 space-y-3">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#1f2b46]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                Execution Pipeline
              </span>
              <span
                className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  isSubmitting
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {isSubmitting ? 'PROCESSING' : 'STANDBY'}
              </span>
            </div>

            {/* 9-Stage Sequence */}
            <div className="space-y-1.5">
              {ANALYSIS_PIPELINE_STAGES.map((stage, idx) => {
                const isPassed = currentStageIndex > idx;
                const isCurrent = currentStageIndex === idx && isSubmitting;

                return (
                  <div
                    key={stage}
                    className={`p-2 rounded text-[11px] font-mono flex items-center justify-between transition-colors border ${
                      isPassed
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                        : isCurrent
                        ? 'bg-sky-950/30 border-sky-500/40 text-sky-300 font-semibold'
                        : 'bg-[#0e1422] border-[#1f2b46]/60 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-[10px] text-slate-400 w-4 font-bold">{idx + 1}.</span>
                      <span className="truncate">{stage}</span>
                    </div>

                    <div className="shrink-0">
                      {isPassed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : isCurrent ? (
                        <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                      ) : (
                        <span className="text-[9px] text-slate-400 font-mono">READY</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integrated Toolchain Checklist */}
          <div className="dev-card p-3 space-y-2 text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block pb-1 border-b border-[#1f2b46]">
              Active Analyzers
            </span>
            <div className="space-y-1 font-mono text-[10px] text-slate-400">
              <div className="flex justify-between">
                <span>Ruff / Bandit:</span>
                <span className="text-emerald-400">ENFORCED</span>
              </div>
              <div className="flex justify-between">
                <span>Semgrep SAST:</span>
                <span className="text-emerald-400">OWASP TOP 10</span>
              </div>
              <div className="flex justify-between">
                <span>AI Review Engine:</span>
                <span className="text-sky-400">READY</span>
              </div>
              <div className="flex justify-between">
                <span>Quality Gate:</span>
                <span className="text-emerald-400">STRICT</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewReview;
