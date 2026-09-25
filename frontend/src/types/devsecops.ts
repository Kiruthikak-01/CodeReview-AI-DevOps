export interface ToolchainItem {
  id: string;
  name: string;
  category: 'STATIC_ANALYSIS' | 'QUALITY_GATE' | 'SECURITY_ANALYSIS' | 'CONTAINER_SECURITY' | 'AUTOMATED_TESTING' | 'CONTAINERIZATION' | 'CI_CD' | 'REGISTRY' | 'OBSERVABILITY';
  role: string;
  status: 'ACTIVE' | 'CONFIGURED' | 'UNAVAILABLE' | 'NOT_CONFIGURED';
  version: string;
  lastExecution: string;
  executionDurationMs: number;
  metrics: Record<string, any>;
  description: string;
}

export interface PipelineStage {
  name: 'SOURCE' | 'BUILD' | 'TEST' | 'QUALITY' | 'SECURITY' | 'CONTAINERIZE' | 'IMAGE SCAN' | 'REGISTRY' | 'DEPLOY' | 'HEALTH CHECK';
  status: 'QUEUED' | 'RUNNING' | 'PASSED' | 'FAILED' | 'SKIPPED';
  duration: string;
  log?: string;
  failureReason?: string;
}

export interface PipelineRun {
  id: string;
  pipelineNumber: number;
  branch: string;
  commitSha: string;
  commitMessage: string;
  author: string;
  status: 'PASSED' | 'FAILED' | 'RUNNING' | 'QUEUED';
  totalDuration: string;
  createdAt: string;
  stages: PipelineStage[];
}

export interface DeploymentContainer {
  name: string;
  status: string;
  port: number;
  health: string;
}

export interface DeploymentHistory {
  release: string;
  environment: string;
  commitSha: string;
  deployedAt: string;
  status: string;
  rollbackEligible: boolean;
}

export interface DeploymentCenterData {
  current: {
    environment: string;
    provider: string;
    host: string;
    version: string;
    commitSha: string;
    imageTag: string;
    status: string;
    uptime: string;
    deployedAt: string;
    containers: DeploymentContainer[];
  };
  history: DeploymentHistory[];
}

export interface SecurityPostureData {
  securityScore: number;
  securityGateStatus: 'PASSED' | 'WARNING' | 'FAILED';
  openFindings: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
  owaspCoverage: Array<{
    category: string;
    status: string;
    rulesChecked?: number;
    findings?: number;
  }>;
  containerScans: Array<{
    target: string;
    scanner: string;
    baseImage: string;
    critical: number;
    high: number;
    medium: number;
    status: string;
  }>;
  secretScanning: {
    status: string;
    scanner: string;
    leaksDetected: number;
    monitoredPatterns: string[];
  };
}

export interface ObservabilityData {
  status: string;
  apiMetrics: {
    requestsPerSecond: number;
    totalRequests: number;
    errorRatePercent: number;
    latency: {
      p50Ms: number;
      p95Ms: number;
      p99Ms: number;
    };
  };
  infrastructure: {
    cpuUtilizationPercent: number;
    memoryUtilizationPercent: number;
    activeDbConnections: number;
    dbQueryLatencyMs: number;
    uptimeSeconds: number;
  };
  prometheus: {
    endpoint: string;
    targets: Array<{ job: string; status: string; scrapeDurationMs: number }>;
  };
  grafana: {
    dashboardUrl: string;
    provisioned: boolean;
  };
}
