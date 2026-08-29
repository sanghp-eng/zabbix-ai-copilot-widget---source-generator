export type SeverityLevel = 'DISASTER' | 'HIGH' | 'AVERAGE' | 'WARNING' | 'INFORMATION' | 'NOT_CLASSIFIED';

export interface ZabbixProblem {
  id: string;
  host: string;
  hostId: string;
  ip: string;
  name: string;
  severity: SeverityLevel;
  duration: string;
  value: string;
  expression: string;
  acknowledged: boolean;
  ackMessage?: string;
  time: string;
  tags: { tag: string; value: string }[];
}

export interface ZabbixHost {
  id: string;
  name: string;
  ip: string;
  status: 'available' | 'unreachable' | 'warning';
  cpuUtil: number;
  memoryUtil: number;
  diskUtil: number;
  uptime: string;
  interfaces: string[];
  os: string;
  group: string;
}

export interface RagCitation {
  id: string;
  title: string;
  source: string;
  score: number;
  snippet: string;
  datasetName?: string;
}

export interface RagConfig {
  enabled: boolean;
  providerType: 'custom_rest' | 'dify' | 'fastgpt' | 'qdrant' | 'elasticsearch' | 'milvus';
  endpoint: string;
  apiKey: string;
  datasetId: string;
  topK: number;
  minScore: number;
  hybridSearch: boolean;
  activeDatasets: Array<{ id: string; name: string; docCount: number; enabled: boolean }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  problemContext?: ZabbixProblem;
  suggestedCommands?: string[];
  ragCitations?: RagCitation[];
  zabbixApiAction?: {
    method: string;
    status: 'pending' | 'success' | 'failed';
    output?: string;
    params?: any;
  };
  mcpAction?: {
    tool: string;
    status: 'pending' | 'success' | 'failed';
    output?: string;
  };
}

export type ZabbixAuthType = 'token' | 'userpass';

export interface ZabbixApiMethodConfig {
  name: string;
  category: 'problems' | 'hosts' | 'items' | 'events' | 'scripts' | 'system';
  description: string;
  enabled: boolean;
  permission: 'read' | 'write' | 'execute';
}

export interface ZabbixApiConfig {
  enabled: boolean;
  url: string;
  authType: ZabbixAuthType;
  apiToken: string;
  username: string;
  password: string;
  serverVersion: string;
  connectionStatus: 'connected' | 'disconnected' | 'testing' | 'error';
  lastSyncTime: string | null;
  lastError: string | null;
  latencyMs: number;
  autoSync: boolean;
  syncIntervalSeconds: number;
  sslVerify: boolean;
  timeoutSeconds: number;
  activeFilterGroup: string;
  availableMethods: ZabbixApiMethodConfig[];
}

export interface McpToolConfig {
  name: string;
  enabled: boolean;
  description: string;
}

export interface McpServerConfig {
  serverUrl: string;
  protocol: 'sse' | 'stdio' | 'websocket';
  authToken: string;
  timeoutSeconds: number;
  autoApproveReadOnly: boolean;
  activeTools: McpToolConfig[];
}

export interface WidgetConfig {
  provider: 'gemini' | 'openai' | 'claude' | 'ollama';
  model: string;
  endpoint: string;
  enableDirectApi: boolean;
  zabbixApi: ZabbixApiConfig;
  enableMcp: boolean;
  mcpServer: McpServerConfig;
  enableRag: boolean;
  ragConfig: RagConfig;
  autoAnalyzeHighSeverity: boolean;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  contextWindow: number;
}

export interface ModuleFile {
  filename: string;
  description: string;
  language: string;
  content: string;
}

export type ReportType = 
  | 'sla_health' 
  | 'incidents_rca' 
  | 'avaya_telephony' 
  | 'ai_copilot_audit' 
  | 'executive_summary';

export interface ReportFilter {
  reportType: ReportType;
  timeRange: '24h' | '7d' | '30d' | 'custom';
  hostGroup: string;
  minSeverity: SeverityLevel;
  targetSla: number;
  includeAiSummary: boolean;
  includeRagSop: boolean;
  reportTitle: string;
  companyName: string;
  generatedBy: string;
}

export interface ReportSummaryMetrics {
  totalHosts: number;
  healthyHosts: number;
  degradedHosts: number;
  overallSla: number;
  targetSla: number;
  slaBreached: boolean;
  totalIncidents: number;
  disasterCount: number;
  highCount: number;
  averageCount: number;
  mttaMinutes: number;
  mttrMinutes: number;
  unresolvedCount: number;
  aiTriagedPercentage: number;
}
