import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  User, 
  Send, 
  Sparkles, 
  Trash2, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Check, 
  Terminal, 
  Paperclip, 
  X, 
  Zap, 
  AlertTriangle, 
  Sliders, 
  Download,
  Flame,
  HardDrive,
  Cpu,
  FileText,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Layers,
  Search
} from 'lucide-react';
import { ChatMessage, ZabbixProblem, WidgetConfig, RagCitation } from '../types';
import { QUICK_PROMPTS } from '../data/mockZabbixData';
import { ZabbixLogo } from './Logos';

interface ZabbixChatWidgetProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, problemContext?: ZabbixProblem) => void;
  onClearMessages: () => void;
  isLoading: boolean;
  activeProblem: ZabbixProblem | null;
  onClearActiveProblem: () => void;
  onSelectProblem: (problem: ZabbixProblem) => void;
  onExecuteCommand: (cmd: string) => void;
  config: WidgetConfig;
  onOpenSettings: () => void;
}

export const ZabbixChatWidget: React.FC<ZabbixChatWidgetProps> = ({
  messages,
  onSendMessage,
  onClearMessages,
  isLoading,
  activeProblem,
  onClearActiveProblem,
  onExecuteCommand,
  config,
  onOpenSettings,
}) => {
  const [inputPrompt, setInputPrompt] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [expandedCitationMsgId, setExpandedCitationMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isLoading) return;

    let finalPrompt = inputPrompt.trim();
    if (attachedFile) {
      finalPrompt = `[Attached File: ${attachedFile}]\n\n${finalPrompt}`;
    }

    onSendMessage(finalPrompt, activeProblem || undefined);
    setInputPrompt('');
    setAttachedFile(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Attach sample simulated log
  const handleAttachSampleLog = (logName: string) => {
    setAttachedFile(logName);
    setInputPrompt((prev) => 
      prev ? prev : `Please analyze this attached ${logName} and identify any abnormal errors or failures.`
    );
    inputRef.current?.focus();
  };

  // Render markdown with styled code blocks
  const renderMessageContent = (content: string, msgId: string) => {
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.substring(lastIndex, match.index),
        });
      }

      parts.push({
        type: 'code',
        language: match[1] || 'bash',
        code: match[2].trim(),
        id: `${msgId}-${match.index}`,
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex),
      });
    }

    return (
      <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed">
        {parts.map((part, index) => {
          if (part.type === 'code') {
            const isCopied = copiedCodeId === part.id;
            return (
              <div key={index} className="my-2 rounded-md overflow-hidden border border-[#374151] bg-[#0c1017]">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#161d2b] border-b border-[#2d3748] text-[11px] text-slate-400 font-mono">
                  <span className="text-sky-400 font-semibold uppercase">{part.language || 'SH'}</span>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => onExecuteCommand(part.code!)}
                      className="flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 transition-colors"
                      title="Run command in simulated Zabbix terminal"
                    >
                      <Terminal className="w-3 h-3" />
                      <span>Run in Terminal</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(part.code!, part.id!)}
                      className="flex items-center space-x-1 px-2 py-0.5 rounded bg-[#222c3e] hover:bg-[#2d3a52] border border-[#37445c] text-slate-200 transition-colors"
                      title="Copy code snippet"
                    >
                      {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
                <pre className="p-3 overflow-x-auto font-mono text-[12px] text-slate-200 bg-[#0c1017] leading-tight">
                  <code>{part.code}</code>
                </pre>
              </div>
            );
          }

          // Format simple markdown bold and headings
          const lines = part.content?.split('\n') || [];
          return (
            <div key={index} className="space-y-1.5">
              {lines.map((line, lineIdx) => {
                if (line.startsWith('### ')) {
                  return (
                    <h4 key={lineIdx} className="font-bold text-slate-100 text-sm mt-2 mb-1 flex items-center gap-1.5 text-rose-300">
                      {line.replace('### ', '')}
                    </h4>
                  );
                }
                if (line.startsWith('#### ')) {
                  return (
                    <h5 key={lineIdx} className="font-semibold text-slate-200 text-xs mt-1.5 mb-0.5 text-amber-300">
                      {line.replace('#### ', '')}
                    </h5>
                  );
                }
                if (line.startsWith('- ')) {
                  return (
                    <div key={lineIdx} className="flex items-start space-x-1.5 pl-2 text-slate-300">
                      <span className="text-rose-400 font-bold">•</span>
                      <span>{renderInlineMarkdown(line.substring(2))}</span>
                    </div>
                  );
                }
                if (!line.trim()) {
                  return <div key={lineIdx} className="h-1" />;
                }
                return (
                  <p key={lineIdx} className="text-slate-200">
                    {renderInlineMarkdown(line)}
                  </p>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const renderInlineMarkdown = (text: string) => {
    // Replace **bold** with <strong> and `code` with <code>
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="px-1.5 py-0.5 bg-[#0f172a] border border-[#334155] rounded text-amber-300 font-mono text-[11px]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  return (
    <div className={`bg-[#16191f] border border-purple-500/30 rounded-xl flex flex-col overflow-hidden shadow-[0_0_40px_rgba(139,92,246,0.1)] transition-all ${
      isExpanded ? 'fixed inset-4 z-50 bg-[#16191f]/98 backdrop-blur-md' : 'h-[620px]'
    }`}>
      {/* Widget Header with Zabbix logo */}
      <div className="bg-gradient-to-r from-[#201524] via-[#1a1c24] to-[#121c2d] px-4 py-3.5 border-b border-[#30343c] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          {/* Zabbix Logo Box */}
          <div className="flex items-center space-x-1.5 bg-[#0e1014] p-1.5 rounded-lg border border-[#30343c] shadow-md">
            <ZabbixLogo size={22} className="w-5.5 h-5.5 rounded" />
          </div>
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h2 className="font-bold text-white text-sm sm:text-base flex items-center gap-1.5">
                <span>Zabbix AI Insight Assistant</span>
              </h2>
              <button
                type="button"
                onClick={onOpenSettings}
                title="Change AI Provider & Model"
                className="text-[10px] bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-medium flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span className="uppercase font-bold text-[9px] text-purple-400">{config.provider}:</span>
                <span>{config.model}</span>
              </button>
              {config.enableDirectApi ? (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="Direct Zabbix JSON-RPC 2.0 API Active - Click to configure"
                  className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-full transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  <span>Zabbix API ({config.zabbixApi?.serverVersion || '7.0.2 LTS'})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="Zabbix Direct API Offline - Click to configure"
                  className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 bg-[#2b2f36] hover:bg-[#383d47] border border-[#3e434d] text-[#8e9299] hover:text-white rounded-full transition-colors cursor-pointer"
                >
                  <span>API Off</span>
                </button>
              )}
              {config.enableRag ? (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="External RAG Active - Click to configure knowledge datasets"
                  className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-300 rounded-full transition-colors cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  <span>RAG ({config.ragConfig?.activeDatasets?.filter(d => d.enabled).length || 3} sets)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="External RAG Disabled - Click to enable"
                  className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 bg-[#2b2f36] hover:bg-[#383d47] border border-[#3e434d] text-[#8e9299] hover:text-white rounded-full transition-colors cursor-pointer"
                >
                  <span>RAG Off</span>
                </button>
              )}
            </div>
            <p className="text-[10px] text-[#8e9299]">Real-time SRE telemetry • Direct Zabbix JSON-RPC 2.0 API • External RAG runbooks</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={onClearMessages}
            title="Clear Chat History"
            className="p-1.5 text-[#8e9299] hover:text-red-400 hover:bg-[#2b2f36] rounded transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenSettings}
            title="Widget Settings"
            className="p-1.5 text-[#8e9299] hover:text-purple-300 hover:bg-[#2b2f36] rounded transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Minimize Widget' : 'Expand Fullscreen'}
            className="p-1.5 text-[#8e9299] hover:text-white hover:bg-[#2b2f36] rounded transition-colors"
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Problem Context Banner if attached */}
      {activeProblem && (
        <div className="bg-[#24171d] border-b border-red-500/30 px-4 py-2 flex items-center justify-between text-xs flex-shrink-0 animate-fadeIn">
          <div className="flex items-center space-x-2 overflow-hidden">
            <span className="flex-shrink-0 px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white">
              {activeProblem.severity}
            </span>
            <span className="text-[#d1d4db] font-mono text-[11px] truncate">
              <strong className="text-white">{activeProblem.host}:</strong> {activeProblem.name}
            </span>
            <span className="hidden md:inline text-red-300 text-[10px] bg-red-950/80 px-2 py-0.5 rounded border border-red-500/30">
              Val: {activeProblem.value}
            </span>
          </div>
          <button
            onClick={onClearActiveProblem}
            title="Unlink Problem Context"
            className="text-[#8e9299] hover:text-white ml-2 p-1 hover:bg-red-950 rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Messages Stream matching Sleek Interface styling */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-[#0e1014]">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const hasRagCitations = msg.ragCitations && msg.ragCitations.length > 0;
          const isCitationExpanded = expandedCitationMsgId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar matching design */}
              {isUser ? (
                <div className="w-8 h-8 rounded-lg bg-[#2b2f36] flex-shrink-0 flex items-center justify-center border border-[#3e434d] text-white font-bold text-xs">
                  <span>U</span>
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-[#16191f] border border-purple-500/40 p-1 flex-shrink-0 flex items-center justify-center shadow-lg">
                  <ZabbixLogo size={18} className="rounded-sm" />
                </div>
              )}

              {/* Bubble */}
              <div className={`flex flex-col gap-1.5 ${isUser ? 'items-end max-w-[85%]' : 'items-start max-w-[85%]'}`}>
                <div
                  className={`text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#2b2f36] p-3 rounded-lg rounded-tr-none border border-[#3e434d] text-[#d1d4db]'
                      : 'bg-[#1f2228] p-4 rounded-lg rounded-tl-none border border-purple-500/30 text-purple-50 shadow-lg'
                  }`}
                >
                  {/* Problem Context Tag if message triggered by problem */}
                  {msg.problemContext && (
                    <div className="mb-2 pb-2 border-b border-purple-500/20 flex items-center space-x-1.5 text-[11px] text-purple-300 font-mono">
                      <AlertTriangle className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                      <span>Context: [{msg.problemContext.host}] {msg.problemContext.name}</span>
                    </div>
                  )}

                  {/* RAG Knowledge Citations Box */}
                  {hasRagCitations && (
                    <div className="mb-3 rounded-lg bg-[#121620] border border-blue-500/30 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedCitationMsgId(isCitationExpanded ? null : msg.id)}
                        className="w-full px-3 py-2 bg-blue-950/40 hover:bg-blue-950/60 border-b border-blue-500/20 flex items-center justify-between text-left transition-colors"
                      >
                        <div className="flex items-center space-x-2 text-blue-300 font-bold text-xs">
                          <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                          <span>External RAG Knowledge Base ({msg.ragCitations!.length} SOP Runbooks Match)</span>
                        </div>
                        <div className="flex items-center space-x-1 text-[11px] text-blue-400 font-mono">
                          <span>{isCitationExpanded ? 'Hide Runbooks' : 'View Runbooks'}</span>
                          {isCitationExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </div>
                      </button>

                      {isCitationExpanded && (
                        <div className="p-3 space-y-2.5 bg-[#0e121a]">
                          {msg.ragCitations!.map((cite, idx) => (
                            <div key={idx} className="p-2.5 rounded bg-[#161c27] border border-blue-900/40 space-y-1.5 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-white text-[11px] flex items-center gap-1.5">
                                  <FileText className="w-3 h-3 text-blue-400" />
                                  {cite.title}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 text-[9px] font-mono font-bold border border-blue-800/40">
                                  {(cite.score * 100).toFixed(0)}% Match
                                </span>
                              </div>
                              <p className="text-[11px] text-[#9ba3af] font-mono leading-relaxed bg-[#0b0e14] p-2 rounded border border-[#1e2533]">
                                {cite.snippet}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-[#64748b]">
                                <span>Source: {cite.source}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInputPrompt(`Tell me more about SOP steps for "${cite.title}"`);
                                    inputRef.current?.focus();
                                  }}
                                  className="text-blue-400 hover:text-blue-300 hover:underline font-semibold"
                                >
                                  Ask AI about this SOP →
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {renderMessageContent(msg.content, msg.id)}
                </div>

                <span className={`text-[10px] ${isUser ? 'text-[#8e9299] mr-1' : 'text-purple-400 ml-1'}`}>
                  {isUser ? `You • ${msg.timestamp}` : `ChatGPT Copilot • ${msg.timestamp}`}
                </span>
              </div>
            </div>
          );
        })}

        {/* Loading / Typing indicator */}
        {isLoading && (
          <div className="flex gap-4 animate-pulse">
            <div className="w-8 h-8 rounded-lg bg-[#16191f] border border-purple-500/40 p-1 flex-shrink-0 flex items-center justify-center shadow-lg">
              <ZabbixLogo size={18} className="rounded-sm" />
            </div>
            <div className="bg-[#1f2228] border border-purple-500/30 rounded-lg rounded-tl-none p-4 text-xs text-purple-200 flex items-center space-x-2 shadow-lg">
              <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
              <span>Querying external RAG runbooks, MCP telemetry & formulating triage...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="bg-[#16191f] border-t border-[#30343c] px-3 py-2 flex items-center space-x-2 overflow-x-auto scrollbar-none flex-shrink-0">
        <span className="text-[10px] uppercase font-bold text-[#8e9299] flex items-center gap-1 flex-shrink-0">
          <Zap className="w-3 h-3 text-purple-400" /> Presets:
        </span>
        <button
          onClick={() => onSendMessage('Query external RAG runbooks for Avaya Aura VoIP SIP trunk jitter remediation procedures')}
          className="flex-shrink-0 flex items-center space-x-1 px-2.5 py-1 rounded bg-blue-950/40 hover:bg-blue-600/30 border border-blue-500/40 hover:border-blue-400 text-blue-200 hover:text-white text-xs transition-all cursor-pointer"
        >
          <BookOpen className="w-3 h-3 text-blue-400" />
          <span className="font-medium text-[11px] whitespace-nowrap">📚 Avaya SOP Runbook</span>
        </button>
        <button
          onClick={() => onSendMessage('Tổng hợp báo cáo nhanh tình trạng sự cố Disaster/High và đánh giá tuân thủ SLA hạ tầng trong 24 giờ qua')}
          className="flex-shrink-0 flex items-center space-x-1 px-2.5 py-1 rounded bg-amber-950/40 hover:bg-amber-600/30 border border-amber-500/40 hover:border-amber-400 text-amber-200 hover:text-white text-xs transition-all cursor-pointer"
        >
          <FileText className="w-3 h-3 text-amber-400" />
          <span className="font-medium text-[11px] whitespace-nowrap">📊 Báo cáo Sự cố & SLA</span>
        </button>
        {QUICK_PROMPTS.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => onSendMessage(qp.prompt, activeProblem || undefined)}
            className="flex-shrink-0 flex items-center space-x-1 px-2.5 py-1 rounded bg-[#1f2228] hover:bg-purple-600/30 border border-[#30343c] hover:border-purple-500/50 text-[#d1d4db] hover:text-white text-xs transition-all"
          >
            <span>{qp.icon}</span>
            <span className="font-medium text-[11px] whitespace-nowrap">{qp.title}</span>
          </button>
        ))}
      </div>

      {/* Input Box & Toolbar matching Sleek Interface */}
      <form onSubmit={handleSubmit} className="p-4 bg-[#1f2228] border-t border-[#30343c] flex-shrink-0 space-y-2">
        {attachedFile && (
          <div className="flex items-center justify-between bg-[#16191f] border border-[#3e434d] px-3 py-1 rounded text-xs text-[#d1d4db]">
            <span className="flex items-center gap-1.5 text-blue-400 font-mono text-[11px]">
              <FileText className="w-3.5 h-3.5" /> Attached: {attachedFile}
            </span>
            <button
              type="button"
              onClick={() => setAttachedFile(null)}
              className="text-[#8e9299] hover:text-red-400 text-xs"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-3">
          <textarea
            ref={inputRef}
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI for custom troubleshooting steps..."
            rows={1}
            className="flex-1 min-h-[42px] max-h-24 bg-[#0e1014] rounded-lg border border-[#3e434d] px-4 py-2.5 text-xs text-[#d1d4db] placeholder-[#8e9299] focus:outline-none focus:border-purple-500 transition-colors resize-none"
          />

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => handleAttachSampleLog('/var/log/mysqld.log')}
              className="p-2.5 bg-[#16191f] hover:bg-[#2b2f36] border border-[#30343c] rounded-lg text-[#8e9299] hover:text-white transition-colors"
              title="Attach MySQL Error Log"
            >
              <Paperclip className="w-4 h-4 text-blue-400" />
            </button>

            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className={`h-[42px] px-5 rounded-lg text-white font-bold text-xs transition-colors flex items-center gap-1.5 ${
                isLoading || !inputPrompt.trim()
                  ? 'bg-[#2b2f36] text-[#8e9299] cursor-not-allowed border border-[#3e434d]'
                  : 'bg-purple-600 hover:bg-purple-500 shadow-md cursor-pointer active:scale-95'
              }`}
            >
              <span>{isLoading ? 'Thinking...' : 'Send'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
