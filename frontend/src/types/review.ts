export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface ReviewIssue {
  id: string;
  title: string;
  severity: Severity;
  category: 'Security' | 'Bugs' | 'Performance' | 'Maintainability' | 'Code Style';
  description: string;
  whyItMatters?: string;
  suggestion: string;
  suggestedFixSnippet?: string;
  file?: string;
  line?: number;
}

export interface CategoryScores {
  security: number;
  bugs: number;
  performance: number;
  maintainability: number;
  codeStyle: number;
}

export interface Review {
  id: string;
  filename: string;
  language: string;
  code: string;
  description?: string;
  score: number;
  categoryScores: CategoryScores;
  status: 'completed' | 'analyzing' | 'failed';
  createdAt: string;
  totalIssues: number;
  criticalIssues: number;
  highIssues: number;
  mediumIssues: number;
  lowIssues: number;
  infoIssues: number;
  issues: ReviewIssue[];
  summary?: string;
}

export interface SubmissionPayload {
  filename: string;
  language: string;
  code: string;
  description?: string;
  projectId?: string;
}

export interface DashboardStats {
  totalReviews: number;
  criticalIssues: number;
  highIssues: number;
  avgQualityScore: number;
  recentReviews: Review[];
}
