import React, { useState } from 'react';
import { 
  BookOpen, 
  Terminal, 
  Copy, 
  Check, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  ArrowRight, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

export const InstallationGuide: React.FC = () => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCmd = (cmd: string, index: number) => {
    navigator.clipboard.writeText(cmd);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const steps = [
    {
      title: 'Step 1: Download and Extract Module Files',
      description: 'Place the widget directory into the Zabbix UI frontend modules path on your Zabbix web server.',
      command: `# 1. Create target directory inside Zabbix modules
sudo mkdir -p /usr/share/zabbix/ui/modules/zabbix-chatgpt-widget

# 2. Extract or clone files into the module folder
# (Or use the "Download Module (.zip)" button from the Source Code tab)
cd /usr/share/zabbix/ui/modules/zabbix-chatgpt-widget
# Ensure manifest.json, Widget.php, actions/, views/, assets/ are present here`,
    },
    {
      title: 'Step 2: Set Proper Web Server Ownership & Permissions',
      description: 'Ensure the PHP-FPM / Apache / Nginx web server user has read and execute permissions.',
      command: `# For Debian / Ubuntu (Apache or Nginx with www-data)
sudo chown -R www-data:www-data /usr/share/zabbix/ui/modules/zabbix-chatgpt-widget
sudo chmod -R 755 /usr/share/zabbix/ui/modules/zabbix-chatgpt-widget

# For RHEL / AlmaLinux / Rocky Linux (Apache or php-fpm)
sudo chown -R apache:apache /usr/share/zabbix/ui/modules/zabbix-chatgpt-widget
sudo chmod -R 755 /usr/share/zabbix/ui/modules/zabbix-chatgpt-widget

# If SELinux is enforcing on RHEL/CentOS, allow httpd outbound network connections to LLM APIs:
sudo setsebool -P httpd_can_network_connect 1`,
    },
    {
      title: 'Step 3: Scan and Enable Module in Zabbix Web UI',
      description: 'Register the new module within the Zabbix Administration menu.',
      command: `1. Open your browser and log into Zabbix Web Frontend with Super Admin credentials.
2. In the left navigation menu, go to:
   Administration -> General -> Modules
3. Click the "Scan directory" button in the upper-right corner.
4. Zabbix will discover "AI Copilot & ChatGPT Assistant" (Status: Disabled).
5. Click on the module row or click "Enable" to activate it.`,
    },
    {
      title: 'Step 4: Add AI Copilot Widget to Your Dashboard',
      description: 'Place the AI Copilot onto any monitoring dashboard.',
      command: `1. Go to Monitoring -> Dashboard.
2. Open an existing dashboard or click "Create dashboard".
3. Click "Edit dashboard" (top right), then click "Add widget".
4. From the "Type" dropdown, choose "AI Copilot Assistant".
5. Set Name: "AI SRE Copilot", select Provider (Gemini / OpenAI / Ollama), and click "Apply".
6. Click "Save changes" on the top right of the dashboard.`,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-xl p-6 shadow-xl">
        <div className="flex items-center space-x-2 text-purple-400 font-bold text-xs uppercase tracking-widest">
          <BookOpen className="w-4 h-4" />
          <span>OFFICIAL DEPLOYMENT MANUAL</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
          How to Install & Configure Zabbix AI Copilot Widget
        </h2>
        <p className="text-xs sm:text-sm text-[#8e9299] mt-1.5 leading-relaxed">
          Follow these quick steps to deploy the AI Copilot widget on Zabbix 6.0 LTS, 6.4, 7.0 LTS, 7.2, and 7.4. All requests are proxied securely server-side through Zabbix backend without exposing API keys to user browsers.
        </p>
      </div>

      {/* Steps List */}
      <div className="space-y-4">
        {steps.map((step, idx) => (
          <div key={idx} className="bg-[#1f2228] border border-[#30343c] rounded-xl p-5 shadow-lg space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center font-bold">
                    {idx + 1}
                  </span>
                  {step.title}
                </h3>
                <p className="text-xs text-[#8e9299] mt-1 pl-8">
                  {step.description}
                </p>
              </div>

              <button
                onClick={() => handleCopyCmd(step.command, idx)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#2b2f36] hover:bg-[#3e434d] border border-[#3e434d] rounded-lg text-xs text-[#d1d4db] transition-colors"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400" />
                    <span className="text-green-400 font-bold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Commands</span>
                  </>
                )}
              </button>
            </div>

            <div className="bg-[#0e1014] border border-[#30343c] rounded-lg p-3.5 font-mono text-xs text-[#d1d4db] overflow-x-auto leading-relaxed">
              <pre><code>{step.command}</code></pre>
            </div>
          </div>
        ))}
      </div>

      {/* Troubleshooting & FAQ */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-xl p-5 shadow-lg space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-orange-400" />
          Troubleshooting & Important Notes
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#d1d4db]">
          <div className="bg-[#16191f] border border-[#30343c] p-3.5 rounded-lg space-y-1.5">
            <strong className="text-orange-300 font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> PHP cURL Extension Required
            </strong>
            <p className="text-[#8e9299]">
              Ensure <code className="text-white font-mono">php-curl</code> is installed on your web server:
              <br /><code className="text-purple-400 font-mono">sudo apt install php-curl</code> or <code className="text-purple-400 font-mono">sudo dnf install php-common</code>
            </p>
          </div>

          <div className="bg-[#16191f] border border-[#30343c] p-3.5 rounded-lg space-y-1.5">
            <strong className="text-blue-300 font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Local Private LLM with Ollama
            </strong>
            <p className="text-[#8e9299]">
              To keep all monitoring telemetry 100% inside your air-gapped network, set the provider to Ollama with endpoint <code className="text-white font-mono">http://127.0.0.1:11434/api/generate</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
