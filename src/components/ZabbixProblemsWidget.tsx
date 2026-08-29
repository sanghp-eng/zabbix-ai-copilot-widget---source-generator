import React, { useState } from 'react';
import { 
  AlertOctagon, 
  AlertTriangle, 
  Info, 
  CheckCircle2, 
  Sparkles, 
  Check, 
  ExternalLink,
  Filter,
  Flame,
  FileText
} from 'lucide-react';
import { ZabbixProblem, SeverityLevel } from '../types';

interface ZabbixProblemsWidgetProps {
  problems: ZabbixProblem[];
  onSelectProblemForAI: (problem: ZabbixProblem) => void;
  onAcknowledgeProblem: (id: string) => void;
  onOpenReport?: () => void;
}

export const ZabbixProblemsWidget: React.FC<ZabbixProblemsWidgetProps> = ({
  problems,
  onSelectProblemForAI,
  onAcknowledgeProblem,
  onOpenReport,
}) => {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');

  const getSeverityBadge = (severity: SeverityLevel) => {
    switch (severity) {
      case 'DISASTER':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-black bg-[#E45959] text-white shadow-sm flex items-center gap-1">
            <Flame className="w-3 h-3 animate-pulse" /> DISASTER
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#E97659] text-white shadow-sm flex items-center gap-1">
            <AlertOctagon className="w-3 h-3" /> HIGH
          </span>
        );
      case 'AVERAGE':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFA059] text-slate-900 shadow-sm flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> AVERAGE
          </span>
        );
      case 'WARNING':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#FFC859] text-slate-900 shadow-sm flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> WARNING
          </span>
        );
      case 'INFORMATION':
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#7499FF] text-white shadow-sm flex items-center gap-1">
            <Info className="w-3 h-3" /> INFO
          </span>
        );
    }
  };

  const filteredProblems = selectedSeverity === 'ALL'
    ? problems
    : problems.filter((p) => p.severity === selectedSeverity);

  return (
    <div className="bg-[#1f2228] border border-[#30343c] rounded-xl overflow-hidden shadow-lg flex flex-col h-full">
      {/* Header matching Sleek Interface */}
      <div className="bg-[#16191f] border-b border-[#30343c] px-5 py-3 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2.5">
          <h3 className="text-xs uppercase tracking-widest text-[#8e9299] font-bold">
            Active Problems
          </h3>
          <span className="bg-red-950/80 border border-red-500/40 text-red-400 text-[10px] px-2 py-0.5 rounded-full font-bold">
            {problems.length} Alerts
          </span>
          {onOpenReport && (
            <button
              onClick={onOpenReport}
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[10px] font-semibold transition-colors cursor-pointer"
              title="Xem và xuất Báo cáo SLA & RCA"
            >
              <FileText className="w-3 h-3 text-amber-400" />
              <span>Báo cáo Sự cố & SLA</span>
            </button>
          )}
        </div>

        {/* Severity Filter */}
        <div className="flex items-center space-x-1 text-xs">
          {['ALL', 'DISASTER', 'HIGH', 'AVERAGE', 'WARNING'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSelectedSeverity(sev)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold transition-all cursor-pointer ${
                selectedSeverity === sev
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-[#1f2228] text-[#8e9299] hover:text-[#d1d4db] border border-[#30343c]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Problems Table */}
      <div className="flex-1 overflow-x-auto overflow-y-auto max-h-[380px]">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#16191f] text-[#8e9299] font-mono text-[10px] uppercase tracking-wider border-b border-[#30343c] sticky top-0 z-10">
            <tr>
              <th className="py-2.5 px-3">Time</th>
              <th className="py-2.5 px-3">Severity</th>
              <th className="py-2.5 px-3">Host</th>
              <th className="py-2.5 px-3">Problem & Trigger</th>
              <th className="py-2.5 px-3">Duration</th>
              <th className="py-2.5 px-3">Ack</th>
              <th className="py-2.5 px-3 text-right">AI Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#30343c] text-[#d1d4db]">
            {filteredProblems.map((prob) => (
              <tr 
                key={prob.id}
                className="hover:bg-[#2b2f36]/60 transition-colors group"
              >
                <td className="py-2.5 px-3 font-mono text-[11px] text-[#8e9299] whitespace-nowrap">
                  {prob.time}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {getSeverityBadge(prob.severity)}
                </td>
                <td className="py-2.5 px-3 font-medium text-white whitespace-nowrap">
                  <span className="hover:text-purple-400 cursor-pointer">{prob.host}</span>
                  <div className="text-[10px] font-mono text-[#8e9299]">{prob.ip}</div>
                </td>
                <td className="py-2.5 px-3 max-w-[280px]">
                  <div className="font-semibold text-white group-hover:text-purple-300 transition-colors line-clamp-1">
                    {prob.name}
                  </div>
                  <div className="text-[10px] font-mono text-[#8e9299] truncate">
                    Expr: {prob.expression}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {prob.tags.map((t, idx) => (
                      <span key={idx} className="text-[9px] font-mono px-1.5 rounded bg-[#16191f] border border-[#30343c] text-[#8e9299]">
                        {t.tag}:{t.value}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-[#8e9299] whitespace-nowrap">
                  {prob.duration}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {prob.acknowledged ? (
                    <span 
                      className="px-1.5 py-0.5 rounded text-[10px] bg-green-950/80 border border-green-500/40 text-green-400 font-bold"
                      title={prob.ackMessage || 'Acknowledged'}
                    >
                      Yes
                    </span>
                  ) : (
                    <button
                      onClick={() => onAcknowledgeProblem(prob.id)}
                      className="px-1.5 py-0.5 rounded text-[10px] bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 font-bold transition-colors"
                    >
                      No
                    </button>
                  )}
                </td>
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end space-x-1.5">
                    <button
                      onClick={() => onSelectProblemForAI(prob)}
                      className="flex items-center space-x-1 px-3 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] shadow-sm transition-all active:scale-95"
                      title="Send trigger context to AI Copilot for immediate root cause triage"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>⚡ Ask Copilot</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProblems.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#8e9299]">
                  No active problems found for the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
