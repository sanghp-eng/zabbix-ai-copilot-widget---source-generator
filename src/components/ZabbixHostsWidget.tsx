import React from 'react';
import { Server, CheckCircle2, XCircle, AlertTriangle, Sparkles, Cpu, HardDrive } from 'lucide-react';
import { ZabbixHost } from '../types';

interface ZabbixHostsWidgetProps {
  hosts: ZabbixHost[];
  onSelectHostForAI: (host: ZabbixHost) => void;
}

export const ZabbixHostsWidget: React.FC<ZabbixHostsWidgetProps> = ({
  hosts,
  onSelectHostForAI,
}) => {
  return (
    <div className="bg-[#1f2228] border border-[#30343c] rounded-xl overflow-hidden shadow-lg flex flex-col h-full">
      {/* Header */}
      <div className="bg-[#16191f] border-b border-[#30343c] px-5 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Server className="w-4 h-4 text-blue-400" />
          <h3 className="text-xs uppercase tracking-widest text-[#8e9299] font-bold">
            Host Availability & Telemetry
          </h3>
        </div>
      </div>

      {/* Host table */}
      <div className="flex-1 overflow-x-auto overflow-y-auto max-h-[300px]">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#16191f] text-[#8e9299] font-mono text-[10px] uppercase tracking-wider border-b border-[#30343c] sticky top-0 z-10">
            <tr>
              <th className="py-2.5 px-3">Host Name & Group</th>
              <th className="py-2.5 px-3">IP Interface</th>
              <th className="py-2.5 px-3">CPU</th>
              <th className="py-2.5 px-3">Memory</th>
              <th className="py-2.5 px-3">Disk</th>
              <th className="py-2.5 px-3">Agent</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#30343c] text-[#d1d4db]">
            {hosts.map((host) => (
              <tr key={host.id} className="hover:bg-[#2b2f36]/60 transition-colors">
                <td className="py-2.5 px-3">
                  <div className="font-bold text-white">{host.name}</div>
                  <div className="text-[10px] text-[#8e9299] font-mono">{host.group} ({host.os})</div>
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-[#8e9299]">
                  {host.interfaces[0]}
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center space-x-1.5">
                    <span className={`font-mono font-bold ${host.cpuUtil > 80 ? 'text-red-400' : 'text-[#d1d4db]'}`}>
                      {host.cpuUtil}%
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-3">
                  <span className={`font-mono font-bold ${host.memoryUtil > 90 ? 'text-red-400' : host.memoryUtil > 75 ? 'text-orange-400' : 'text-[#d1d4db]'}`}>
                    {host.memoryUtil}%
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <span className={`font-mono font-bold ${host.diskUtil > 90 ? 'text-red-400' : 'text-[#d1d4db]'}`}>
                    {host.diskUtil}%
                  </span>
                </td>
                <td className="py-2.5 px-3">
                  <div className="flex items-center space-x-1">
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-green-950/80 text-green-400 border border-green-500/30">
                      ZBX
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#16191f] text-[#8e9299] border border-[#30343c]">
                      SNMP
                    </span>
                  </div>
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    onClick={() => onSelectHostForAI(host)}
                    className="px-2.5 py-1 bg-[#2b2f36] hover:bg-purple-600 border border-[#3e434d] text-[#d1d4db] hover:text-white rounded text-[11px] font-bold transition-all"
                    title="Audit host with Copilot"
                  >
                    ⚡ Audit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
