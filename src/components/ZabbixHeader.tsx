import React from 'react';
import { 
  Activity, 
  Terminal, 
  Code2, 
  BookOpen, 
  Sliders, 
  Search, 
  Clock, 
  Server, 
  RefreshCw,
  Sparkles,
  Layers,
  ChevronDown,
  FileText
} from 'lucide-react';
import { ZabbixLogo } from './Logos';

interface ZabbixHeaderProps {
  activeTab: 'dashboard' | 'report' | 'source' | 'install' | 'terminal';
  setActiveTab: (tab: 'dashboard' | 'report' | 'source' | 'install' | 'terminal') => void;
  onOpenSettings: () => void;
  timeRange: string;
  setTimeRange: (val: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  problemCount: number;
}

export const ZabbixHeader: React.FC<ZabbixHeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenSettings,
  timeRange,
  setTimeRange,
  onRefresh,
  isRefreshing,
  problemCount,
}) => {
  return (
    <header className="bg-[#1f2228] border-b border-[#30343c] text-[#d1d4db] select-none sticky top-0 z-40 shadow-md">
      {/* Top Zabbix Nav Bar */}
      <div className="max-w-[1920px] mx-auto px-5 h-14 flex items-center justify-between">
        {/* Left: Brand & Main Navigation */}
        <div className="flex items-center space-x-5">
          {/* Zabbix Logo badge */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5 bg-[#16191f] p-1.5 rounded-lg border border-[#30343c] shadow-sm">
              <ZabbixLogo size={24} className="rounded" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[#8e9299] uppercase tracking-wider font-semibold">Zabbix Monitoring</span>
              <h1 className="text-sm sm:text-base font-bold text-white leading-tight">AI Operations Dashboard</h1>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <nav className="flex items-center space-x-1.5 bg-[#16191f] p-1 rounded-lg border border-[#30343c]">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
                  : 'text-[#8e9299] hover:text-[#d1d4db] hover:bg-[#2b2f36]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Live Dashboard</span>
              {problemCount > 0 && (
                <span className="ml-1 bg-red-950/80 text-red-400 border border-red-500/30 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                  {problemCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('report')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'report'
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                  : 'text-[#8e9299] hover:text-[#d1d4db] hover:bg-[#2b2f36]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>Báo cáo & SLA</span>
              <span className="bg-[#1f2228] text-amber-300 border border-amber-500/30 text-[10px] px-1.5 rounded font-mono">
                AI RCA
              </span>
            </button>

            <button
              onClick={() => setActiveTab('source')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'source'
                  ? 'bg-[#2b2f36] text-blue-400 border border-[#3e434d] shadow'
                  : 'text-[#8e9299] hover:text-[#d1d4db] hover:bg-[#2b2f36]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Widget Source Code</span>
              <span className="bg-[#1f2228] text-blue-400 border border-[#30343c] text-[10px] px-1.5 rounded">
                8 Files
              </span>
            </button>

            <button
              onClick={() => setActiveTab('install')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'install'
                  ? 'bg-[#2b2f36] text-green-400 border border-[#3e434d] shadow'
                  : 'text-[#8e9299] hover:text-[#d1d4db] hover:bg-[#2b2f36]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Deployment Manual</span>
            </button>

            <button
              onClick={() => setActiveTab('terminal')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeTab === 'terminal'
                  ? 'bg-[#2b2f36] text-purple-400 border border-[#3e434d] shadow'
                  : 'text-[#8e9299] hover:text-[#d1d4db] hover:bg-[#2b2f36]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Zabbix Terminal</span>
            </button>
          </nav>
        </div>

        {/* Right Tools & Status */}
        <div className="flex items-center space-x-3 text-xs">
          {/* Global Search Bar */}
          <div className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 text-[#8e9299] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search hosts, items, triggers..."
              className="bg-[#16191f] border border-[#30343c] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#d1d4db] placeholder-[#8e9299] w-48 lg:w-56 focus:w-64 transition-all focus:outline-none focus:border-purple-500/50"
            />
          </div>

          {/* Time range selector */}
          <div className="flex items-center bg-[#2b2f36] border border-[#3e434d] rounded px-3 py-1 space-x-1 text-xs">
            <span className="text-[#8e9299]">Refresh:</span>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              aria-label="Time period range selector"
              className="bg-transparent border-none text-xs text-blue-400 font-medium focus:outline-none cursor-pointer"
            >
              <option value="now-1h" className="bg-[#1f2228] text-white">30s / 1h</option>
              <option value="now-3h" className="bg-[#1f2228] text-white">3 hours</option>
              <option value="now-24h" className="bg-[#1f2228] text-white">24 hours</option>
              <option value="now-7d" className="bg-[#1f2228] text-white">7 days</option>
            </select>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            title="Refresh Zabbix telemetry"
            className="p-1.5 bg-[#2b2f36] hover:bg-[#3e434d] border border-[#3e434d] rounded text-[#d1d4db] hover:text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          {/* Widget Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="flex items-center space-x-1.5 bg-[#2b2f36] hover:bg-[#3e434d] border border-[#3e434d] px-2.5 py-1 rounded text-[#d1d4db] hover:text-white transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-purple-400" />
            <span className="font-medium text-xs">Config</span>
          </button>

          {/* User Profile Badge */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center font-bold text-xs text-white shadow-sm">
            Z
          </div>
        </div>
      </div>

      {/* Sub-header Breadcrumbs / Dashboard Title Bar */}
      <div className="bg-[#16191f] border-t border-[#30343c] px-5 py-2 flex flex-wrap items-center justify-between text-xs text-[#8e9299]">
        <div className="flex items-center space-x-2">
          <span className="text-[#8e9299] font-mono">Monitoring</span>
          <span className="text-[#3e434d]">/</span>
          <span className="text-[#8e9299] font-mono">Dashboards</span>
          <span className="text-[#3e434d]">/</span>
          <span className="text-[#d1d4db] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            ChatGPT AI Insight Assistant & SRE Telemetry
          </span>
          <span className="bg-green-500/10 border border-green-500/30 text-green-400 text-[10px] px-2 py-0.5 rounded-full font-medium">
            ● Zabbix Server Active
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center gap-2">
            <span className="text-[#8e9299] text-[11px]">Active AI Engine:</span>
            <span className="font-mono text-[11px] text-purple-300 bg-purple-500/10 border border-purple-500/30 px-2 py-0.5 rounded">
              Gemini 3.7 Flash + MCP Engine
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#8e9299] text-[11px]">Upstream Module:</span>
            <a 
              href="https://github.com/initMAX/Zabbix-UI-Widgets-ChatGPT" 
              target="_blank" 
              rel="noreferrer"
              className="text-[#f24f13] hover:underline font-mono text-[11px] flex items-center gap-1"
            >
              initMAX/Zabbix-UI-Widgets-ChatGPT ↗
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};
