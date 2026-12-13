import React, { useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  FileCode,
  Folder,
  FolderOpen,
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  Play,
  Share2,
  Info,
  GitBranch,
} from 'lucide-react';
import { CHROMIUM_SOURCE_CODE, CHROMIUM_WHATSAPP_MATCHES } from '../../data/mockData';

interface ChromiumCodeSearchProps {
  initialMatchIndex?: number;
  onOpenIntentSimulator: (dataUri?: string) => void;
  onOpenWhatsAppClient: () => void;
}

export const ChromiumCodeSearch: React.FC<ChromiumCodeSearchProps> = ({
  initialMatchIndex = 0,
  onOpenIntentSimulator,
  onOpenWhatsAppClient,
}) => {
  const [currentMatchIndex, setCurrentMatchIndex] = useState(initialMatchIndex);
  const [searchQuery, setSearchQuery] = useState('WhatsApp');
  const [showFileTree, setShowFileTree] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string>('browser');

  const matches = CHROMIUM_WHATSAPP_MATCHES;
  const currentMatch = matches[currentMatchIndex] || matches[0];

  const handleNextMatch = () => {
    setCurrentMatchIndex((prev) => (prev + 1) % matches.length);
  };

  const handlePrevMatch = () => {
    setCurrentMatchIndex((prev) => (prev - 1 + matches.length) % matches.length);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(CHROMIUM_SOURCE_CODE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Split lines for line numbers and syntax styling
  const lines = CHROMIUM_SOURCE_CODE.trim().split('\n');

  // Related files from the prompt
  const browserFiles = [
    'ActivityTabProvider.java',
    'ActivityUtils.java',
    'AppHooks.java',
    'AutofillOptionsLauncher.java',
    'BrowserRestartActivity.java',
    'ChromeTabbedActivity.java',
    'ExternalIntentUrlChecker.java',
    'IntentHandler.java',
    'LaunchIntentDispatcher.java',
    'ServiceTabLauncher.java',
    'WarmupManager.java',
  ];

  return (
    <div className="flex flex-col h-full w-full max-w-full min-w-0 bg-[#1e1e1e] text-[#cccccc] font-sans overflow-hidden">
      {/* 1. Official Google Chromium Code Search Notice Banner (from prompt) */}
      <div className="bg-[#1a2332] border-b border-[#2d3748] px-3 sm:px-4 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-xs text-[#90cdf4] shrink-0 min-w-0">
        <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
          <Info className="w-4 h-4 shrink-0 text-[#63b3ed]" />
          <p className="truncate">
            <strong className="font-semibold text-white">Aviso:</strong> Durante los próximos días,
            implementaremos el inicio de sesión con Google para la búsqueda de código de Chromium. Si experimenta
            algún problema al iniciar sesión, infórmelo aquí. Para informar otros problemas, visite:{' '}
            <a
              href="https://issues.chromium.org/457696388"
              target="_blank"
              rel="noreferrer"
              className="text-[#63b3ed] underline hover:text-[#90cdf4]"
            >
              https://issues.chromium.org/457696388
            </a>
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenWhatsAppClient}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-[#00a884] text-[#111b21] hover:bg-[#00a884]/90 rounded text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <span>Volver a WWSMobile SX</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 2. Top Search & Navigation Bar (Chromium source.chromium.org header) */}
      <div className="bg-[#252526] border-b border-[#3c3c3c] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 min-w-0">
        {/* Breadcrumb path */}
        <div className="flex items-center gap-1.5 text-xs text-[#9cdcfe] font-mono overflow-x-auto max-w-full min-w-0 py-1 whitespace-nowrap">
          <span className="text-[#4ec9b0] font-semibold">chromium</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#cccccc]">src</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#dcdcaa] flex items-center gap-1">
            <GitBranch className="w-3 h-3" /> main
          </span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">chrome</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">android</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">java</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">src</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">org</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">chromium</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">chrome</span>
          <span className="text-[#808080]">/</span>
          <span className="text-[#9cdcfe]">browser</span>
          <span className="text-[#808080]">/</span>
          <span className="bg-[#37373d] text-white px-2 py-0.5 rounded font-medium">
            IntentHandler.java
          </span>
        </div>

        {/* Search Input & Match Counter ("1 de 6 partidos") */}
        <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
          <div className="flex items-center gap-2 bg-[#1e1e1e] border border-[#3c3c3c] rounded px-2.5 sm:px-3 py-1.5 text-xs min-w-0 max-w-full">
            <Search className="w-3.5 h-3.5 text-[#858585] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar en el archivo..."
              className="bg-transparent text-white focus:outline-none w-24 sm:w-32 md:w-40 font-mono text-xs min-w-0"
            />
            {/* Matches counter as seen in prompt: "1 de 6 partidos" */}
            <span className="text-[#ffd700] font-mono text-[11px] bg-[#333333] px-2 py-0.5 rounded whitespace-nowrap shrink-0">
              {currentMatchIndex + 1} de {matches.length} partidos
            </span>
            <div className="flex items-center gap-0.5 border-l border-[#3c3c3c] pl-1.5 shrink-0">
              <button
                onClick={handlePrevMatch}
                className="p-1 hover:bg-[#333333] rounded text-[#cccccc] hover:text-white"
                title="Coincidencia anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleNextMatch}
                className="p-1 hover:bg-[#333333] rounded text-[#cccccc] hover:text-white"
                title="Siguiente coincidencia"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <button
            onClick={() => onOpenIntentSimulator('https://wa.me/34612345678')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Simular Intent</span>
          </button>
        </div>
      </div>

      {/* 3. Main Workspace: File Tree (left) + Code Viewer (center) + Match Inspector (right) */}
      <div className="flex flex-col md:flex-row flex-1 min-h-0 min-w-0 overflow-hidden">
        {/* Left Side: Directory Structure from prompt */}
        {showFileTree && (
          <aside className="w-60 xl:w-64 border-r border-[#2d2d2d] bg-[#252526] hidden lg:flex flex-col text-xs shrink-0 select-none min-w-0">
            <div className="p-3 border-b border-[#2d2d2d] text-[#858585] font-semibold uppercase tracking-wider text-[10px] flex items-center justify-between">
              <span>Explorador de Archivos</span>
              <span className="text-[10px] font-mono text-[#00a884]">Chromium</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-0.5 font-mono text-[11px]">
              <div className="flex items-center gap-1 text-[#cccccc] font-medium py-1 px-1">
                <FolderOpen className="w-3.5 h-3.5 text-[#dcb67a]" />
                <span>org.chromium.chrome.browser</span>
              </div>

              <div className="pl-4 space-y-0.5">
                {browserFiles.map((file) => {
                  const isActive = file === 'IntentHandler.java';
                  return (
                    <div
                      key={file}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#37373d] text-white font-medium border-l-2 border-[#00a884]'
                          : 'text-[#858585] hover:text-[#cccccc] hover:bg-[#2a2d2e]'
                      }`}
                    >
                      <FileCode
                        className={`w-3.5 h-3.5 ${isActive ? 'text-[#00a884]' : 'text-[#858585]'}`}
                      />
                      <span className="truncate">{file}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick stats bottom */}
            <div className="p-2.5 border-t border-[#2d2d2d] bg-[#1e1e1e] text-[11px] text-[#858585] space-y-1">
              <div>
                Rama: <span className="text-[#9cdcfe] font-mono">main</span>
              </div>
              <div>
                Coincidencias WWSMobile SX: <span className="text-[#ffd700] font-mono font-bold">6</span>
              </div>
            </div>
          </aside>
        )}

        {/* Center: Code View with Highlighting and Line Numbers */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#1e1e1e] overflow-hidden">
          {/* Active File Tab Header */}
          <div className="bg-[#2d2d2d] border-b border-[#1e1e1e] flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 shrink-0 min-w-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <FileCode className="w-4 h-4 text-[#00a884] shrink-0" />
              <span className="text-xs font-mono text-white font-medium shrink-0">IntentHandler.java</span>
              <span className="text-[11px] text-[#858585] truncate">
                (org.chromium.chrome.browser.IntentHandler)
              </span>
            </div>

            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 text-xs text-[#858585] hover:text-white px-2 py-1 rounded hover:bg-[#3c3c3c] transition-colors shrink-0"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#00a884]" />
                  <span className="text-[#00a884]">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar código</span>
                </>
              )}
            </button>
          </div>

          {/* Code Viewer Body */}
          <div className="flex-1 min-w-0 w-full overflow-x-auto overflow-y-auto font-mono text-xs leading-relaxed select-text p-2">
            <table className="min-w-full border-collapse">
              <tbody>
                {lines.map((line, idx) => {
                  const lineNum = idx + 1;
                  const isMatchLine =
                    line.includes('PACKAGE_WHATSAPP') ||
                    line.includes('isWhatsAppIntent') ||
                    line.includes('EXTRA_WHATSAPP_SHARE_PAYLOAD') ||
                    line.includes('isWhatsAppUrl') ||
                    line.includes('handleWhatsAppExternalIntent') ||
                    line.includes('createWhatsAppShareIntent');

                  return (
                    <tr
                      key={idx}
                      id={`L${lineNum}`}
                      className={`hover:bg-[#262626] ${
                        isMatchLine
                          ? 'bg-[#4b3e15]/40 border-l-2 border-[#ffd700]'
                          : ''
                      }`}
                    >
                      {/* Line Number */}
                      <td className="w-12 text-right pr-4 pl-2 py-0.5 text-[#858585] select-none text-[11px] align-top">
                        {lineNum}
                      </td>

                      {/* Code Content */}
                      <td className="py-0.5 text-[#d4d4d4] whitespace-pre font-mono">
                        {renderSyntaxLine(line)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Match Details & WhatsApp Bridge Inspector */}
        <aside className="w-full md:w-64 lg:w-72 xl:w-80 max-h-60 md:max-h-none border-t md:border-t-0 md:border-l border-[#2d2d2d] bg-[#252526] p-4 flex flex-col justify-between overflow-y-auto shrink-0 text-xs min-w-0">
          <div className="space-y-4">
            <div className="border-b border-[#3c3c3c] pb-3">
              <span className="text-[10px] uppercase font-bold text-[#858585] tracking-wider">
                Detalle de Coincidencia ({currentMatchIndex + 1}/6)
              </span>
              <h4 className="text-sm font-semibold text-white mt-1">
                Línea {currentMatch.lineNumber}: WWSMobile SX Integration
              </h4>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] text-[#858585]">Línea encontrada:</div>
              <div
                className="p-2.5 bg-[#1e1e1e] rounded border border-[#3c3c3c] font-mono text-[11px] text-[#9cdcfe]"
                style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
              >
                {currentMatch.lineContent}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] text-[#858585]">Contexto y función:</div>
              <p className="text-xs text-[#cccccc] leading-relaxed">
                {currentMatch.description}
              </p>
            </div>

            <div className="p-3 bg-[#1e272e] border border-[#2d3748] rounded-lg space-y-2">
              <div className="flex items-center gap-1.5 text-[#48bb78] font-semibold text-xs">
                <ShieldAlert className="w-4 h-4" />
                <span>Seguridad de Intents en Android</span>
              </div>
              <p className="text-[11px] text-[#a0aec0] leading-snug">
                Chromium sanitiza los extras de la intención antes de lanzarla a{' '}
                <code className="text-[#68d391] font-mono">com.whatsapp</code>, evitando que datos de sesión o
                marcadores internos sean filtrados.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#3c3c3c] space-y-2">
            <button
              onClick={() => onOpenIntentSimulator('whatsapp://send?phone=34612345678&text=Hola')}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-[#0e639c] hover:bg-[#1177bb] text-white rounded font-medium transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Probar este Handler en Simulador</span>
            </button>

            <button
              onClick={onOpenWhatsAppClient}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-[#202c33] hover:bg-[#2a3942] text-[#00a884] border border-[#00a884]/40 rounded font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir WWSMobile SX</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

// Simple syntax colorizer for Java lines
function renderSyntaxLine(line: string) {
  if (line.trim().startsWith('//')) {
    return <span className="text-[#6a9955] italic">{line}</span>;
  }
  if (line.trim().startsWith('/*') || line.trim().startsWith('*')) {
    return <span className="text-[#6a9955] italic">{line}</span>;
  }
  if (line.trim().startsWith('@')) {
    return <span className="text-[#c586c0]">{line}</span>;
  }
  if (line.includes('PACKAGE_WHATSAPP') || line.includes('isWhatsAppIntent')) {
    return (
      <span>
        {line.split(/(PACKAGE_WHATSAPP|isWhatsAppIntent|"com.whatsapp")/g).map((part, i) => {
          if (part === 'PACKAGE_WHATSAPP' || part === 'isWhatsAppIntent') {
            return (
              <span key={i} className="text-[#ffd700] font-bold bg-[#ffd700]/20 px-1 rounded">
                {part}
              </span>
            );
          }
          if (part === '"com.whatsapp"') {
            return (
              <span key={i} className="text-[#ce9178] font-bold">
                {part}
              </span>
            );
          }
          return <span key={i}>{part}</span>;
        })}
      </span>
    );
  }

  // Keywords
  const formatted = line
    .replace(
      /\b(public|private|static|final|class|import|return|void|boolean|new|if|case|try|catch)\b/g,
      '<kw>$1</kw>'
    )
    .replace(/(String|Intent|Context|Uri|Log|IntentUtils)/g, '<type>$1</type>')
    .replace(/(".*?")/g, '<str>$1</str>');

  return (
    <span
      dangerouslySetInnerHTML={{
        __html: formatted
          .replace(/<kw>(.*?)<\/kw>/g, '<span style="color: #569cd6">$1</span>')
          .replace(/<type>(.*?)<\/type>/g, '<span style="color: #4ec9b0">$1</span>')
          .replace(/<str>(.*?)<\/str>/g, '<span style="color: #ce9178">$1</span>'),
      }}
    />
  );
}
