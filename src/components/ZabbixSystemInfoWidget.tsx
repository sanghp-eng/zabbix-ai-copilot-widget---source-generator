import React from 'react';
import { Server, Database, CheckCircle, AlertTriangle, Layers, ShieldCheck, Zap } from 'lucide-react';

interface ZabbixSystemInfoWidgetProps {
  onAskAIAboutZabbixServer: () => void;
}

export const ZabbixSystemInfoWidget: React.FC<ZabbixSystemInfoWidgetProps> = ({
  onAskAIAboutZabbixServer,
}) => {
  return (
    <div className="bg-[#1f2228] border border-[#30343c] rounded-xl overflow-hidden shadow-lg flex flex-col h-full">
      {/* Header matching Sleek Interface */}
      <div className="bg-[#16191f] border-b border-[#30343c] px-5 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Server className="w-4 h-4 text-green-400" />
          <h3 className="text-xs uppercase tracking-widest text-[#8e9299] font-bold">
            System Information & Engine Health
          </h3>
        </div>
        <button
          onClick={onAskAIAboutZabbixServer}
          className="text-[11px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 hover:underline"
        >
          <Zap className="w-3 h-3" /> Audit with AI
        </button>
      </div>

      {/* Grid of stats */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[#0e1014]">
        <div className="bg-[#1f2228] border border-[#30343c] p-3 rounded-lg flex flex-col justify-between">
          <span className="text-[#8e9299] text-[11px]">Zabbix Server:</span>
          <div className="flex items-center space-x-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            <span className="font-bold text-green-400">Running (v7.0.3)</span>
          </div>
        </div>

        <div className="bg-[#1f2228] border border-[#30343c] p-3 rounded-lg flex flex-col justify-between">
          <span className="text-[#8e9299] text-[11px]">Database Backend:</span>
          <div className="font-bold text-white mt-1 flex items-center gap-1">
            <Database className="w-3.5 h-3.5 text-blue-400" /> PostgreSQL 16
          </div>
        </div>

        <div className="bg-[#1f2228] border border-[#30343c] p-3 rounded-lg flex flex-col justify-between">
          <span className="text-[#8e9299] text-[11px]">Number of Hosts:</span>
          <div className="font-bold text-white font-mono text-sm mt-1">
            48 <span className="text-[10px] text-[#8e9299] font-normal">(46 active, 2 off)</span>
          </div>
        </div>

        <div className="bg-[#1f2228] border border-[#30343c] p-3 rounded-lg flex flex-col justify-between">
          <span className="text-[#8e9299] text-[11px]">Monitored Items (NVPS):</span>
          <div className="font-bold text-white font-mono text-sm mt-1">
            1,248 <span className="text-[10px] text-green-400 font-normal">84.2/sec</span>
          </div>
        </div>

        <div className="bg-[#1f2228] border border-[#30343c] p-3 rounded-lg flex flex-col justify-between">
          <span className="text-[#8e9299] text-[11px]">Trigger Count:</span>
          <div className="font-bold text-white font-mono text-sm mt-1">
            612 <span className="text-[10px] text-red-400 font-normal">(5 active)</span>
          </div>
        </div>

        <div className="bg-[#1f2228] border border-[#30343c] p-3 rounded-lg flex flex-col justify-between">
          <span className="text-[#8e9299] text-[11px]">Poller Queue &gt; 10m:</span>
          <div className="font-bold text-orange-400 font-mono text-sm mt-1 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> 14 items delayed
          </div>
        </div>
      </div>
    </div>
  );
};
