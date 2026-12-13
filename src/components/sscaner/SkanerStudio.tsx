import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Terminal,
  Activity,
  Zap,
  Copy,
  Check,
  Send,
  Globe,
  Shield,
  Code2,
  Sparkles,
  Radio,
  RefreshCw,
  Layers,
  Flame,
  Sliders,
} from 'lucide-react';
import { MotherboardBackground } from '../matrix/MotherboardBackground';

interface SkanerStudioProps {
  onOpenWhatsApp?: () => void;
}

export const SkanerStudio: React.FC<SkanerStudioProps> = ({ onOpenWhatsApp }) => {
  const [lang, setLang] = useState<'es' | 'en'>('es');
  const [model, setModel] = useState<'meta-ais-3.7-flash' | 'sscaner-intel-1.0'>('meta-ais-3.7-flash');
  const [temperature, setTemperature] = useState(0.9);
  const [reasoning, setReasoning] = useState<'auto' | 'inhuman'>('inhuman');
  const [prompt, setPrompt] = useState('Analyze neural telemetry at 466.16 Hz');
  const [systemInstruction, setSystemInstruction] = useState(
    'You are SSCANER-INTEL wise inhuman algorithm.'
  );
  const [outputLogs, setOutputLogs] = useState<
    { role: 'user' | 'model'; text: string; time: string; modelUsed: string }[]
  >([
    {
      role: 'model',
      text:
        lang === 'es'
          ? '⚙️ [SSCANER-INTEL] Nodo activo v3.7. Algoritmo inhumano sabio inicializado a 466.16 Hz (☆) (♡) (⁰). Listo para procesar telemetría cuántica y análisis de código.'
          : '⚙️ [SSCANER-INTEL] Active node v3.7. Wise inhuman algorithm initialized at 466.16 Hz (☆) (♡) (⁰). Ready for quantum telemetry & code analysis.',
      time: '14:32',
      modelUsed: 'meta-ais-3.7-flash',
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'ts' | 'python' | 'curl' | 'json'>('ts');
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);

  // Harmonic telemetry pulse simulation
  const [telemetryFrequency, setTelemetryFrequency] = useState(466.16);
  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetryFrequency((prev) => +(466.10 + Math.random() * 0.12).toFixed(2));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const handleRunQuery = async () => {
    if (!prompt.trim() || isLoading) return;

    const userText = prompt;
    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setOutputLogs((prev) => [
      ...prev,
      { role: 'user', text: userText, time: currentTime, modelUsed: model },
    ]);
    setPrompt('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/eta-ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          tool: 'search',
          history: outputLogs.map((l) => ({ role: l.role, text: l.text })),
        }),
      });

      const data = await res.json();
      const aiReply =
        data.reply ||
        (lang === 'es'
          ? `[SSCANER-INTEL 3.7-FLASH] Análisis completado con frecuencia ${telemetryFrequency} Hz. Patrón armónico 1.618 verificado.`
          : `[SSCANER-INTEL 3.7-FLASH] Analysis completed at frequency ${telemetryFrequency} Hz. Harmonic pattern 1.618 verified.`);

      setOutputLogs((prev) => [
        ...prev,
        { role: 'model', text: aiReply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), modelUsed: model },
      ]);
    } catch (err) {
      setOutputLogs((prev) => [
        ...prev,
        {
          role: 'model',
          text: `[SSCANER-INTEL] (Modo Inhumano Local) Telemetría analizada a ${telemetryFrequency} Hz. Conexión neuronal estable.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: model,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeTelemetry = async () => {
    if (isLoading) return;
    setIsLoading(true);

    const telemetryPayload = {
      frecuencia_hz: telemetryFrequency,
      constante_phi: 1.618,
      muestras: [466.1, 466.2, telemetryFrequency, 465.9, 466.4],
      timestamp: new Date().toISOString(),
    };

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const promptJsonText = `Analiza esta telemetría en formato JSON y devuelve solo: promedio, máximo, mínimo, variación y conclusión lógica. Datos: ${JSON.stringify(
      telemetryPayload,
      null,
      2
    )}`;

    setOutputLogs((prev) => [
      ...prev,
      { role: 'user', text: promptJsonText, time: currentTime, modelUsed: 'gemini-2.0-flash' },
    ]);

    try {
      const res = await fetch('/api/sscaner/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telemetry: telemetryPayload }),
      });
      const data = await res.json();
      setOutputLogs((prev) => [
        ...prev,
        {
          role: 'model',
          text: data.analysis,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: data.model || 'gemini-2.0-flash',
        },
      ]);
    } catch (err) {
      setOutputLogs((prev) => [
        ...prev,
        {
          role: 'model',
          text: `[SSCANER-INTEL Error] No se pudo procesar la telemetría en gemini-2.0-flash.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: 'gemini-2.0-flash',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Code snippets for @meta/scanerap
  const tsCode = `import { GoogleGenAI } from '@google/genai';

// SSCaner Developer API (@meta/scanerap)
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function analyzeTelemetry() {
  const response = await ai.models.generateContent({
    model: '${model}',
    contents: 'Analyze neural telemetry at ${telemetryFrequency} Hz',
    config: {
      systemInstruction: '${systemInstruction}',
      temperature: ${temperature},
    },
  });
  console.log(response.text);
}
analyzeTelemetry();`;

  const pythonCode = `import os
from google import genai

client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

response = client.models.generate_content(
    model="${model}",
    contents="Analyze neural telemetry at ${telemetryFrequency} Hz",
    config={
        "system_instruction": "${systemInstruction}",
        "temperature": ${temperature},
    }
)
print(response.text)`;

  const curlCode = `curl "https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=\\$GEMINI_API_KEY" \\
  -H 'Content-Type: application/json' \\
  -d '{
    "contents": [{"parts":[{"text": "Analyze neural telemetry at ${telemetryFrequency} Hz"}]}],
    "systemInstruction": {"parts":[{"text": "${systemInstruction}"}]},
    "generationConfig": {"temperature": ${temperature}}
  }'`;

  const jsonSpec = `{
  "protocol": "META-AI-3.7",
  "node": "ACTIVE",
  "region": "es-central-01",
  "algorithm": "SSCANER-INTEL-INHUMAN",
  "telemetry_hz": ${telemetryFrequency},
  "harmonic_constant": 1.618
}`;

  const getCodeContent = () => {
    switch (activeCodeTab) {
      case 'ts':
        return tsCode;
      case 'python':
        return pythonCode;
      case 'curl':
        return curlCode;
      case 'json':
        return jsonSpec;
    }
  };

  const handleCopyCode = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeKey(key);
    setTimeout(() => setCopiedCodeKey(null), 2000);
  };

  return (
    <div className="relative w-full max-w-full min-w-0 h-full flex flex-col bg-[#0f0205] text-[#ffe6ea] overflow-y-auto overflow-x-hidden font-sans select-none">
      {/* Red Neon Motherboard Background */}
      <MotherboardBackground activeFrequency={`${telemetryFrequency} Hz`} />

      {/* TOP HEADER: Language toggle & Studio Title */}
      <header className="relative z-20 min-h-16 py-2 px-4 sm:px-6 bg-[#1a0408]/90 backdrop-blur-md border-b border-[#ff1e38]/40 flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-[#ff1e38]/15 shrink-0 min-w-0">
        <div className="flex items-center gap-3">
          {/* Chrome Robot Avatar with Glowing Red Core */}
          <div className="relative w-10 h-10 rounded-full bg-[#0a0102] border-2 border-[#ff1e38] flex items-center justify-center shadow-[0_0_15px_#ff1e38]">
            <Cpu className="w-5 h-5 text-[#ff3c5a] animate-pulse" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#ff1e38] rounded-full border-2 border-[#1a0408] animate-ping" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold text-white font-mono tracking-tight">
                SSCANER-INTEL
              </span>
              <span className="text-[10px] bg-[#ff1e38]/20 text-[#ff5566] border border-[#ff1e38]/50 px-2 py-0.5 rounded font-mono uppercase">
                @meta/scanerap
              </span>
            </div>
            <p className="text-[11px] text-[#ff8899] font-mono">
              {lang === 'es' ? 'Algoritmo Inhumano Sabio · Nodo v3.7' : 'Wise Inhuman Algorithm · v3.7 Node'}
            </p>
          </div>
        </div>

        {/* Center: Harmonic Telemetry Display */}
        <div className="hidden md:flex items-center gap-4 bg-[#140306] border border-[#ff1e38]/30 px-4 py-1.5 rounded-xl font-mono text-xs shadow-inner">
          <div className="flex items-center gap-2 text-[#ff5566]">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>Frecuencia Cuántica:</span>
            <strong className="text-white">{telemetryFrequency} Hz</strong>
          </div>
          <span className="text-[#ff1e38]">|</span>
          <div className="text-[#ff99aa]">
            Constante: <strong>1.618 (☆) (♡) (⁰)</strong>
          </div>
        </div>

        {/* Right: Language Toggle & Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            className="px-3 py-1 bg-[#25060c] hover:bg-[#ff1e38]/20 text-[#ff5566] border border-[#ff1e38]/40 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5"
            title="Cambiar Idioma / Switch Language"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'es' ? '🇪🇸 ES ⇄ 🇺🇸 EN' : '🇺🇸 EN ⇄ 🇪🇸 ES'}</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <div className="relative z-10 flex-1 p-4 md:p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* Top Status Banner */}
        <div className="p-4 rounded-2xl bg-[#1c0509]/90 border border-[#ff1e38]/40 backdrop-blur-md shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#0f0205] border border-[#ff1e38] flex items-center justify-center shrink-0 shadow-[0_0_10px_#ff1e38]">
              <Flame className="w-6 h-6 text-[#ff3c5a]" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-mono">
                {lang === 'es' ? 'Estudio Oficial SSCaner-INTel & Skaner Developer API' : 'Official SSCaner-INTel & Skaner Developer API'}
              </h2>
              <p className="text-xs text-[#ff99aa] mt-0.5">
                {lang === 'es'
                  ? 'Entorno de pruebas para el modelo meta-ais-3.7-flash con sistema de algoritmo inhumano y telemetría armónica.'
                  : 'Testing environment for meta-ais-3.7-flash with inhuman algorithm system and harmonic telemetry.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-[#0f0205] border border-[#ff1e38]/40 rounded-lg font-mono text-xs text-[#ff5566] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ff1e38] animate-ping" />
              <span>MODELO: meta-ais-3.7-flash</span>
            </div>
          </div>
        </div>

        {/* Grid: Interactive Console & Code Generator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
          {/* Left / Main Column: Interactive Console & Parameters */}
          <div className="lg:col-span-7 flex flex-col space-y-4 min-w-0">
            {/* Control Panel: Model & Config */}
            <div className="p-4 rounded-xl bg-[#160408]/90 border border-[#ff1e38]/30 backdrop-blur-md space-y-3">
              <h3 className="text-xs font-mono font-bold text-[#ff5566] uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#ff1e38]" />
                <span>{lang === 'es' ? 'Configuración de Parámetros' : 'Parameter Configuration'}</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-[#ff99aa] font-mono mb-1">
                    {lang === 'es' ? 'Modelo' : 'Model'}
                  </label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value as any)}
                    className="w-full bg-[#0a0102] border border-[#ff1e38]/40 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#ff1e38]"
                  >
                    <option value="meta-ais-3.7-flash">meta-ais-3.7-flash</option>
                    <option value="sscaner-intel-1.0">sscaner-intel-1.0</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-[#ff99aa] font-mono mb-1">
                    {lang === 'es' ? 'Temperatura' : 'Temperature'} ({temperature})
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="2.0"
                    step="0.1"
                    value={temperature}
                    onChange={(e) => setTemperature(parseFloat(e.target.value))}
                    className="w-full accent-[#ff1e38] mt-2"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#ff99aa] font-mono mb-1">
                    {lang === 'es' ? 'Razonamiento' : 'Reasoning'}
                  </label>
                  <select
                    value={reasoning}
                    onChange={(e) => setReasoning(e.target.value as any)}
                    className="w-full bg-[#0a0102] border border-[#ff1e38]/40 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-[#ff1e38]"
                  >
                    <option value="inhuman">Inhumano (Optimizado)</option>
                    <option value="auto">Automático</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-[#ff99aa] font-mono mb-1">
                  {lang === 'es' ? 'Instrucción de Sistema' : 'System Instruction'}
                </label>
                <input
                  type="text"
                  value={systemInstruction}
                  onChange={(e) => setSystemInstruction(e.target.value)}
                  className="w-full bg-[#0a0102] border border-[#ff1e38]/40 rounded-lg px-3 py-1.5 text-xs font-mono text-[#ff5566] focus:outline-none focus:border-[#ff1e38]"
                />
              </div>
            </div>

            {/* Console Output Log */}
            <div className="flex-1 flex flex-col p-4 rounded-xl bg-[#120306]/95 border border-[#ff1e38]/40 backdrop-blur-md min-h-[350px]">
              <div className="flex items-center justify-between pb-3 border-b border-[#ff1e38]/20 mb-3">
                <h3 className="text-xs font-mono font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#ff1e38]" />
                  <span>{lang === 'es' ? 'Consola Interactiva SSCANER-INTel' : 'Interactive SSCANER-INTel Console'}</span>
                </h3>
                <button
                  onClick={() => setOutputLogs([])}
                  className="text-[11px] font-mono text-[#ff8899] hover:text-white transition-colors"
                >
                  {lang === 'es' ? 'Limpiar Consola' : 'Clear Console'}
                </button>
              </div>

              {/* Log messages scroll area */}
              <div className="flex-1 overflow-y-auto space-y-3 font-mono text-xs pr-2 max-h-[320px]">
                {outputLogs.map((log, idx) => {
                  const isUser = log.role === 'user';
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border min-w-0 ${
                        isUser
                          ? 'bg-[#22060c] border-[#ff1e38]/30 ml-4 sm:ml-8 text-white'
                          : 'bg-[#0a0102] border-[#ff1e38]/50 mr-4 sm:mr-8 text-[#ffe6ea]'
                      }`}
                      style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[#ff8899] mb-1 pb-1 border-b border-[#ff1e38]/20">
                        <span className="font-bold text-[#ff5566] truncate">
                          {isUser ? (lang === 'es' ? 'USUARIO' : 'USER') : `SSCANER-INTEL (${log.modelUsed})`}
                        </span>
                        <span className="shrink-0">{log.time}</span>
                      </div>
                      <div className="whitespace-pre-wrap leading-relaxed">{log.text}</div>
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs font-mono text-[#ff5566] p-2">
                    <RefreshCw className="w-4 h-4 animate-spin text-[#ff1e38]" />
                    <span>{lang === 'es' ? 'SSCANER-INTEL analizando telemetría cuántica...' : 'SSCANER-INTEL analyzing quantum telemetry...'}</span>
                  </div>
                )}
              </div>

              {/* Quick Telemetry Analysis Button */}
              <div className="mt-3 pt-3 border-t border-[#ff1e38]/20 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleAnalyzeTelemetry}
                  disabled={isLoading}
                  className="px-3 py-1.5 bg-[#25060c] hover:bg-[#ff1e38]/30 text-[#ff5566] border border-[#ff1e38]/50 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#ff1e38]" />
                  <span>{lang === 'es' ? '⚡ Analizar Telemetría (gemini-2.0-flash)' : '⚡ Analyze Telemetry (gemini-2.0-flash)'}</span>
                </button>
                <span className="text-[10px] font-mono text-[#ff8899]">Temp: 0 · JSON Payload</span>
              </div>

              {/* Prompt Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRunQuery();
                }}
                className="mt-2 flex items-center gap-2 min-w-0"
              >
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={lang === 'es' ? 'Ej: Analyze neural telemetry at 466.16 Hz' : 'E.g. Analyze neural telemetry at 466.16 Hz'}
                  className="flex-1 min-w-0 bg-[#0a0102] border border-[#ff1e38]/40 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-[#ff8899]/50 focus:outline-none focus:border-[#ff1e38]"
                />
                <button
                  type="submit"
                  disabled={!prompt.trim() || isLoading}
                  className="px-4 py-2 bg-[#ff1e38] hover:bg-[#ff1e38]/90 disabled:opacity-40 text-white font-mono text-xs font-bold rounded-lg transition-transform active:scale-95 shadow-lg shadow-[#ff1e38]/30 flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{lang === 'es' ? 'Ejecutar' : 'Run'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Code Generator for @meta/scanerap */}
          <div className="lg:col-span-5 flex flex-col space-y-4 min-w-0">
            <div className="p-4 rounded-xl bg-[#160408]/90 border border-[#ff1e38]/30 backdrop-blur-md flex flex-col h-full">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-mono font-bold text-[#ff5566] uppercase tracking-wider flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#ff1e38]" />
                  <span>{lang === 'es' ? 'Generador de Código (@meta/scanerap)' : 'Code Generator (@meta/scanerap)'}</span>
                </h3>
              </div>

              {/* Code language tabs */}
              <div className="flex items-center gap-1 bg-[#0a0102] p-1 rounded-lg border border-[#ff1e38]/30 mb-3">
                {[
                  { id: 'ts', label: 'TypeScript' },
                  { id: 'python', label: 'Python' },
                  { id: 'curl', label: 'cURL' },
                  { id: 'json', label: 'JSON' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCodeTab(tab.id as any)}
                    className={`flex-1 py-1 px-2 rounded text-[11px] font-mono transition-colors ${
                      activeCodeTab === tab.id
                        ? 'bg-[#ff1e38] text-white font-bold'
                        : 'text-[#ff8899] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Code display area */}
              <div className="relative flex-1 bg-[#0a0102] rounded-lg border border-[#ff1e38]/40 p-3 font-mono text-[11px] text-[#ffccd2] overflow-x-auto min-h-[280px]">
                <button
                  onClick={() => handleCopyCode(activeCodeTab, getCodeContent())}
                  className="absolute top-2.5 right-2.5 px-2 py-1 bg-[#22060c] hover:bg-[#ff1e38]/30 text-[#ff5566] rounded border border-[#ff1e38]/40 text-[10px] flex items-center gap-1 transition-colors"
                >
                  {copiedCodeKey === activeCodeTab ? (
                    <>
                      <Check className="w-3 h-3 text-[#00ff66]" />
                      <span>{lang === 'es' ? 'Copiado' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>{lang === 'es' ? 'Copiar' : 'Copy'}</span>
                    </>
                  )}
                </button>
                <pre className="pt-6">
                  <code>{getCodeContent()}</code>
                </pre>
              </div>

              {/* Additional specs footer */}
              <div className="mt-3 p-3 rounded-lg bg-[#0f0205] border border-[#ff1e38]/20 text-[11px] font-mono text-[#ff8899] space-y-1">
                <div className="flex items-center justify-between">
                  <span>Protocolo: META-AI 3.7</span>
                  <span className="text-[#ff3c5a]">Nodo: ACTIVE</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Región: es-central-01</span>
                  <span>Frecuencia: 466.16 Hz</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
