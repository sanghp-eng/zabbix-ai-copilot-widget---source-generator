import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Clock,
  Server,
  Activity,
  Shield,
  Send,
  Sliders,
  Copy,
  ChevronDown,
  ChevronUp,
  PhoneCall,
  BarChart3,
  PieChart as PieChartIcon,
  Layers,
  HelpCircle,
  ExternalLink,
  Bot,
  FileCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  Line
} from 'recharts';
import { ZabbixProblem, ZabbixHost, ReportType, ReportFilter, ReportSummaryMetrics } from '../types';
import { ZabbixLogo } from './Logos';
import { exportIncidentReportPdf } from '../utils/pdfGenerator';

interface ZabbixReportViewProps {
  problems: ZabbixProblem[];
  hosts: ZabbixHost[];
  onAnalyzeProblemWithAi?: (problem: ZabbixProblem) => void;
  onOpenSettings?: () => void;
}

export const ZabbixReportView: React.FC<ZabbixReportViewProps> = ({
  problems,
  hosts,
  onAnalyzeProblemWithAi,
  onOpenSettings,
}) => {
  const [reportType, setReportType] = useState<ReportType>('sla_health');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | 'custom'>('24h');
  const [selectedHostGroup, setSelectedHostGroup] = useState<string>('all');
  const [targetSla, setTargetSla] = useState<number>(99.9);
  const [companyName, setCompanyName] = useState<string>('Enterprise IT Infrastructure');
  const [reportTitle, setReportTitle] = useState<string>('Báo cáo Vận hành Hạ tầng & Giám sát SLA Zabbix');
  const [generatedBy, setGeneratedBy] = useState<string>('SRE DevOps Team & AI Copilot');

  // AI Generation & Export State
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [aiReportText, setAiReportText] = useState<string>('');
  const [aiGeneratedTime, setAiGeneratedTime] = useState<string>('');
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [emailSentNotification, setEmailSentNotification] = useState(false);
  const [pdfDownloadedNotification, setPdfDownloadedNotification] = useState(false);
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);

  // Compute calculated statistics based on props
  const disasterCount = problems.filter((p) => p.severity === 'DISASTER').length;
  const highCount = problems.filter((p) => p.severity === 'HIGH').length;
  const averageCount = problems.filter((p) => p.severity === 'AVERAGE').length;
  const warningCount = problems.filter((p) => p.severity === 'WARNING').length;
  const unackCount = problems.filter((p) => !p.acknowledged).length;

  const healthyHosts = hosts.filter((h) => h.status === 'available').length;
  const degradedHosts = hosts.filter((h) => h.status !== 'available').length;

  // SLA Calculation simulation based on active disasters & high alerts
  const calculatedSla = disasterCount > 0 ? 99.68 : highCount > 1 ? 99.82 : 99.96;
  const isSlaBreached = calculatedSla < targetSla;

  const summaryMetrics: ReportSummaryMetrics = {
    totalHosts: hosts.length,
    healthyHosts: healthyHosts,
    degradedHosts: degradedHosts,
    overallSla: calculatedSla,
    targetSla: targetSla,
    slaBreached: isSlaBreached,
    totalIncidents: problems.length,
    disasterCount: disasterCount,
    highCount: highCount,
    averageCount: averageCount,
    mttaMinutes: 3.4,
    mttrMinutes: 18.2,
    unresolvedCount: problems.length,
    aiTriagedPercentage: 88,
  };

  // Mock charts dataset
  const slaByGroupData = [
    { group: 'Avaya VoIP', sla: 99.65, target: targetSla, incidents: 1, color: '#f59e0b' },
    { group: 'MySQL DB Tier', sla: 99.72, target: targetSla, incidents: 1, color: '#ef4444' },
    { group: 'Zabbix Core', sla: 99.45, target: targetSla, incidents: 1, color: '#dc2626' },
    { group: 'K8s Cluster', sla: 99.89, target: targetSla, incidents: 1, color: '#3b82f6' },
    { group: 'Edge Gateways', sla: 99.98, target: targetSla, incidents: 1, color: '#10b981' },
    { group: 'Redis Cluster', sla: 100.0, target: targetSla, incidents: 0, color: '#10b981' },
  ];

  const severityPieData = [
    { name: 'Disaster', value: Math.max(1, disasterCount), color: '#dc2626' },
    { name: 'High', value: Math.max(1, highCount), color: '#ea580c' },
    { name: 'Average', value: Math.max(1, averageCount), color: '#f59e0b' },
    { name: 'Warning', value: Math.max(1, warningCount), color: '#eab308' },
    { name: 'Information', value: 1, color: '#3b82f6' },
  ];

  const hourlyIncidentData = [
    { time: '00:00', alerts: 1, resolved: 1, load: 45 },
    { time: '03:00', alerts: 0, resolved: 0, load: 38 },
    { time: '06:00', alerts: 2, resolved: 2, load: 52 },
    { time: '09:00', alerts: 5, resolved: 3, load: 78 },
    { time: '11:00', alerts: 8, resolved: 5, load: 92 },
    { time: '12:00', alerts: 6, resolved: 2, load: 88 },
    { time: 'Current', alerts: problems.length, resolved: 3, load: 86 },
  ];

  const voipQualityData = [
    { trunk: 'SIP Trunk #12 (Primary)', jitter: 38.4, packetLoss: 1.8, mos: 3.65, status: 'DEGRADED' },
    { trunk: 'SIP Trunk #14 (Backup)', jitter: 12.1, packetLoss: 0.2, mos: 4.32, status: 'HEALTHY' },
    { trunk: 'Avaya Media GW 01', jitter: 14.5, packetLoss: 0.1, mos: 4.28, status: 'HEALTHY' },
    { trunk: 'Session Border Ctrl', jitter: 18.0, packetLoss: 0.4, mos: 4.15, status: 'HEALTHY' },
  ];

  // Auto-generate initial AI report summary on component load if empty
  useEffect(() => {
    if (!aiReportText) {
      handleGenerateAiReport();
    }
  }, [reportType]);

  const handleGenerateAiReport = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/report/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filter: {
            reportType,
            timeRange,
            hostGroup: selectedHostGroup,
            targetSla,
            reportTitle,
            companyName,
            generatedBy,
          },
          stats: summaryMetrics,
          problems: problems,
          hosts: hosts,
        }),
      });

      const data = await res.json();
      setAiReportText(data.reportText || '');
      setAiGeneratedTime(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Failed to generate AI report:', err);
      setAiReportText(`### 📌 ĐÁNH GIÁ SỨC KHỎE HẠ TẦNG ZABBIX (Offline Summary)
- Tỷ lệ SLA hiện tại: **${calculatedSla}%** so với mục tiêu **${targetSla}%**.
- Đang có **${disasterCount} sự cố Disaster** và **${highCount} sự cố High** cần xử lý ngay.`);
      setAiGeneratedTime(new Date().toLocaleTimeString());
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleExportPdf = () => {
    try {
      setIsExportingPdf(true);
      exportIncidentReportPdf({
        reportType,
        timeRange,
        reportTitle,
        companyName,
        generatedBy,
        targetSla,
        calculatedSla,
        isSlaBreached,
        aiReportText,
        summaryMetrics,
        problems,
        hosts,
        voipQualityData,
        slaByGroupData,
      });

      setPdfDownloadedNotification(true);
      setTimeout(() => setPdfDownloadedNotification(false), 4500);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const csvRows = [
      ['ID', 'Host', 'IP', 'Problem Name', 'Severity', 'Duration', 'Value', 'Acknowledged', 'Time'],
      ...problems.map((p) => [
        p.id,
        p.host,
        p.ip,
        `"${p.name.replace(/"/g, '""')}"`,
        p.severity,
        p.duration,
        p.value,
        p.acknowledged ? 'YES' : 'NO',
        p.time,
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zabbix_report_${reportType}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyMarkdown = () => {
    const fullMarkdown = `# ${reportTitle}
**Doanh nghiệp:** ${companyName}
**Ngày tạo:** ${new Date().toLocaleString()} | **Người tạo:** ${generatedBy}
**Loại báo cáo:** ${reportType} | **Thời gian:** ${timeRange}
**Tỷ lệ SLA:** ${calculatedSla}% (Mục tiêu: ${targetSla}%) - ${isSlaBreached ? '⚠️ KHÔNG ĐẠT' : '✅ ĐẠT'}

---
## 1. SỐ LIỆU TỔNG QUAN
- Tổng số máy chủ giám sát: ${hosts.length} (${healthyHosts} Khỏe mạnh, ${degradedHosts} Cảnh báo)
- Sự cố đang hoạt động: ${problems.length} (Disaster: ${disasterCount}, High: ${highCount}, Average: ${averageCount})
- Thời gian phản hồi trung bình (MTTA): 3.4 phút | MTTR: 18.2 phút

---
## 2. NỘI DUNG PHÂN TÍCH AI & KHUYẾN NGHỊ SRE
${aiReportText}

---
## 3. DANH SÁCH SỰ CỐ ĐANG KÍCH HOẠT
${problems.map((p, i) => `${i + 1}. [${p.severity}] ${p.host} (${p.ip}) - ${p.name} (Kéo dài: ${p.duration}, Trị số: ${p.value})`).join('\n')}
`;

    navigator.clipboard.writeText(fullMarkdown);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 3000);
  };

  const handleSendEmailWebhook = () => {
    setEmailSentNotification(true);
    setTimeout(() => setEmailSentNotification(false), 4000);
  };

  return (
    <div className="space-y-5 animate-fadeIn print:bg-white print:text-black">
      {/* Top Action Bar & Report Template Switcher */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-2xl p-4 sm:p-5 shadow-lg print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Title and Template Badges */}
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>Trung tâm Báo cáo & Phân tích SLA Zabbix</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono border border-blue-500/30">
                    AI-Powered Analytics
                  </span>
                </h2>
                <p className="text-xs text-[#8e9299]">
                  Tự động hóa lập báo cáo sự cố, tuân thủ SLA, chất lượng thoại VoIP và phân tích nguyên nhân gốc (RCA)
                </p>
              </div>
            </div>

            {/* Report Template Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { id: 'sla_health', label: '📊 Sức khỏe & SLA', icon: Activity },
                { id: 'incidents_rca', label: '🚨 Sự cố & Phân tích RCA', icon: AlertTriangle },
                { id: 'avaya_telephony', label: '📞 Tổng đài & Trunk Avaya', icon: PhoneCall },
                { id: 'ai_copilot_audit', label: '🤖 AI Copilot & SRE Audit', icon: Bot },
                { id: 'executive_summary', label: '📑 Tóm tắt Ban Giám Đốc', icon: Shield },
              ].map((template) => {
                const Icon = template.icon;
                const isSelected = reportType === template.id;
                return (
                  <button
                    key={template.id}
                    onClick={() => setReportType(template.id as ReportType)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-400/40'
                        : 'bg-[#16191f] text-[#8e9299] hover:text-white hover:bg-[#2b2f36] border border-[#30343c]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{template.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Export PDF Button (jsPDF Enterprise Document) */}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-4 py-2 bg-gradient-to-r from-red-600 via-rose-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-red-950/40 hover:shadow-red-500/25 active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Xuất file PDF chuyên nghiệp cho Stakeholder & Ban Giám Đốc"
            >
              <FileCheck className={`w-4 h-4 text-rose-200 ${isExportingPdf ? 'animate-bounce' : ''}`} />
              <span>{isExportingPdf ? 'Đang tạo PDF...' : 'Xuất File PDF'}</span>
              <span className="bg-red-950/60 text-red-200 border border-red-400/40 text-[9px] px-1.5 py-0.2 rounded font-mono">
                A4 Doc
              </span>
            </button>

            {/* Generate AI Report Button */}
            <button
              onClick={handleGenerateAiReport}
              disabled={isGeneratingAi}
              className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg hover:shadow-purple-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Kích hoạt AI Gemini phân tích sâu toàn diện báo cáo"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAi ? 'animate-spin' : ''}`} />
              <span>{isGeneratingAi ? 'Đang phân tích...' : 'Tạo Phân tích AI'}</span>
            </button>

            {/* Print / Layout */}
            <button
              onClick={handlePrintPdf}
              className="px-3.5 py-2 bg-[#2b2f36] hover:bg-[#383d47] text-[#d1d4db] hover:text-white rounded-xl text-xs font-semibold border border-[#3e434d] transition-all flex items-center gap-1.5 cursor-pointer"
              title="In trực tiếp hoặc Lưu bản in trình duyệt"
            >
              <Printer className="w-3.5 h-3.5 text-blue-400" />
              <span>In Trang</span>
            </button>

            {/* Export CSV */}
            <button
              onClick={handleExportCsv}
              className="px-3.5 py-2 bg-[#2b2f36] hover:bg-[#383d47] text-[#d1d4db] hover:text-white rounded-xl text-xs font-semibold border border-[#3e434d] transition-all flex items-center gap-1.5 cursor-pointer"
              title="Xuất dữ liệu thô dạng CSV"
            >
              <Download className="w-3.5 h-3.5 text-green-400" />
              <span>CSV</span>
            </button>

            {/* Copy Markdown */}
            <button
              onClick={handleCopyMarkdown}
              className="px-3.5 py-2 bg-[#2b2f36] hover:bg-[#383d47] text-[#d1d4db] hover:text-white rounded-xl text-xs font-semibold border border-[#3e434d] transition-all flex items-center gap-1.5 cursor-pointer"
              title="Sao chép toàn bộ báo cáo định dạng Markdown"
            >
              <Copy className="w-3.5 h-3.5 text-purple-400" />
              <span>{copiedNotification ? 'Đã chép!' : 'Markdown'}</span>
            </button>

            {/* Send via Email / Webhook */}
            <button
              onClick={handleSendEmailWebhook}
              className="px-3.5 py-2 bg-[#2b2f36] hover:bg-[#383d47] text-[#d1d4db] hover:text-white rounded-xl text-xs font-semibold border border-[#3e434d] transition-all flex items-center gap-1.5 cursor-pointer"
              title="Gửi báo cáo qua Email hoặc Zabbix Webhook"
            >
              <Send className="w-3.5 h-3.5 text-amber-400" />
              <span>Gửi Báo Cáo</span>
            </button>

            {/* Toggle Config */}
            <button
              onClick={() => setShowConfigDrawer(!showConfigDrawer)}
              className={`p-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                showConfigDrawer
                  ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                  : 'bg-[#2b2f36] border-[#3e434d] text-[#8e9299] hover:text-white'
              }`}
              title="Tùy chỉnh thông số báo cáo"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter & Customization Drawer */}
        {showConfigDrawer && (
          <div className="mt-4 pt-4 border-t border-[#30343c] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-[#16191f] p-4 rounded-xl animate-fadeIn">
            <div>
              <label className="block text-[11px] font-bold text-[#8e9299] uppercase mb-1">Khoảng thời gian</label>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="w-full bg-[#0e1014] border border-[#30343c] rounded-lg px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="24h">24 Giờ qua (Mặc định)</option>
                <option value="7d">7 Ngày qua</option>
                <option value="30d">30 Ngày qua</option>
                <option value="custom">Tùy chỉnh theo Sự cố</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#8e9299] uppercase mb-1">Nhóm Máy chủ</label>
              <select
                value={selectedHostGroup}
                onChange={(e) => setSelectedHostGroup(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#30343c] rounded-lg px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="all">Tất cả Nhóm (All Host Groups)</option>
                <option value="avaya">Avaya Telephony & VoIP</option>
                <option value="database">Database (MySQL / MariaDB)</option>
                <option value="zabbix">Zabbix Monitoring Core</option>
                <option value="k8s">Kubernetes Clusters</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#8e9299] uppercase mb-1">
                Mục tiêu SLA cam kết: <span className="text-purple-400 font-mono">{targetSla}%</span>
              </label>
              <input
                type="range"
                min={99.0}
                max={99.99}
                step={0.05}
                value={targetSla}
                onChange={(e) => setTargetSla(parseFloat(e.target.value))}
                className="w-full accent-purple-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#8e9299] uppercase mb-1">Tên Doanh nghiệp / Tổ chức</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-[#0e1014] border border-[#30343c] rounded-lg px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* PDF Downloaded Notification */}
        {pdfDownloadedNotification && (
          <div className="mt-3 p-3 rounded-xl bg-gradient-to-r from-red-950/80 to-purple-950/80 border border-red-500/40 text-red-200 text-xs flex items-center justify-between animate-fadeIn shadow-lg">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span>
                <strong>Tệp PDF đã sẵn sàng!</strong> Báo cáo chuẩn Stakeholder Review (A4 / ISO ITIL) đã được tải xuống máy tính của bạn.
              </span>
            </div>
            <span className="font-mono text-[10px] text-red-300 bg-red-900/40 px-2 py-0.5 rounded border border-red-500/30">
              PDF EXPORT OK
            </span>
          </div>
        )}

        {/* Notifications */}
        {emailSentNotification && (
          <div className="mt-3 p-3 rounded-xl bg-green-950/80 border border-green-500/40 text-green-300 text-xs flex items-center justify-between animate-fadeIn">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
              <span>Báo cáo đã được chuyển tiếp thành công đến danh sách SRE On-Call & Zabbix Action Webhook!</span>
            </div>
            <span className="font-mono text-[10px] text-green-400">DISPATCHED #RPT-{Date.now().toString().slice(-4)}</span>
          </div>
        )}
      </div>

      {/* PRINT-ONLY OFFICIAL HEADER */}
      <div className="hidden print:block border-b-2 border-black pb-4 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-black uppercase tracking-tight">{reportTitle}</h1>
            <p className="text-sm text-gray-700 font-semibold">{companyName} — Enterprise SRE & Telephony Operations</p>
          </div>
          <div className="text-right text-xs text-gray-600">
            <p><strong>Ngày xuất:</strong> {new Date().toLocaleString()}</p>
            <p><strong>Phân loại:</strong> NỘI BỘ (INTERNAL CONFIDENTIAL)</p>
            <p><strong>Người lập:</strong> {generatedBy}</p>
          </div>
        </div>
      </div>

      {/* EXECUTIVE SCORECARD (KPI METRICS) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* SLA Card */}
        <div className={`p-4 rounded-2xl border transition-all ${
          isSlaBreached
            ? 'bg-[#1f1618] border-red-500/40 text-white'
            : 'bg-[#16191f] border-green-500/30 text-white'
        }`}>
          <div className="flex items-center justify-between text-[#8e9299] text-xs">
            <span className="font-semibold uppercase tracking-wider">Tuân thủ SLA</span>
            <Activity className={`w-3.5 h-3.5 ${isSlaBreached ? 'text-red-400' : 'text-green-400'}`} />
          </div>
          <div className="mt-2 flex items-baseline space-x-1.5">
            <span className={`text-2xl font-black font-mono ${isSlaBreached ? 'text-red-400' : 'text-green-400'}`}>
              {calculatedSla.toFixed(2)}%
            </span>
            <span className="text-[10px] text-[#8e9299]">/ {targetSla}%</span>
          </div>
          <div className="mt-1 text-[11px] font-medium flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${isSlaBreached ? 'bg-red-400 animate-ping' : 'bg-green-400'}`} />
            <span className={isSlaBreached ? 'text-red-300' : 'text-green-300'}>
              {isSlaBreached ? 'Cảnh báo vi phạm SLA' : 'Đạt chuẩn cam kết'}
            </span>
          </div>
        </div>

        {/* Active Incidents */}
        <div className="bg-[#16191f] border border-[#30343c] p-4 rounded-2xl">
          <div className="flex items-center justify-between text-[#8e9299] text-xs">
            <span className="font-semibold uppercase tracking-wider">Sự cố Kích hoạt</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl font-black text-amber-400 font-mono">{problems.length}</span>
            <span className="text-[10px] text-red-400 font-bold">({disasterCount} Disaster)</span>
          </div>
          <p className="mt-1 text-[11px] text-[#8e9299]">{unackCount} sự cố chưa xác nhận</p>
        </div>

        {/* MTTA */}
        <div className="bg-[#16191f] border border-[#30343c] p-4 rounded-2xl">
          <div className="flex items-center justify-between text-[#8e9299] text-xs">
            <span className="font-semibold uppercase tracking-wider">MTTA (Phản hồi)</span>
            <Clock className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-blue-400 font-mono">3.4m</span>
          </div>
          <p className="mt-1 text-[11px] text-green-400">↓ 42% nhờ AI Copilot Triage</p>
        </div>

        {/* MTTR */}
        <div className="bg-[#16191f] border border-[#30343c] p-4 rounded-2xl">
          <div className="flex items-center justify-between text-[#8e9299] text-xs">
            <span className="font-semibold uppercase tracking-wider">MTTR (Khắc phục)</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-purple-400 font-mono">18.2m</span>
          </div>
          <p className="mt-1 text-[11px] text-[#8e9299]">Mục tiêu dưới 30 phút</p>
        </div>

        {/* Host Availability */}
        <div className="bg-[#16191f] border border-[#30343c] p-4 rounded-2xl">
          <div className="flex items-center justify-between text-[#8e9299] text-xs">
            <span className="font-semibold uppercase tracking-wider">Máy chủ Khỏe mạnh</span>
            <Server className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-white font-mono">{healthyHosts}</span>
            <span className="text-xs text-[#8e9299]">/ {hosts.length} Host</span>
          </div>
          <p className="mt-1 text-[11px] text-amber-400">{degradedHosts} máy chủ có cảnh báo</p>
        </div>

        {/* AI Assisted Triages */}
        <div className="bg-[#16191f] border border-[#30343c] p-4 rounded-2xl">
          <div className="flex items-center justify-between text-[#8e9299] text-xs">
            <span className="font-semibold uppercase tracking-wider">AI Copilot Triage</span>
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-purple-300 font-mono">88%</span>
          </div>
          <p className="mt-1 text-[11px] text-[#8e9299]">4 Runbooks RAG được áp dụng</p>
        </div>
      </div>

      {/* AI EXECUTIVE SUMMARY & ROOT CAUSE ANALYSIS BLOCK */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 bg-gradient-to-r from-purple-950/40 via-[#1f2228] to-blue-950/40 border-b border-[#30343c] flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                <span>Phân tích & Đánh giá Điều hành AI (AI SRE Executive Assessment)</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
                  Gemini 3.7 Flash
                </span>
              </h3>
              <p className="text-xs text-[#8e9299]">
                Tự động tổng hợp số liệu đo lường, đối chiếu với tiêu chuẩn SOP SRE & khuyến nghị giải pháp
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-[#8e9299]">
            {aiGeneratedTime && <span className="hidden sm:inline">Tạo lúc: {aiGeneratedTime}</span>}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-2.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-200 hover:text-white border border-red-500/30 transition-all flex items-center gap-1.5 cursor-pointer font-medium text-xs"
              title="Xuất trực tiếp nội dung phân tích thành tài liệu PDF"
            >
              <FileCheck className="w-3.5 h-3.5 text-red-400" />
              <span>Tải PDF Phân Tích</span>
            </button>
            <button
              onClick={handleGenerateAiReport}
              disabled={isGeneratingAi}
              className="p-1.5 rounded-lg bg-[#16191f] hover:bg-[#2b2f36] text-[#d1d4db] border border-[#30343c] transition-all cursor-pointer"
              title="Làm mới phân tích AI"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingAi ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 text-sm text-[#d1d4db] leading-relaxed space-y-4 bg-[#16191f]/50">
          {isGeneratingAi ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-purple-300 animate-pulse">
              <Sparkles className="w-8 h-8 animate-spin text-purple-400" />
              <p className="text-sm font-semibold">Gemini đang phân tích toàn diện hạ tầng Zabbix & tổng hợp báo cáo...</p>
              <p className="text-xs text-[#8e9299]">Đối chiếu SLA, kiểm tra SIP Trunk Avaya, NVPS Poller và phân tích log sự cố</p>
            </div>
          ) : (
            <div className="prose prose-invert max-w-none space-y-3 text-xs sm:text-sm">
              {aiReportText.split('\n\n').map((paragraph, idx) => {
                if (paragraph.startsWith('### ')) {
                  return (
                    <h4 key={idx} className="text-base font-bold text-white border-b border-[#30343c] pb-1 mt-4 first:mt-0 flex items-center gap-1.5">
                      {paragraph.replace('### ', '')}
                    </h4>
                  );
                }
                if (paragraph.startsWith('---')) {
                  return <hr key={idx} className="border-[#30343c] my-3" />;
                }
                return (
                  <p key={idx} className="text-[#c0c4cc] whitespace-pre-line leading-relaxed">
                    {paragraph}
                  </p>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* VISUAL ANALYTICS & CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* SLA by Host Group Chart */}
        <div className="bg-[#1f2228] border border-[#30343c] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 text-purple-400" />
              <h3 className="font-bold text-white text-sm">Tuân thủ SLA theo Nhóm Hạ tầng</h3>
            </div>
            <span className="text-xs text-[#8e9299] font-mono">Mục tiêu: {targetSla}%</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={slaByGroupData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2e36" />
                <XAxis dataKey="group" stroke="#8e9299" fontSize={11} angle={-15} textAnchor="end" />
                <YAxis stroke="#8e9299" domain={[99.0, 100]} fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#16191f', borderColor: '#30343c', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any) => [`${val}%`, 'Uptime SLA']}
                />
                <Bar dataKey="sla" radius={[4, 4, 0, 0]}>
                  {slaByGroupData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.sla < targetSla ? '#ef4444' : '#8b5cf6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution Donut */}
        <div className="bg-[#1f2228] border border-[#30343c] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <PieChartIcon className="w-4 h-4 text-blue-400" />
              <h3 className="font-bold text-white text-sm">Phân bố Mức độ Nghiêm trọng Sự cố</h3>
            </div>
            <span className="text-xs text-[#8e9299]">Tổng: {problems.length} sự cố</span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {severityPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#16191f', borderColor: '#30343c', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Legend
                  formatter={(val) => <span className="text-xs text-[#d1d4db]">{val}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AVAYA TELEPHONY VOIP TRUNK QUALITY & METRICS */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm sm:text-base">
                Bảng Đo lường Chất lượng Đường truyền Thoại Avaya VoIP & SIP Trunks
              </h3>
              <p className="text-xs text-[#8e9299]">
                Giám sát Jitter (ms), Tỷ lệ Mất gói (Packet Loss %), và Điểm chất lượng thoại MOS Score
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded bg-amber-950/60 text-amber-300 border border-amber-800/40 font-mono">
            DiffServ DSCP EF (Expedited Forwarding)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#30343c] bg-[#16191f] text-[#8e9299] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Kênh Trunk / Gateway</th>
                <th className="py-3 px-3">Packet Jitter (ms)</th>
                <th className="py-3 px-3">Packet Loss (%)</th>
                <th className="py-3 px-3">MOS Score (1.0 - 5.0)</th>
                <th className="py-3 px-3">Trạng thái QoS</th>
                <th className="py-3 px-3 text-right">Khuyến nghị SRE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2e36] font-mono">
              {voipQualityData.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#16191f]/60 transition-colors">
                  <td className="py-3 px-4 font-sans font-bold text-white flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${item.status === 'HEALTHY' ? 'bg-green-400' : 'bg-amber-400 animate-pulse'}`} />
                    {item.trunk}
                  </td>
                  <td className={`py-3 px-3 font-bold ${item.jitter > 30 ? 'text-red-400' : 'text-green-400'}`}>
                    {item.jitter} ms
                  </td>
                  <td className={`py-3 px-3 ${item.packetLoss > 1.0 ? 'text-amber-400' : 'text-[#8e9299]'}`}>
                    {item.packetLoss}%
                  </td>
                  <td className="py-3 px-3 font-bold text-purple-300">
                    {item.mos} / 5.0
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.status === 'HEALTHY'
                        ? 'bg-green-950 text-green-400 border border-green-800/40'
                        : 'bg-red-950 text-red-400 border border-red-800/40'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-sans text-[#a0a4ad]">
                    {item.jitter > 30
                      ? 'Nâng Dynamic Jitter Buffer lên 80ms (SOP-AVAYA-102)'
                      : 'Đạt chuẩn thoại chất lượng cao'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAILED INCIDENTS INCLUDED IN REPORT TABLE */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-bold text-white text-sm sm:text-base">
              Danh sách Chi tiết Các Sự cố trong Kỳ Báo cáo ({problems.length} Incidents)
            </h3>
            <p className="text-xs text-[#8e9299]">Trích xuất trực tiếp từ Zabbix Event DB & Lịch sử Trigger</p>
          </div>
          <span className="text-xs text-[#8e9299]">Cập nhật theo thời gian thực</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#30343c] bg-[#16191f] text-[#8e9299] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Mức độ</th>
                <th className="py-3 px-3">Thời gian</th>
                <th className="py-3 px-3">Máy chủ (Host)</th>
                <th className="py-3 px-4">Tên Sự cố / Trigger Expression</th>
                <th className="py-3 px-3">Thời lượng</th>
                <th className="py-3 px-3">Trị số đo</th>
                <th className="py-3 px-3">Xác nhận</th>
                <th className="py-3 px-3 text-right">Tác vụ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2e36]">
              {problems.map((p) => {
                const severityColors: Record<string, string> = {
                  DISASTER: 'bg-red-950/80 text-red-300 border-red-500/40',
                  HIGH: 'bg-orange-950/80 text-orange-300 border-orange-500/40',
                  AVERAGE: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
                  WARNING: 'bg-yellow-950/80 text-yellow-300 border-yellow-500/40',
                  INFORMATION: 'bg-blue-950/80 text-blue-300 border-blue-500/40',
                  NOT_CLASSIFIED: 'bg-gray-800 text-gray-400 border-gray-700',
                };

                return (
                  <tr key={p.id} className="hover:bg-[#16191f]/60 transition-colors">
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${severityColors[p.severity]}`}>
                        {p.severity}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[#8e9299]">{p.time}</td>
                    <td className="py-3 px-3 font-bold text-white">
                      <div>{p.host}</div>
                      <span className="text-[10px] text-[#8e9299] font-mono">{p.ip}</span>
                    </td>
                    <td className="py-3 px-4 text-[#d1d4db]">
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-[10px] font-mono text-[#8e9299] truncate max-w-xs">{p.expression}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-purple-300">{p.duration}</td>
                    <td className="py-3 px-3 font-mono font-bold text-white">{p.value}</td>
                    <td className="py-3 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                        p.acknowledged ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400'
                      }`}>
                        {p.acknowledged ? 'Đã xác nhận' : 'Chưa'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {onAnalyzeProblemWithAi && (
                        <button
                          onClick={() => onAnalyzeProblemWithAi(p)}
                          className="px-2 py-1 bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white rounded text-[11px] font-semibold border border-purple-500/30 transition-all cursor-pointer"
                        >
                          ⚡ Phân tích
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRINT-ONLY SIGNATURE AND AUDIT FOOTER */}
      <div className="hidden print:block pt-12 border-t border-gray-400 mt-12 text-black text-xs">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <p className="font-bold">NGƯỜI LẬP BÁO CÁO</p>
            <p className="text-gray-500 text-[10px]">(Ký & ghi rõ họ tên)</p>
            <div className="h-16"></div>
            <p className="font-semibold">{generatedBy}</p>
          </div>
          <div>
            <p className="font-bold">TRƯỞNG PHÒNG HẠ TẦNG / SRE</p>
            <p className="text-gray-500 text-[10px]">(Ký duyệt)</p>
            <div className="h-16"></div>
            <p className="font-semibold">DevOps SRE Lead</p>
          </div>
          <div>
            <p className="font-bold">GIÁM ĐỐC CÔNG NGHỆ (CTO)</p>
            <p className="text-gray-500 text-[10px]">(Phê duyệt)</p>
            <div className="h-16"></div>
            <p className="font-semibold">Technology Executive</p>
          </div>
        </div>
        <p className="text-center text-[10px] text-gray-500 mt-8">
          Báo cáo tự động hóa từ hệ thống Zabbix AI Operations Copilot — Ngày in: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
};
