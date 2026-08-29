import React, { useState } from 'react';
import { 
  LineChart, 
  Activity, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Sparkles, 
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';

interface ZabbixMetricsWidgetProps {
  onAskAIAboutMetric: (metricName: string, host: string, val: string) => void;
}

export const ZabbixMetricsWidget: React.FC<ZabbixMetricsWidgetProps> = ({
  onAskAIAboutMetric,
}) => {
  const [activeMetricTab, setActiveMetricTab] = useState<'cpu' | 'memory' | 'network' | 'poller'>('cpu');

  // Simulated metrics time-series
  const timePoints = ['12:00', '12:10', '12:20', '12:30', '12:40', '12:50', '13:00'];
  
  const metricDatasets = {
    cpu: {
      name: 'CPU Utilization (%)',
      host: 'srv-db-mysql-01',
      unit: '%',
      current: '88.4%',
      status: 'Warning',
      color: '#f43f5e',
      points: [42, 48, 55, 62, 79, 91, 88.4],
      threshold: 80,
    },
    memory: {
      name: 'Memory Utilization (%)',
      host: 'srv-db-mysql-01',
      unit: '%',
      current: '94.2%',
      status: 'High Alert',
      color: '#fb923c',
      points: [78, 80, 83, 87, 91, 93.8, 94.2],
      threshold: 90,
    },
    network: {
      name: 'Network Traffic Inbound (eth0)',
      host: 'gw-ingress-edge-01',
      unit: 'Mbps',
      current: '420 Mbps',
      status: 'Normal',
      color: '#38bdf8',
      points: [120, 180, 240, 310, 390, 440, 420],
      threshold: 500,
    },
    poller: {
      name: 'Zabbix Poller Busy Processes',
      host: 'zabbix-server-core',
      unit: '%',
      current: '92.8%',
      status: 'Disaster',
      color: '#ef4444',
      points: [35, 42, 68, 75, 84, 91, 92.8],
      threshold: 75,
    },
  };

  const currentDataset = metricDatasets[activeMetricTab];

  return (
    <div className="bg-[#1f2228] border border-[#30343c] rounded-xl overflow-hidden shadow-lg flex flex-col h-full">
      {/* Header matching Sleek Interface */}
      <div className="bg-[#16191f] border-b border-[#30343c] px-5 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-2">
          <Activity className="w-4 h-4 text-purple-400" />
          <h3 className="text-xs uppercase tracking-widest text-[#8e9299] font-bold">
            Live Telemetry & Graph
          </h3>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center space-x-1 bg-[#1f2228] p-0.5 rounded border border-[#30343c]">
          <button
            onClick={() => setActiveMetricTab('cpu')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-all ${
              activeMetricTab === 'cpu' ? 'bg-purple-600 text-white' : 'text-[#8e9299] hover:text-[#d1d4db]'
            }`}
          >
            CPU
          </button>
          <button
            onClick={() => setActiveMetricTab('memory')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-all ${
              activeMetricTab === 'memory' ? 'bg-orange-600 text-white' : 'text-[#8e9299] hover:text-[#d1d4db]'
            }`}
          >
            Memory
          </button>
          <button
            onClick={() => setActiveMetricTab('network')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-all ${
              activeMetricTab === 'network' ? 'bg-blue-600 text-white' : 'text-[#8e9299] hover:text-[#d1d4db]'
            }`}
          >
            Net I/O
          </button>
          <button
            onClick={() => setActiveMetricTab('poller')}
            className={`px-2.5 py-0.5 rounded text-[10px] font-bold transition-all ${
              activeMetricTab === 'poller' ? 'bg-red-600 text-white' : 'text-[#8e9299] hover:text-[#d1d4db]'
            }`}
          >
            Poller
          </button>
        </div>
      </div>

      {/* Metric Details Bar */}
      <div className="bg-[#16191f]/60 px-5 py-2.5 border-b border-[#30343c] flex items-center justify-between text-xs">
        <div>
          <span className="text-[#8e9299] font-mono text-[11px]">Host: </span>
          <span className="text-white font-bold">{currentDataset.host}</span>
          <span className="mx-2 text-[#30343c]">|</span>
          <span className="text-[#8e9299]">{currentDataset.name}: </span>
          <span className="text-purple-400 font-mono font-bold">{currentDataset.current}</span>
        </div>

        <button
          onClick={() => onAskAIAboutMetric(currentDataset.name, currentDataset.host, currentDataset.current)}
          className="flex items-center space-x-1 px-3 py-1 rounded bg-[#2b2f36] hover:bg-purple-600 border border-[#3e434d] text-purple-300 hover:text-white font-bold text-[11px] transition-colors shadow-sm"
        >
          <Sparkles className="w-3 h-3" />
          <span>Analyze Spike with AI</span>
        </button>
      </div>

      {/* Interactive SVG Chart */}
      <div className="p-5 flex-1 flex flex-col justify-between bg-[#0e1014]">
        <div className="relative w-full h-36 flex items-end">
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <div className="border-b border-[#30343c] w-full" />
            <div className="border-b border-[#30343c] w-full" />
            <div className="border-b border-[#30343c] w-full" />
          </div>

          {/* SVG Polyline and Area */}
          <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 700 120">
            <defs>
              <linearGradient id={`grad-${activeMetricTab}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={currentDataset.color} stopOpacity="0.4" />
                <stop offset="100%" stopColor={currentDataset.color} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Threshold Line */}
            <line
              x1="0"
              y1={120 - currentDataset.threshold}
              x2="700"
              y2={120 - currentDataset.threshold}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth="1.5"
            />

            {/* Filled area */}
            <polygon
              points={`0,120 ${currentDataset.points.map((p, idx) => `${idx * 116.6},${120 - (p / 100) * 110}`).join(' ')} 700,120`}
              fill={`url(#grad-${activeMetricTab})`}
            />

            {/* Stroke Line */}
            <polyline
              fill="none"
              stroke={currentDataset.color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={currentDataset.points.map((p, idx) => `${idx * 116.6},${120 - (p / 100) * 110}`).join(' ')}
            />

            {/* Data Dots */}
            {currentDataset.points.map((p, idx) => (
              <circle
                key={idx}
                cx={idx * 116.6}
                cy={120 - (p / 100) * 110}
                r="4"
                fill="#ffffff"
                stroke={currentDataset.color}
                strokeWidth="2"
                className="hover:r-6 cursor-pointer transition-all"
              />
            ))}
          </svg>
        </div>

        {/* X-Axis labels */}
        <div className="flex justify-between text-[10px] font-mono text-[#8e9299] mt-2 border-t border-[#30343c] pt-1">
          {timePoints.map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
