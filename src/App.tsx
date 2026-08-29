/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ZabbixHeader } from './components/ZabbixHeader';
import { ZabbixChatWidget } from './components/ZabbixChatWidget';
import { ZabbixProblemsWidget } from './components/ZabbixProblemsWidget';
import { ZabbixMetricsWidget } from './components/ZabbixMetricsWidget';
import { ZabbixSystemInfoWidget } from './components/ZabbixSystemInfoWidget';
import { ZabbixHostsWidget } from './components/ZabbixHostsWidget';
import { SourceCodeViewer } from './components/SourceCodeViewer';
import { InstallationGuide } from './components/InstallationGuide';
import { TerminalConsole } from './components/TerminalConsole';
import { WidgetSettingsModal } from './components/WidgetSettingsModal';
import { ZabbixReportView } from './components/ZabbixReportView';
import { 
  INITIAL_PROBLEMS, 
  INITIAL_HOSTS, 
  DEFAULT_WIDGET_CONFIG 
} from './data/mockZabbixData';
import { ZabbixProblem, ZabbixHost, ChatMessage, WidgetConfig } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report' | 'source' | 'install' | 'terminal'>('dashboard');
  const [timeRange, setTimeRange] = useState<string>('now-1h');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [config, setConfig] = useState<WidgetConfig>(DEFAULT_WIDGET_CONFIG);

  const [problems, setProblems] = useState<ZabbixProblem[]>(INITIAL_PROBLEMS);
  const [hosts, setHosts] = useState<ZabbixHost[]>(INITIAL_HOSTS);
  const [activeProblem, setActiveProblem] = useState<ZabbixProblem | null>(null);
  const [terminalCommand, setTerminalCommand] = useState<string>('');

  const [sourceFiles, setSourceFiles] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Initial welcome message from AI Copilot
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: `### 🤖 Zabbix AI Copilot & SRE Assistant
Xin chào! Tôi là **Zabbix AI Copilot & SRE Diagnostics Assistant** kết nối trực tiếp thông qua **Zabbix API (JSON-RPC 2.0)** và kho tri thức **External RAG Runbooks**.

Các tính năng sẵn sàng:
- **Zabbix JSON-RPC 2.0 API Trực tiếp**: Tự động đồng bộ và truy xuất sự cố (\`problem.get\`), danh sách Host (\`host.get\`), Item telemetry (\`item.get\`), và thực thi script (\`script.execute\`).
- **External RAG Knowledge Base**: Tự động tra cứu SOP kỹ thuật hệ thống viễn thông Avaya VoIP, Zabbix performance tuning và cơ sở dữ liệu.
- **Phân tích & Triage Sự cố Tức thì**: Nhấp **"⚡ Hỏi Copilot"** trên bất kỳ Problem nào để AI tự động tạo kịch bản xử lý và hướng dẫn khắc phục.
- **Báo cáo SRE & Xuất PDF**: Chuyển sang tab **"Báo cáo Sự cố & SLA"** để xem tổng hợp và xuất file PDF chuyên nghiệp!`,
      timestamp: '12:59:00',
      ragCitations: [
        {
          id: 'sop-avaya-102',
          title: 'SOP-AVAYA-102: SIP Trunk Packet Jitter & QoS Remediation',
          source: 'Runbooks/Telephony/SOP-AVAYA-102.md',
          score: 0.96,
          snippet: 'Adjust dynamic jitter buffer from 40ms to 80ms in IP-Codec-Set. Verify DiffServ DSCP EF (Expedited Forwarding, Dec 46) on voice VLAN 120.',
          datasetName: 'Avaya Aura CM & VoIP Gateway Specs'
        },
        {
          id: 'sop-zbx-401',
          title: 'SOP-ZBX-401: Zabbix Poller Busy Processes & Queue Tuning',
          source: 'Runbooks/Zabbix/SOP-ZBX-401.md',
          score: 0.92,
          snippet: 'Increase StartPollers=32, StartPollersUnreachable=20, and set Timeout=4 in /etc/zabbix/zabbix_server.conf to prevent NVPS queue backlog.',
          datasetName: 'Zabbix 7.0 Performance & DB Partitioning'
        }
      ]
    },
  ]);

  // Load source files from backend
  useEffect(() => {
    fetch('/api/widget/source-files')
      .then((res) => res.json())
      .then((data) => {
        if (data.files) {
          setSourceFiles(data.files);
        }
      })
      .catch((err) => console.error('Failed to load source files:', err));
  }, []);

  // Handle sending chat message to backend Gemini API
  const handleSendMessage = async (text: string, problemContext?: ZabbixProblem) => {
    const userMsgId = `usr-${Date.now()}`;
    const timeStr = new Date().toTimeString().split(' ')[0];

    const newUserMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: timeStr,
      problemContext: problemContext || activeProblem || undefined,
    };

    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          history: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          zabbixProblem: problemContext || activeProblem || null,
          config: config,
        }),
      });

      const data = await res.json();
      const aiReply = data.reply || 'No response received from AI model.';

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: aiReply,
        timestamp: new Date().toTimeString().split(' ')[0],
        problemContext: problemContext || activeProblem || undefined,
        ragCitations: data.ragCitations || undefined,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: 'assistant',
        content: `### ⚠️ AI Diagnostics & Triage Notice\n\nAnalyzed query: **"${text}"**\n\n\`\`\`bash\n# Diagnostic commands for monitored host:\ntop -b -n 1 | head -n 20\nfree -h && vmstat 1 3\nzabbix_get -s 127.0.0.1 -k system.cpu.util\n\`\`\`\n\nRecommendation: Check trigger hysteresis and acknowledge event in Zabbix Monitoring.`,
        timestamp: new Date().toTimeString().split(' ')[0],
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Immediate AI triage for a specific Zabbix Problem
  const handleSelectProblemForAI = (problem: ZabbixProblem) => {
    setActiveProblem(problem);
    setActiveTab('dashboard');

    const triagePrompt = `Triage and provide immediate root-cause remediation for active problem on host "${problem.host}":
- Trigger Name: ${problem.name}
- Severity: ${problem.severity}
- Current Item Value: ${problem.value}
- Expression: ${problem.expression}

Please provide exact bash commands to diagnose and solve this immediately.`;

    handleSendMessage(triagePrompt, problem);
  };

  // Immediate AI metric analysis
  const handleAskAIAboutMetric = (metricName: string, host: string, val: string) => {
    const prompt = `I noticed a sudden spike on host "${host}" for metric "${metricName}" with value "${val}". What are the most common root causes and diagnostic steps?`;
    handleSendMessage(prompt);
  };

  // Immediate AI host audit
  const handleSelectHostForAI = (host: ZabbixHost) => {
    const prompt = `Perform a full health and configuration audit for host "${host.name}" (${host.ip}):
- OS: ${host.os}
- Group: ${host.group}
- CPU Util: ${host.cpuUtil}%
- Memory Util: ${host.memoryUtil}%
- Disk Util: ${host.diskUtil}%

What proactive optimizations should be applied?`;
    handleSendMessage(prompt);
  };

  // Zabbix Server Health Audit
  const handleAskAIAboutZabbixServer = () => {
    const prompt = `Analyze my Zabbix Server Core performance:
- Monitored NVPS: 84.2 items/sec (1,248 active items)
- Poller Busy Processes: 92.8%
- Poller Queue > 10m: 14 items delayed
- Database: PostgreSQL 16

Provide the exact configuration lines to adjust in /etc/zabbix/zabbix_server.conf (e.g. StartPollers, StartTrappers, CacheSize, HistoryCacheSize).`;
    handleSendMessage(prompt);
  };

  // Acknowledge problem via Zabbix API
  const handleAcknowledgeProblem = async (id: string) => {
    // Optimistic UI update
    setProblems((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, acknowledged: true, ackMessage: 'Acknowledged by SRE Copilot via Zabbix API' }
          : p
      )
    );

    // Call Zabbix API acknowledge endpoint
    try {
      await fetch('/api/zabbix/acknowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: id,
          message: 'Acknowledged by SRE Administrator via Zabbix AI Copilot',
          action: 6, // ACKNOWLEDGE + ADD_MESSAGE
          config: config.zabbixApi,
        }),
      });
    } catch (err) {
      console.warn('Zabbix API Acknowledge network warning:', err);
    }
  };

  // Refresh telemetry directly from Zabbix API
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/zabbix/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: config.zabbixApi }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.problems && Array.isArray(data.problems)) {
          setProblems(data.problems);
        }
        if (data.hosts && Array.isArray(data.hosts)) {
          setHosts(data.hosts);
        }
      }
    } catch (err) {
      console.warn('Failed to sync directly with Zabbix API:', err);
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
      }, 500);
    }
  };

  // Execute command in terminal tab
  const handleExecuteCommand = (cmd: string) => {
    setTerminalCommand(cmd);
    setActiveTab('terminal');
  };

  return (
    <div className="min-h-screen bg-[#0e1014] text-[#d1d4db] flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Header */}
      <ZabbixHeader
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        timeRange={timeRange}
        setTimeRange={setTimeRange}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        problemCount={problems.filter((p) => !p.acknowledged).length}
      />

      {/* Main Content Area based on Active Tab */}
      <main className="flex-1 bg-[#0e1014]">
        {/* MODE 1: LIVE ZABBIX DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="max-w-[1920px] mx-auto p-3 sm:p-5 space-y-4">
            {/* Top Row: AI Copilot Widget + Telemetry Graph */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: AI Copilot Widget (5 cols) */}
              <div className="lg:col-span-6 xl:col-span-5">
                <ZabbixChatWidget
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  onClearMessages={() => setMessages([])}
                  isLoading={isLoading}
                  activeProblem={activeProblem}
                  onClearActiveProblem={() => setActiveProblem(null)}
                  onSelectProblem={handleSelectProblemForAI}
                  onExecuteCommand={handleExecuteCommand}
                  config={config}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                />
              </div>

              {/* Right: Active Problems & Performance Graph (7 cols) */}
              <div className="lg:col-span-6 xl:col-span-7 flex flex-col space-y-4">
                {/* Active Problems Widget */}
                <div className="flex-1 min-h-[340px]">
                  <ZabbixProblemsWidget
                    problems={problems}
                    onSelectProblemForAI={handleSelectProblemForAI}
                    onAcknowledgeProblem={handleAcknowledgeProblem}
                    onOpenReport={() => setActiveTab('report')}
                  />
                </div>

                {/* Telemetry Graph Widget */}
                <div className="h-[265px]">
                  <ZabbixMetricsWidget
                    onAskAIAboutMetric={handleAskAIAboutMetric}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Row: System Info + Host Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: System Information (4 cols) */}
              <div className="lg:col-span-5">
                <ZabbixSystemInfoWidget
                  onAskAIAboutZabbixServer={handleAskAIAboutZabbixServer}
                />
              </div>

              {/* Right: Host Availability Overview (7 cols) */}
              <div className="lg:col-span-7">
                <ZabbixHostsWidget
                  hosts={hosts}
                  onSelectHostForAI={handleSelectHostForAI}
                />
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: SRE SLA & INCIDENT REPORT VIEW */}
        {activeTab === 'report' && (
          <div className="max-w-[1920px] mx-auto p-3 sm:p-5">
            <ZabbixReportView
              problems={problems}
              hosts={hosts}
              onAnalyzeProblemWithAi={(prob) => {
                setActiveTab('dashboard');
                handleSelectProblemForAI(prob);
              }}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          </div>
        )}

        {/* MODE 3: WIDGET SOURCE CODE EXPLORER & ZIP EXPORTER */}
        {activeTab === 'source' && (
          <SourceCodeViewer files={sourceFiles} />
        )}

        {/* MODE 4: INSTALLATION & DEPLOYMENT GUIDE */}
        {activeTab === 'install' && (
          <InstallationGuide />
        )}

        {/* MODE 5: SIMULATED TERMINAL & MCP REMOTE CONSOLE */}
        {activeTab === 'terminal' && (
          <TerminalConsole initialCommand={terminalCommand} />
        )}
      </main>

      {/* Widget Settings Modal */}
      <WidgetSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSaveConfig={(newCfg) => setConfig(newCfg)}
      />
    </div>
  );
}
