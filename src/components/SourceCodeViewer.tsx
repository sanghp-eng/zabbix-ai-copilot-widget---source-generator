import React, { useState } from 'react';
import { 
  FileCode, 
  Folder, 
  Download, 
  Copy, 
  Check, 
  Layers, 
  FileText, 
  Sparkles, 
  ExternalLink,
  Code,
  FolderOpen
} from 'lucide-react';
import JSZip from 'jszip';

interface SourceCodeViewerProps {
  files: Record<string, { description: string; language: string; content: string }>;
}

export const SourceCodeViewer: React.FC<SourceCodeViewerProps> = ({ files }) => {
  const fileKeys = Object.keys(files);
  const [selectedFile, setSelectedFile] = useState<string>(fileKeys[0] || 'manifest.json');
  const [isCopied, setIsCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const currentFile = files[selectedFile] || {
    description: '',
    language: 'text',
    content: '',
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = selectedFile.split('/').pop() || selectedFile;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    try {
      setIsDownloading(true);
      const zip = new JSZip();
      const folder = zip.folder('zabbix-chatgpt-widget');

      for (const [filePath, fileData] of Object.entries(files)) {
        if (fileData && typeof fileData === 'object' && 'content' in fileData) {
          folder?.file(filePath, (fileData as { content: string }).content);
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'zabbix-chatgpt-copilot-widget-v1.4.2.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error generating zip:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-[1920px] mx-auto p-4 sm:p-6 space-y-4">
      {/* Top Banner */}
      <div className="bg-[#1f2228] border border-[#30343c] rounded-xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-[#f24f13] text-white font-bold text-xs px-2.5 py-0.5 rounded">ZABBIX MODULE</span>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide">
              initMAX ChatGPT & AI Copilot Module Source Code
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#8e9299] mt-1">
            Production-ready PHP, JSON, JS, and CSS files following official Zabbix 6.0 LTS / 6.4 / 7.0 LTS / 7.4 CWidget MVC architecture.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <a
            href="https://github.com/initMAX/Zabbix-UI-Widgets-ChatGPT"
            target="_blank"
            rel="noreferrer"
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-[#16191f] hover:bg-[#2b2f36] border border-[#30343c] text-[#d1d4db] hover:text-white rounded-lg text-xs font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>GitHub Repository</span>
          </a>

          <button
            onClick={handleDownloadZip}
            disabled={isDownloading}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg text-xs sm:text-sm font-bold shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            <Download className={`w-4 h-4 ${isDownloading ? 'animate-bounce' : ''}`} />
            <span>{isDownloading ? 'Packaging ZIP...' : 'Download Module (.zip)'}</span>
          </button>
        </div>
      </div>

      {/* Explorer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: File Tree */}
        <div className="lg:col-span-4 bg-[#1f2228] border border-[#30343c] rounded-xl p-4 shadow-lg flex flex-col h-[700px]">
          <div className="flex items-center justify-between pb-3 border-b border-[#30343c] text-xs font-bold text-[#d1d4db]">
            <div className="flex items-center space-x-1.5">
              <FolderOpen className="w-4 h-4 text-purple-400" />
              <span>Module File Structure</span>
            </div>
            <span className="text-[10px] text-[#8e9299] font-mono">/ui/modules/chatgpt/</span>
          </div>

          <div className="mt-3 flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-xs">
            {fileKeys.map((fileKey) => {
              const isSelected = selectedFile === fileKey;
              return (
                <button
                  key={fileKey}
                  onClick={() => setSelectedFile(fileKey)}
                  className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-purple-600/30 border border-purple-500/50 text-white font-bold shadow-sm'
                      : 'hover:bg-[#2b2f36] text-[#d1d4db] border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2 overflow-hidden">
                    <FileCode className={`w-3.5 h-3.5 flex-shrink-0 ${
                      fileKey.endsWith('.json') ? 'text-amber-400' :
                      fileKey.endsWith('.php') ? 'text-blue-400' :
                      fileKey.endsWith('.js') ? 'text-yellow-400' :
                      fileKey.endsWith('.css') ? 'text-purple-400' : 'text-green-400'
                    }`} />
                    <span className="truncate">{fileKey}</span>
                  </div>
                  <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-[#16191f] text-[#8e9299] font-sans">
                    {files[fileKey]?.language}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Module Specs Note */}
          <div className="mt-4 p-3 bg-[#16191f] border border-[#30343c] rounded-lg text-[11px] text-[#8e9299] space-y-1">
            <div className="text-white font-bold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Zabbix Compatibility
            </div>
            <p>Tested on Zabbix 6.0 LTS, 6.4, 7.0 LTS, 7.2, and 7.4. Uses native PHP cURL to communicate safely with LLMs without frontend token leaks.</p>
          </div>
        </div>

        {/* Right: Code Viewer */}
        <div className="lg:col-span-8 bg-[#1f2228] border border-[#30343c] rounded-xl overflow-hidden shadow-lg flex flex-col h-[700px]">
          {/* File Header */}
          <div className="bg-[#16191f] border-b border-[#30343c] px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div>
              <div className="flex items-center space-x-2 font-mono text-xs sm:text-sm text-white font-bold">
                <FileText className="w-4 h-4 text-purple-400" />
                <span>{selectedFile}</span>
              </div>
              <p className="text-[11px] text-[#8e9299] mt-0.5">
                {currentFile.description}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#2b2f36] hover:bg-[#3e434d] border border-[#3e434d] rounded-md text-xs font-semibold text-[#d1d4db] transition-colors"
                title="Copy full file content"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleDownloadSingle}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-md text-xs font-semibold text-white transition-colors"
                title="Download this file"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Code Area with line numbers */}
          <div className="flex-1 overflow-auto bg-[#0e1014] p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-[#d1d4db]">
            <pre className="overflow-x-auto">
              <code>{currentFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
