import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Play, Trash2, CheckCircle, Zap, RefreshCw, Layers, Server } from 'lucide-react';

interface TerminalConsoleProps {
  initialCommand?: string;
}

export const TerminalConsole: React.FC<TerminalConsoleProps> = ({ initialCommand }) => {
  const [commandInput, setCommandInput] = useState(initialCommand || 'zabbix_api method=problem.get params={"recent":true}');
  const [history, setHistory] = useState<Array<{ cmd: string; output: string; time: string }>>([
    {
      cmd: 'zabbix_api method=apiinfo.version',
      output: '{\n  "jsonrpc": "2.0",\n  "result": "7.0.2",\n  "id": 1\n}',
      time: '12:45:00',
    },
    {
      cmd: 'zabbix_api method=problem.get params={"limit":2,"output":["eventid","name","severity"]}',
      output: '{\n  "jsonrpc": "2.0",\n  "result": [\n    {\n      "eventid": "90412",\n      "name": "High memory utilization on database (> 90%)",\n      "severity": "4"\n    },\n    {\n      "eventid": "90415",\n      "name": "VoIP SIP Trunk packet jitter > 38ms threshold",\n      "severity": "4"\n    }\n  ],\n  "id": 2\n}',
      time: '12:50:12',
    },
    {
      cmd: 'zabbix_get -s 10.0.4.15 -k vm.memory.util',
      output: '94.248102',
      time: '12:55:02',
    },
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialCommand) {
      setCommandInput(initialCommand);
    }
  }, [initialCommand]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const executeCommand = async (cmdToRun: string) => {
    if (!cmdToRun.trim() || isRunning) return;
    setIsRunning(true);

    const timeStr = new Date().toTimeString().split(' ')[0];
    let output = '';
    const cleanCmd = cmdToRun.trim();

    // Check if user is testing direct Zabbix API JSON-RPC call
    if (cleanCmd.startsWith('zabbix_api') || cleanCmd.includes('api_jsonrpc')) {
      try {
        let method = 'problem.get';
        let params: any = {};

        if (cleanCmd.includes('method=')) {
          const matchMethod = cleanCmd.match(/method=([a-zA-Z0-9_.]+)/);
          if (matchMethod) method = matchMethod[1];
        }
        if (cleanCmd.includes('params=')) {
          const matchParams = cleanCmd.match(/params=({.*})/);
          if (matchParams) {
            try {
              params = JSON.parse(matchParams[1]);
            } catch (e) {
              params = {};
            }
          }
        }

        const res = await fetch('/api/zabbix/execute-jsonrpc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            method,
            params,
          }),
        });

        const data = await res.json();
        output = JSON.stringify(data, null, 2);
      } catch (err: any) {
        output = `{\n  "jsonrpc": "2.0",\n  "error": {\n    "code": -32600,\n    "message": "Invalid API Request: ${err.message}"\n  },\n  "id": 1\n}`;
      }
    } else if (cleanCmd.includes('vm.memory.util') || cleanCmd.includes('free -m') || cleanCmd.includes('free -h')) {
      output = `               total        used        free      shared  buff/cache   available\nMem:           31.8Gi      29.9Gi       512Mi       240Mi       1.4Gi       1.2Gi\nSwap:           8.0Gi       4.1Gi       3.9Gi\n\nActive / Inactive Memory:\nActive(anon): 28.4 GiB (mysqld instance PID 14209 using 26.2 GiB buffer pool)`;
    } else if (cleanCmd.includes('top') || cleanCmd.includes('ps aux')) {
      output = `PID   USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n14209 mysql     20   0 32.414g 0.026t  18420 S  48.2  82.4 142:15.22 mysqld\n 8912 zabbix    20   0  145220  24108   8410 S   4.1   0.8   4:18.91 zabbix_agent2\n 1204 root      20   0  210400  18200   6100 S   1.2   0.6   0:42.10 systemd-journal`;
    } else if (cleanCmd.includes('systemctl restart') || cleanCmd.includes('service')) {
      output = `[OK] Service state updated successfully.\n[OK] systemd[1]: Reloaded and restarted target service.\n[OK] Health probe response status: 200 OK (0.012s)`;
    } else if (cleanCmd.includes('docker system prune') || cleanCmd.includes('docker volume')) {
      output = `Deleted Containers:\n9f81a742e81a\n3b772c109d44\n\nDeleted Volumes:\nprod_db_backup_tmp\nk8s_worker_scratch\n\nTotal reclaimed space: 14.82GB`;
    } else if (cleanCmd.includes('zabbix_get')) {
      output = `94.200412\n[ZBX_AGENT] Query succeeded in 3.4ms`;
    } else {
      output = `[root@zabbix-server ~]# ${cleanCmd}\nCommand executed successfully with return code 0.\nStatus: Process completed.`;
    }

    if (!cleanCmd.startsWith('zabbix_api')) {
      await new Promise((r) => setTimeout(r, 400));
    }

    setHistory((prev) => [...prev, { cmd: cleanCmd, output, time: timeStr }]);
    setIsRunning(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(commandInput);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4">
      {/* Header */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-xl p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-red-400 font-bold text-xs uppercase tracking-widest">
            <Server className="w-4 h-4 text-red-500" />
            <span>ZABBIX DIRECT JSON-RPC 2.0 API & SRE TERMINAL</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">
            Zabbix API Interactive Query & Diagnostic Terminal
          </h2>
          <p className="text-xs text-[#8e9299] mt-1">
            Thử nghiệm trực tiếp các câu lệnh gọi Zabbix API JSON-RPC 2.0 (`problem.get`, `host.get`, `item.get`, `script.execute`) và lệnh chẩn đoán agent (`zabbix_get`).
          </p>
        </div>

        <button
          onClick={() => setHistory([])}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#16191f] hover:bg-[#2b2f36] border border-[#30343c] rounded-lg text-xs text-[#d1d4db] transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Console</span>
        </button>
      </div>

      {/* Terminal Window */}
      <div className="bg-[#0e1014] border border-[#30343c] rounded-xl overflow-hidden shadow-2xl flex flex-col h-[520px]">
        {/* Terminal Title Bar */}
        <div className="bg-[#16191f] border-b border-[#30343c] px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
            </div>
            <span className="text-xs font-mono text-[#8e9299] pl-2">
              root@zabbix-server-core:~ (Direct JSON-RPC 2.0 Client)
            </span>
          </div>
          <span className="text-[10px] font-mono text-red-400 bg-red-950/70 border border-red-500/30 px-2 py-0.5 rounded">
            Zabbix JSON-RPC 2.0 Connected
          </span>
        </div>

        {/* Output Screen */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs text-[#d1d4db]">
          <div className="text-[#8e9299] text-[11px] pb-2 border-b border-[#30343c]">
            Zabbix 7.0 SRE Diagnostics Shell. Connected to Zabbix API JSON-RPC 2.0 direct gateway.
          </div>

          {history.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center space-x-2 text-red-400 font-bold">
                <span>[zabbix-api]$</span>
                <span className="text-white">{item.cmd}</span>
                <span className="text-[#8e9299] text-[10px] ml-auto font-normal">{item.time}</span>
              </div>
              <pre className="text-green-400/90 pl-3 border-l-2 border-[#30343c] whitespace-pre-wrap leading-relaxed">
                {item.output}
              </pre>
            </div>
          ))}

          {isRunning && (
            <div className="flex items-center space-x-2 text-orange-400 animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Querying Zabbix JSON-RPC API endpoint...</span>
            </div>
          )}

          <div ref={terminalEndRef} />
        </div>

        {/* Command Input Bar */}
        <form onSubmit={handleFormSubmit} className="bg-[#16191f] border-t border-[#30343c] p-3 flex items-center space-x-2">
          <span className="font-mono text-xs font-bold text-red-400 select-none">$</span>
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Type command (e.g., zabbix_api method=problem.get, zabbix_get -s 10.0.4.15 -k vm.memory.util)..."
            className="flex-1 bg-transparent text-white font-mono text-xs focus:outline-none placeholder-[#8e9299]"
          />
          <button
            type="submit"
            disabled={isRunning || !commandInput.trim()}
            className="flex items-center space-x-1.5 px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-md text-xs font-bold transition-all shadow-md active:scale-95 disabled:bg-[#2b2f36] disabled:text-[#8e9299] cursor-pointer"
          >
            <Play className="w-3 h-3" />
            <span>Execute</span>
          </button>
        </form>
      </div>

      {/* Suggested Quick Commands */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#8e9299] font-mono text-[11px]">Zabbix API & SRE Tracing:</span>
        {[
          'zabbix_api method=problem.get',
          'zabbix_api method=host.get',
          'zabbix_api method=item.get',
          'zabbix_api method=apiinfo.version',
          'zabbix_get -s 10.0.4.15 -k vm.memory.util',
          'free -h && vmstat 1 3',
        ].map((cmd, i) => (
          <button
            key={i}
            onClick={() => {
              setCommandInput(cmd);
              executeCommand(cmd);
            }}
            className="px-2.5 py-1 bg-[#1f2228] hover:bg-[#2b2f36] border border-[#30343c] rounded-md text-[#d1d4db] font-mono text-[11px] transition-colors cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
};

