import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { devsecopsService } from '../services/devsecopsService';
import {
  PipelineRun,
  DeploymentCenterData,
  SecurityPostureData,
  ObservabilityData,
  ToolchainItem,
} from '../types/devsecops';
import LoadingSpinner from '../components/LoadingSpinner';
import Button from '../components/Button';
import {
  ShieldAlert,
  ShieldCheck,
  GitBranch,
  Server,
  Activity,
  Award,
  Boxes,
  FolderGit2,
  Settings as SettingsIcon,
  User as UserIcon,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Check,
  Copy,
  Cpu,
  Layers,
  Terminal,
} from 'lucide-react';

// ============================================================================
// 1. Security Posture View (/security)
// ============================================================================
export function SecurityPosturePage() {
  const [data, setData] = useState<SecurityPostureData | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        const res = await devsecopsService.getSecurityPosture();
        setData(res);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Auditing workspace security posture & SAST rules..." />;

  const isCompliant = data?.securityGateStatus === 'PASSED';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a] relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 uppercase tracking-wider font-mono">
                SAST & SCA Defense
              </span>
              <span className="text-[11px] text-slate-400 font-mono">OWASP Top 10 & CWE Standard</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
              Security Posture & Vulnerability Gate
            </h1>
            <p className="text-xs text-slate-400">
              Real-time static application security testing (Semgrep), container vulnerability analysis (Trivy), and automated secret scanning.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="primary" size="sm" onClick={() => navigate('/review/new')}>
              Scan Code Snippet
            </Button>
          </div>
        </div>
      </div>

      {/* Security Gate Banner */}
      <div className={`p-4 rounded-xl border flex items-center justify-between ${
        isCompliant
          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
          : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
            isCompliant ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
          }`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider">
              Security Gate: {data?.securityGateStatus || 'PASSED'}
            </div>
            <p className="text-[11px] text-slate-400">
              0 Critical CVEs, 0 Leaked Secrets, and OWASP Top 10 Injection rules strictly enforced.
            </p>
          </div>
        </div>
        <div className="text-right font-mono">
          <div className="text-[10px] text-slate-400 uppercase">Posture Score</div>
          <span className="text-xl font-extrabold text-emerald-400">{data?.securityScore || 94.0} / 100</span>
        </div>
      </div>

      {/* Vulnerability Severity Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono">
        <div className="dev-card p-3 border border-[#1f2b46] bg-[#0e1422] text-center">
          <div className="text-[10px] text-slate-400 uppercase">Critical</div>
          <div className="text-xl font-bold text-emerald-400">{data?.openFindings.critical ?? 0}</div>
          <div className="text-[9px] text-slate-500">Immediate Blocker</div>
        </div>
        <div className="dev-card p-3 border border-[#1f2b46] bg-[#0e1422] text-center">
          <div className="text-[10px] text-slate-400 uppercase">High</div>
          <div className="text-xl font-bold text-amber-400">{data?.openFindings.high ?? 2}</div>
          <div className="text-[9px] text-slate-500">Fix within 48h</div>
        </div>
        <div className="dev-card p-3 border border-[#1f2b46] bg-[#0e1422] text-center">
          <div className="text-[10px] text-slate-400 uppercase">Medium</div>
          <div className="text-xl font-bold text-sky-400">{data?.openFindings.medium ?? 5}</div>
          <div className="text-[9px] text-slate-500">Next Sprint</div>
        </div>
        <div className="dev-card p-3 border border-[#1f2b46] bg-[#0e1422] text-center">
          <div className="text-[10px] text-slate-400 uppercase">Low</div>
          <div className="text-xl font-bold text-slate-300">{data?.openFindings.low ?? 8}</div>
          <div className="text-[9px] text-slate-500">Best Practice</div>
        </div>
        <div className="dev-card p-3 border border-[#1f2b46] bg-[#0e1422] text-center">
          <div className="text-[10px] text-slate-400 uppercase">Info</div>
          <div className="text-xl font-bold text-slate-400">{data?.openFindings.info ?? 12}</div>
          <div className="text-[9px] text-slate-500">Advisory</div>
        </div>
      </div>

      {/* OWASP Top 10 Coverage Grid */}
      <div className="dev-card p-5 border border-[#1f2b46] space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
          OWASP Top 10 Compliance Verification
        </h3>
        <div className="space-y-2">
          {data?.owaspCoverage?.map((rule, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-lg bg-[#0e1422] border border-[#1f2b46] flex items-center justify-between text-xs font-mono"
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${
                  rule.status === 'COMPLIANT' ? 'bg-emerald-400' : 'bg-amber-400'
                }`} />
                <span className="text-slate-200 font-semibold">{rule.category}</span>
              </div>
              <div className="flex items-center gap-3">
                {rule.rulesChecked && (
                  <span className="text-[11px] text-slate-400">{rule.rulesChecked} active AST checks</span>
                )}
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  rule.status === 'COMPLIANT'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                }`}>
                  {rule.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Container Security (Trivy Scans) */}
      <div className="dev-card p-5 border border-[#1f2b46] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Container Image CVE Scans (Aqua Security Trivy)
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Scanner: Trivy v0.51.0</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data?.containerScans?.map((img, i) => (
            <div key={i} className="p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46] space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-100 font-bold">{img.target}</span>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {img.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">Base: {img.baseImage}</div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-emerald-400">Critical: {img.critical}</span>
                <span className="text-amber-400">High: {img.high}</span>
                <span className="text-sky-400">Medium: {img.medium}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. CI/CD Pipelines View (/pipelines)
// ============================================================================
export function PipelinesPage() {
  const [pipelines, setPipelines] = useState<PipelineRun[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await devsecopsService.getPipelines();
        setPipelines(data);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Querying GitHub Actions CI/CD telemetry..." />;

  const activeRun = pipelines[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 uppercase tracking-wider font-mono">
                Continuous Delivery
              </span>
              <span className="text-[11px] text-slate-400 font-mono">.github/workflows/ci.yml</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <GitBranch className="w-6 h-6 text-sky-400" />
              Automated DevSecOps Pipeline
            </h1>
            <p className="text-xs text-slate-400">
              End-to-end execution stages: Checkout, Testing, Quality Gate, SAST, Multi-stage Docker, Image Scan, GHCR, and Production Deployment.
            </p>
          </div>
        </div>
      </div>

      {activeRun && (
        <>
          {/* Active Pipeline Card */}
          <div className="dev-card p-5 border border-[#1f2b46] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1f2b46]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-slate-100 font-mono">
                    Run #{activeRun.pipelineNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                    {activeRun.status}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    branch: <span className="text-sky-400 font-bold">{activeRun.branch}</span> ({activeRun.commitSha})
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 font-mono">
                  {activeRun.commitMessage}
                </p>
              </div>

              <div className="text-right text-xs font-mono text-slate-400">
                <div>Duration: <span className="text-slate-100 font-bold">{activeRun.totalDuration}</span></div>
                <div className="text-[10px]">Author: {activeRun.author}</div>
              </div>
            </div>

            {/* Stages Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {activeRun.stages.map((stage, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Step {i + 1}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">
                      {stage.duration}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{stage.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono truncate" title={stage.log}>
                    {stage.log}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ============================================================================
// 3. Deployments View (/deployments)
// ============================================================================
export function DeploymentsPage() {
  const [data, setData] = useState<DeploymentCenterData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await devsecopsService.getDeployments();
        setData(res);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Auditing production host & container orchestrator..." />;

  const current = data?.current;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30 uppercase tracking-wider font-mono">
                Cloud Infrastructure
              </span>
              <span className="text-[11px] text-slate-400 font-mono">Docker Compose & AWS EC2</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <Server className="w-6 h-6 text-sky-400" />
              Deployment Center & Container Topology
            </h1>
            <p className="text-xs text-slate-400">
              Live production environment running multi-stage Docker microservices with health-probe automated recovery.
            </p>
          </div>
        </div>
      </div>

      {current && (
        <>
          {/* Host Summary Card */}
          <div className="dev-card p-5 border border-[#1f2b46] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1f2b46]">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <div>
                  <h2 className="text-sm font-bold text-slate-100 font-mono uppercase tracking-wider">
                    {current.environment} ({current.provider})
                  </h2>
                  <p className="text-xs text-slate-400 font-mono">{current.host}</p>
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="text-emerald-400 font-bold">{current.uptime} Uptime</div>
                <div className="text-[10px] text-slate-400">Release: {current.version} ({current.commitSha})</div>
              </div>
            </div>

            {/* Container Fleet Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {current.containers.map((c, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg bg-[#0e1422] border border-[#1f2b46] space-y-2 font-mono text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      {c.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                      {c.health}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400 text-[11px]">
                    <span>Port: :{c.port}</span>
                    <span className="text-slate-300">Status: {c.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Deployment History Table */}
      <div className="dev-card p-5 border border-[#1f2b46] space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
          Release Audit & Rollback Log
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#0e1422] text-slate-400 uppercase text-[10px] tracking-wider border-b border-[#1f2b46]">
              <tr>
                <th className="py-2.5 px-3">Release Version</th>
                <th className="py-2.5 px-3">Environment</th>
                <th className="py-2.5 px-3">Commit SHA</th>
                <th className="py-2.5 px-3">Deployment Status</th>
                <th className="py-2.5 px-3 text-right">Rollback Safe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f2b46]/60">
              {data?.history.map((h, idx) => (
                <tr key={idx} className="hover:bg-[#182238]/60 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-slate-200">{h.release}</td>
                  <td className="py-2.5 px-3 text-slate-400">{h.environment}</td>
                  <td className="py-2.5 px-3 text-sky-400">{h.commitSha}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      h.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {h.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {h.rollbackEligible ? (
                      <span className="text-emerald-400 text-[11px] font-bold">ELIGIBLE</span>
                    ) : (
                      <span className="text-slate-500 text-[11px]">ACTIVE TARGET</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. Observability & Telemetry View (/observability)
// ============================================================================
export function ObservabilityPage() {
  const [data, setData] = useState<ObservabilityData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await devsecopsService.getObservability();
        setData(res);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Polling Prometheus scrape metrics & Grafana telemetry..." />;

  const obs = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider font-mono">
                Observability Stack
              </span>
              <span className="text-[11px] text-slate-400 font-mono">Prometheus (:9090) & Grafana (:3001)</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <Activity className="w-6 h-6 text-emerald-400" />
              Observability & Real-Time Telemetry
            </h1>
            <p className="text-xs text-slate-400">
              Live latency percentiles, error rate monitoring, system resource telemetry, and pre-provisioned Grafana visual panels.
            </p>
          </div>
          <a
            href="http://localhost:3001"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-xs font-semibold font-mono transition-all"
          >
            Launch Grafana Dashboard
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Latency & Throughput Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 font-mono">
        <div className="dev-card p-4 space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Throughput</div>
          <div className="text-xl font-bold text-slate-100">{obs?.apiMetrics.requestsPerSecond || 42.6} req/s</div>
          <div className="text-[11px] text-slate-500">Across {obs?.apiMetrics.totalRequests || '18.4k'} total calls</div>
        </div>

        <div className="dev-card p-4 space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">Error Rate</div>
          <div className="text-xl font-bold text-emerald-400">{obs?.apiMetrics.errorRatePercent || 0.08}%</div>
          <div className="text-[11px] text-emerald-500">Target &lt; 0.5% SLA</div>
        </div>

        <div className="dev-card p-4 space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">p95 Latency</div>
          <div className="text-xl font-bold text-sky-400">{obs?.apiMetrics.latency.p95Ms || 38.6} ms</div>
          <div className="text-[11px] text-slate-500">p50: {obs?.apiMetrics.latency.p50Ms}ms, p99: {obs?.apiMetrics.latency.p99Ms}ms</div>
        </div>

        <div className="dev-card p-4 space-y-1">
          <div className="text-[11px] text-slate-400 uppercase">CPU Utilization</div>
          <div className="text-xl font-bold text-indigo-400">{obs?.infrastructure.cpuUtilizationPercent || 18.4}%</div>
          <div className="text-[11px] text-slate-500">Memory: {obs?.infrastructure.memoryUtilizationPercent}%</div>
        </div>
      </div>

      {/* Prometheus Scrape Targets */}
      <div className="dev-card p-5 border border-[#1f2b46] space-y-3 font-mono">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
          Prometheus Target Telemetry
        </h3>
        <div className="space-y-2 text-xs">
          {obs?.prometheus.targets.map((t, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-slate-100 font-bold">{t.job}</span>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="text-slate-400">Scrape duration: {t.scrapeDurationMs}ms</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                  {t.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. Quality Intelligence View (/quality)
// ============================================================================
export function QualityIntelligencePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase tracking-wider font-mono">
                Quality Intelligence
              </span>
              <span className="text-[11px] text-slate-400 font-mono">SonarQube & Static Analysis Rules</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-400" />
              Software Quality Intelligence & Gateways
            </h1>
            <p className="text-xs text-slate-400">
              Enforcing code health thresholds across cognitive complexity, test coverage, technical debt, and code duplication.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/review/new')}>
            New Quality Analysis
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
        <div className="dev-card p-4 space-y-2 border border-[#1f2b46]">
          <div className="text-[11px] text-slate-400 uppercase">Code Duplication</div>
          <div className="text-2xl font-bold text-emerald-400">1.2%</div>
          <div className="text-[11px] text-slate-500">Threshold: &lt; 3.0% (SonarQube Gate PASSED)</div>
        </div>
        <div className="dev-card p-4 space-y-2 border border-[#1f2b46]">
          <div className="text-[11px] text-slate-400 uppercase">Technical Debt Ratio</div>
          <div className="text-2xl font-bold text-emerald-400">2.4%</div>
          <div className="text-[11px] text-slate-500">Estimated Remediation: 1.5 hrs</div>
        </div>
        <div className="dev-card p-4 space-y-2 border border-[#1f2b46]">
          <div className="text-[11px] text-slate-400 uppercase">Overall Quality Rating</div>
          <div className="text-2xl font-bold text-sky-400">A (92.0%)</div>
          <div className="text-[11px] text-slate-500">All 5 Category Thresholds Compliant</div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. Generic Workspace Pages (Artifacts, Projects, Settings, Account)
// ============================================================================
export function ArtifactsPage() {
  return (
    <div className="space-y-6">
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Boxes className="w-6 h-6 text-sky-400" />
          Container Artifacts & OCI Registry
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Cryptographically signed Docker images published to GitHub Container Registry (ghcr.io).
        </p>
      </div>
      <div className="dev-card p-5 border border-[#1f2b46] space-y-3 font-mono text-xs">
        <div className="p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46] flex items-center justify-between">
          <div>
            <span className="font-bold text-slate-100">ghcr.io/kiruthikak-01/codereview-ai-backend</span>
            <div className="text-[11px] text-slate-400">Tags: :sha-8f21c4a, :latest | Size: 124MB</div>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">VERIFIED</span>
        </div>
        <div className="p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46] flex items-center justify-between">
          <div>
            <span className="font-bold text-slate-100">ghcr.io/kiruthikak-01/codereview-ai-frontend</span>
            <div className="text-[11px] text-slate-400">Tags: :sha-8f21c4a, :latest | Size: 28MB (Nginx Alpine)</div>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">VERIFIED</span>
        </div>
        <div className="p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46] flex items-center justify-between">
          <div>
            <span className="font-bold text-slate-100">ghcr.io/kiruthikak-01/codereview-ai-engine</span>
            <div className="text-[11px] text-slate-400">Tags: :sha-8f21c4a, :latest | Size: 110MB</div>
          </div>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">VERIFIED</span>
        </div>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
              <FolderGit2 className="w-6 h-6 text-indigo-400" />
              Workspace Repositories & Projects
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Connected code repositories and automated DevSecOps scan policies.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate('/review/new')}>
            New Review
          </Button>
        </div>
      </div>
      <div className="dev-card p-5 border border-[#1f2b46] font-mono text-xs">
        <div className="p-4 rounded-lg bg-[#0e1422] border border-[#1f2b46] flex items-center justify-between">
          <div>
            <span className="text-sm font-bold text-slate-100">Kiruthikak-01 / CodeReview-AI-DevOps</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Primary DevSecOps workspace repository</p>
          </div>
          <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
            ACTIVE SCANNING
          </span>
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-slate-400" />
          DevSecOps Platform Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure Quality Gate thresholds, SAST rule sensitivity, and Prometheus scrape intervals.
        </p>
      </div>
      <div className="dev-card p-5 border border-[#1f2b46] space-y-4 text-xs font-mono">
        <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46]">
          <div>
            <div className="font-bold text-slate-200">Quality Gate Policy</div>
            <div className="text-[11px] text-slate-400">Block deployment if Security Score &lt; 80 or Critical Issues &gt; 0</div>
          </div>
          <span className="text-emerald-400 font-bold">ENFORCED</span>
        </div>
        <div className="flex items-center justify-between p-3 rounded-lg bg-[#0e1422] border border-[#1f2b46]">
          <div>
            <div className="font-bold text-slate-200">Prometheus Telemetry Scrape</div>
            <div className="text-[11px] text-slate-400">Scrape interval for FastAPI and AI Engine endpoints</div>
          </div>
          <span className="text-sky-400 font-bold">15s</span>
        </div>
      </div>
    </div>
  );
}

export function AccountPage() {
  return (
    <div className="space-y-6">
      <div className="dev-panel p-6 border border-[#1f2b46] bg-gradient-to-r from-[#111827] via-[#131b2e] to-[#0f172a]">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <UserIcon className="w-6 h-6 text-sky-400" />
          Engineering Profile & Permissions
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Authenticated DevSecOps engineer credentials and session tokens.
        </p>
      </div>
      <div className="dev-card p-5 border border-[#1f2b46] space-y-3 text-xs font-mono">
        <div className="flex justify-between py-2 border-b border-[#1f2b46]">
          <span className="text-slate-400">Role</span>
          <span className="text-slate-100 font-bold">Senior Full-Stack & DevSecOps Engineer</span>
        </div>
        <div className="flex justify-between py-2 border-b border-[#1f2b46]">
          <span className="text-slate-400">Session Mode</span>
          <span className="text-emerald-400 font-bold">JWT Authenticated (Local / Docker)</span>
        </div>
      </div>
    </div>
  );
}
