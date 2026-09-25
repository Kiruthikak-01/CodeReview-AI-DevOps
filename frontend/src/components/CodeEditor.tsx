import Editor, { OnMount } from '@monaco-editor/react';
import { STARTER_CODE_TEMPLATES } from '../services/mockData';
import { Code2, Play } from 'lucide-react';

interface CodeEditorProps {
  code?: string;
  value?: string;
  onChange: (value: string) => void;
  language: string;
  height?: string;
  readOnly?: boolean;
}

export function CodeEditor({
  code,
  value,
  onChange,
  language,
  height = '420px',
  readOnly = false,
}: CodeEditorProps) {
  const currentCode = code !== undefined ? code : (value || '');
  const handleEditorMount: OnMount = (editor) => {
    editor.focus();
  };

  const getMonacoLanguage = (lang: string) => {
    const map: Record<string, string> = {
      python: 'python',
      javascript: 'javascript',
      typescript: 'typescript',
      java: 'java',
      c: 'cpp',
      cpp: 'cpp',
      go: 'go',
      php: 'php',
    };
    return map[lang.toLowerCase()] || 'python';
  };

  const loadStarterTemplate = () => {
    const template = STARTER_CODE_TEMPLATES[language.toLowerCase()];
    if (template) {
      onChange(template.code);
    }
  };

  return (
    <div className="flex flex-col border border-slate-800 rounded-xl overflow-hidden glass-panel">
      {/* Editor Header Bar */}
      <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-300 capitalize font-mono">
            {language} Source Editor
          </span>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={loadStarterTemplate}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 bg-indigo-500/10 hover:bg-indigo-500/20 px-2.5 py-1 rounded border border-indigo-500/20 transition-all cursor-pointer"
          >
            <Play className="w-3 h-3" />
            Load Sample Vulnerable Code
          </button>
        )}
      </div>

      {/* Monaco Container */}
      <div className="relative w-full" style={{ height }}>
        <Editor
          height="100%"
          language={getMonacoLanguage(language)}
          value={currentCode}
          theme="vs-dark"
          onChange={(value) => onChange(value || '')}
          onMount={handleEditorMount}
          options={{
            readOnly,
            fontSize: 13,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            roundedSelection: true,
            automaticLayout: true,
            tabSize: 2,
            fontFamily: 'JetBrains Mono, monospace',
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
}

export default CodeEditor;
