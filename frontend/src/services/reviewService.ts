import apiClient from './api';
import { Review, SubmissionPayload, DashboardStats, ReviewIssue } from '../types/review';
import { MOCK_REVIEWS, MOCK_DASHBOARD_STATS } from './mockData';

// Local storage key for reviews submitted in offline/mock mode
const LOCAL_REVIEWS_KEY = 'codereview_local_reviews';

function getStoredLocalReviews(): Review[] {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalReview(review: Review): void {
  const existing = getStoredLocalReviews();
  const updated = [review, ...existing];
  localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(updated));
}

export const reviewService = {
  async submitReview(payload: SubmissionPayload): Promise<Review> {
    try {
      const response = await apiClient.post<Review>('/api/reviews', payload);
      return response.data;
    } catch (error) {
      console.warn('Backend /api/reviews unavailable. Running client-side analysis engine fallback.', error);

      // Analyze client code locally to create an instant result for Member 1 UI review
      const issues: ReviewIssue[] = [];
      const code = payload.code || '';
      const lang = payload.language.toLowerCase();

      // Client-side rule check simulation
      if (code.includes('exec(') || code.includes('eval(')) {
        issues.push({
          id: 'client-iss-1',
          title: 'Dangerous Code Execution via eval()/exec()',
          severity: 'critical',
          category: 'Security',
          file: payload.filename,
          line: Math.max(1, code.split('\n').findIndex((l) => l.includes('eval') || l.includes('exec')) + 1),
          description: 'Evaluating dynamically parsed strings allows arbitrary code injection.',
          whyItMatters: 'Malicious user input can execute shell scripts or system commands.',
          suggestion: 'Avoid dynamic string evaluation entirely; use safe JSON parsing or strict dispatch functions.',
          suggestedFixSnippet: '// Use safe parsing:\nconst data = JSON.parse(rawString);'
        });
      }

      if (code.includes("SELECT") && code.includes("+")) {
        issues.push({
          id: 'client-iss-2',
          title: 'Potential SQL Injection in String Query',
          severity: 'critical',
          category: 'Security',
          file: payload.filename,
          line: Math.max(1, code.split('\n').findIndex((l) => l.includes('SELECT')) + 1),
          description: 'Concatenating user inputs into SQL string queries allows parameter tampering.',
          whyItMatters: 'Attackers can bypass security checks or leak database tables.',
          suggestion: 'Use parameterized SQL queries.',
          suggestedFixSnippet: 'cursor.execute("SELECT * FROM users WHERE id = ?", (userId,))'
        });
      }

      if (code.includes('except:') || code.includes('catch (e) {}') || code.includes('catch {}')) {
        issues.push({
          id: 'client-iss-3',
          title: 'Empty/Bare Exception Handling Suppresses Errors',
          severity: 'high',
          category: 'Maintainability',
          file: payload.filename,
          description: 'Swallowing errors without logging or re-throwing makes debugging production issues impossible.',
          suggestion: 'Log the error message or throw a custom domain exception.',
          suggestedFixSnippet: 'catch (err) {\n  console.error("Operation failed:", err);\n  throw err;\n}'
        });
      }

      if (code.includes('strcpy(')) {
        issues.push({
          id: 'client-iss-4',
          title: 'Buffer Overflow Vulnerability via strcpy()',
          severity: 'critical',
          category: 'Security',
          file: payload.filename,
          line: Math.max(1, code.split('\n').findIndex((l) => l.includes('strcpy')) + 1),
          description: '`strcpy` does not enforce memory bounds checks.',
          suggestion: 'Use `strncpy` or std::string.',
          suggestedFixSnippet: 'strncpy(dest, src, sizeof(dest) - 1);'
        });
      }

      // Add a general maintainability issue if function is long
      if (code.split('\n').length > 15) {
        issues.push({
          id: 'client-iss-5',
          title: 'Function Length Exceeds Quality Guidelines',
          severity: 'medium',
          category: 'Maintainability',
          file: payload.filename,
          line: 1,
          description: 'Large monolithic functions increase cyclomatic complexity and reduce testability.',
          suggestion: 'Refactor into smaller modular helper functions.',
        });
      }

      const criticals = issues.filter((i) => i.severity === 'critical').length;
      const highs = issues.filter((i) => i.severity === 'high').length;
      const mediums = issues.filter((i) => i.severity === 'medium').length;
      const lows = issues.filter((i) => i.severity === 'low').length;

      let score = 95 - (criticals * 25 + highs * 15 + mediums * 8 + lows * 3);
      score = Math.max(25, Math.min(100, score));

      const newReview: Review = {
        id: 'rev-' + Math.floor(1000 + Math.random() * 9000),
        filename: payload.filename || 'source_code.' + (lang === 'python' ? 'py' : lang === 'typescript' ? 'ts' : 'js'),
        language: payload.language,
        code: payload.code,
        description: payload.description || 'Automated code review submission',
        score,
        categoryScores: {
          security: Math.max(20, 100 - criticals * 30),
          bugs: Math.max(30, 95 - highs * 20),
          performance: 88,
          maintainability: Math.max(40, 90 - mediums * 15),
          codeStyle: 90,
        },
        status: 'completed',
        createdAt: new Date().toISOString(),
        totalIssues: issues.length,
        criticalIssues: criticals,
        highIssues: highs,
        mediumIssues: mediums,
        lowIssues: lows,
        infoIssues: 0,
        issues,
        summary: issues.length > 0 
          ? `Analysis found ${issues.length} issue(s) including ${criticals} critical vulnerability.`
          : 'Great code! No critical or high severity security vulnerabilities detected.',
      };

      saveLocalReview(newReview);
      return newReview;
    }
  },

  async getReviewById(id: string): Promise<Review> {
    try {
      const response = await apiClient.get<Review>(`/api/reviews/${id}`);
      return response.data;
    } catch (error) {
      console.warn(`Backend GET /api/reviews/${id} unavailable. Checking mock and stored reviews.`, error);
      const local = getStoredLocalReviews();
      const match = local.find((r) => r.id === id) || MOCK_REVIEWS.find((r) => r.id === id);
      if (match) return match;
      // Return default mock if ID not found
      return MOCK_REVIEWS[0];
    }
  },

  async getReviewHistory(): Promise<Review[]> {
    try {
      const response = await apiClient.get<Review[]>('/api/reviews');
      return response.data;
    } catch (error) {
      console.warn('Backend GET /api/reviews unavailable. Using mock history.', error);
      const local = getStoredLocalReviews();
      return [...local, ...MOCK_REVIEWS];
    }
  },

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await apiClient.get<DashboardStats>('/api/dashboard');
      return response.data;
    } catch (error) {
      console.warn('Backend GET /api/dashboard unavailable. Calculating stats from history.', error);
      const local = getStoredLocalReviews();
      const all = [...local, ...MOCK_REVIEWS];
      const totalReviews = all.length;
      const criticalIssues = all.reduce((acc, r) => acc + r.criticalIssues, 0);
      const highIssues = all.reduce((acc, r) => acc + r.highIssues, 0);
      const avgQualityScore = Math.round(all.reduce((acc, r) => acc + r.score, 0) / (totalReviews || 1));

      return {
        totalReviews,
        criticalIssues,
        highIssues,
        avgQualityScore,
        recentReviews: all,
      };
    }
  },
};
