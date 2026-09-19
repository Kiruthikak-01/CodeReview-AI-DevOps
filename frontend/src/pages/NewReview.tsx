import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../services/reviewService';
import CodeEditor from '../components/CodeEditor';
import Button from '../components/Button';
import { STARTER_CODE_TEMPLATES } from '../services/mockData';
import { Sparkles, FileCode, Play, AlertCircle, Layers } from 'lucide-react';

export function NewReview() {
  const [language, setLanguage] = useState<string>('python');
  const [filename, setFilename] = useState<string>('auth_service.py');
  const [description, setDescription] = useState<string>('');
  const [code, setCode] = useState<string>(STARTER_CODE_TEMPLATES.python.code);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    const template = STARTER_CODE_TEMPLATES[newLang.toLowerCase()];
    if (template) {
      setFilename(template.filename);
      setCode(template.code);
    } else {
      setFilename(`main.${newLang === 'javascript' ? 'js' : newLang === 'typescript' ? 'ts' : newLang}`);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!code || code.trim().length === 0) {
      setError('Please paste or type source code to analyze.');
      return;
    }

    setIsSubmitting(true);
    try {
      const review = await reviewService.submitReview({
        filename: filename || 'source_code.' + language,
        language,
        code,
        description,
      });

      // Navigate to review result page
      navigate(`/review/${review.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit code for analysis.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            AI & Static Code Scanner
          </span>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">Submit Code for Review</h1>
          <p className="text-xs text-slate-400">
            Paste source code below for real-time security vulnerability detection, linting, and AI refactoring.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Metadata Grid */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* File Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-indigo-400" />
              File Name / Path
            </label>
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="e.g. auth_controller.py"
              required
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          {/* Programming Language Dropdown */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Programming Language
            </label>
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium capitalize"
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="java">Java</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="go">Go</option>
              <option value="php">PHP</option>
            </select>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Module Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. User auth service module"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Monaco Editor Component */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Source Code Editor
            </label>
            <span className="text-[11px] text-slate-500 font-mono">
              Lines: {code.split('\n').length} | Characters: {code.length}
            </span>
          </div>

          <CodeEditor
            code={code}
            onChange={setCode}
            language={language}
            height="460px"
          />
        </div>

        {/* Submission Action Bar */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/dashboard')}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            icon={<Play className="w-4 h-4 fill-current" />}
          >
            Analyze Code
          </Button>
        </div>
      </form>
    </div>
  );
}

export default NewReview;
