import React, { useState } from 'react';
import {
  Play,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Terminal,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Code2,
  FileCode,
} from 'lucide-react';
import { INTENT_SIMULATIONS } from '../../data/mockData';
import { IntentSimulation } from '../../types';

interface IntentStudioProps {
  initialUrl?: string;
  onOpenWhatsAppChat: (phone: string, text: string) => void;
  onOpenCodeSearchMatch: (matchIndex: number) => void;
}

export const IntentStudio: React.FC<IntentStudioProps> = ({
  initialUrl,
  onOpenWhatsAppChat,
  onOpenCodeSearchMatch,
}) => {
  const [selectedSim, setSelectedSim] = useState<IntentSimulation>(INTENT_SIMULATIONS[0]);
  const [customDataUri, setCustomDataUri] = useState(
    initialUrl || 'https://wa.me/34612345678?text=Hola%20desde%20Sistemobile'
  );
  const [customAction, setCustomAction] = useState('sxcaner.route.action.VIEW');
  const [customPackage, setCustomPackage] = useState('com.wwsmobile.sxcaner');
  const [executionLog, setExecutionLog] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<'success' | 'sanitized' | 'blocked' | null>(
    null
  );

  const handleSelectPreset = (sim: IntentSimulation) => {
    setSelectedSim(sim);
    setCustomDataUri(sim.dataUri);
    setCustomAction(sim.action);
    setCustomPackage(sim.packageName);
    setExecutionLog([]);
    setExecutionResult(null);
  };

  const handleRunSimulation = () => {
    setIsExecuting(true);
    setExecutionLog([]);
    setExecutionResult(null);

    const logs: string[] = [];
    logs.push(`[SistemobileRouter] Evaluando ruta entrante: action=${customAction}`);
    logs.push(`[SistemobileRouter] Data URI recibida: ${customDataUri || '(vacía)'}`);

    setTimeout(() => {
      const isSxScheme =
        customDataUri.startsWith('wwsmobilesx://') ||
        customDataUri.includes('wa.me') ||
        customDataUri.includes('wwsmobilesx.com');
      const isSxPackage = customPackage === 'com.wwsmobile.sxcaner';

      logs.push(`[SistemobileRouter] Verificando isSxcanerLink(): schemeMatch=${isSxScheme}, packageMatch=${isSxPackage}`);

      if (isSxScheme || isSxPackage) {
        logs.push(`[SistemobileRouter] Match positivo para wwsmobile sxcaner. Ejecutando GadraelGuard.sanitizeRoute()`);
        logs.push(`[GadraelGuard] Limpiando EXTRA_PARENT_ROUTE y parámetros internos de Sistemobile DC`);
        logs.push(`[MinomusCore] Preparando despacho seguro con MinomusCore.safeStart()`);
        logs.push(`[Sistemobile Runtime] Target Component: com.wwsmobile.sxcaner/.SxcanerActivity`);
        setExecutionResult('success');
      } else if (customDataUri.includes('malicious') || customPackage.includes('unknown')) {
        logs.push(`[GadraelWarning] Origen externo no verificado detectado. Filtro Gadrael activado.`);
        logs.push(`[GadraelGuard] Parámetros confidenciales bloqueados.`);
        setExecutionResult('sanitized');
      } else {
        logs.push(`[SistemobileRouter] La ruta no pertenece a wwsmobile sxcaner. Se abre en el navegador de Sistemobile.`);
        setExecutionResult('blocked');
      }

      setExecutionLog(logs);
      setIsExecuting(false);
    }, 400);
  };

  // Convert route to CLI shell command
  const adbCommand = `sistemobile-cli route start -a ${customAction} -d "${customDataUri}" ${
    customPackage ? `-p ${customPackage}` : ''
  }`;

  return (
    <div className="flex flex-col h-full w-full max-w-full min-w-0 bg-[#0c1317] text-[#e9edef] overflow-y-auto overflow-x-hidden p-4 md:p-8 select-none">
      <div className="max-w-6xl mx-auto w-full min-w-0 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222e35] pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#00a884] uppercase tracking-wider mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Sistemobile DC &amp; wwsmobile sxcaner · Motor de Rutas</span>
            </div>
            <h1 className="text-2xl font-bold text-white">
              Simulador de Rutas: SistemobileRouter.java
            </h1>
            <p className="text-sm text-[#8696a0] mt-1">
              Comprueba cómo Sistemobile DC y Gadrael validan, sanitizan y despachan enlaces wa.me y de wwsmobile sxcaner.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpenCodeSearchMatch(0)}
              className="flex items-center gap-2 px-3.5 py-2 bg-[#202c33] hover:bg-[#2a3942] text-[#e9edef] border border-[#374248] rounded-lg text-xs font-medium transition-colors"
            >
              <FileCode className="w-4 h-4 text-[#00a884]" />
              <span>Ver Código Fuente</span>
            </button>
          </div>
        </div>

        {/* Presets Grid */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#8696a0] uppercase tracking-wider">
            Casos de Prueba Predefinidos
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {INTENT_SIMULATIONS.map((sim) => {
              const isSelected = selectedSim.id === sim.id;
              return (
                <div
                  key={sim.id}
                  onClick={() => handleSelectPreset(sim)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#182229] border-[#00a884] shadow-md ring-1 ring-[#00a884]'
                      : 'bg-[#111b21] border-[#222e35] hover:border-[#374248]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-medium text-white mb-1">
                    <span className="truncate">{sim.title}</span>
                  </div>
                  <div className="text-[11px] text-[#8696a0] truncate font-mono">
                    {sim.dataUri || sim.action}
                  </div>
                  <p className="text-[11px] text-[#8696a0] mt-2 line-clamp-2 leading-snug">
                    {sim.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Intent Config & Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
          {/* Left: Intent Parameters */}
          <div className="bg-[#111b21] border border-[#222e35] rounded-xl p-5 space-y-4 min-w-0">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#00a884]" />
              <span>Parámetros de Ruta Sistemobile DC</span>
            </h3>

            <div>
              <label className="block text-xs font-medium text-[#8696a0] mb-1">
                Acción (Route Action)
              </label>
              <input
                type="text"
                value={customAction}
                onChange={(e) => setCustomAction(e.target.value)}
                className="w-full bg-[#182229] border border-[#222e35] rounded-lg px-3 py-2 text-xs font-mono text-[#e9edef] focus:outline-none focus:border-[#00a884]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8696a0] mb-1">
                Data URI (wa.me, wwsmobilesx:// o enlace web)
              </label>
              <input
                type="text"
                value={customDataUri}
                onChange={(e) => setCustomDataUri(e.target.value)}
                className="w-full bg-[#182229] border border-[#222e35] rounded-lg px-3 py-2 text-xs font-mono text-[#00a884] focus:outline-none focus:border-[#00a884]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8696a0] mb-1">
                Paquete de Destino (Package Name)
              </label>
              <input
                type="text"
                value={customPackage}
                onChange={(e) => setCustomPackage(e.target.value)}
                className="w-full bg-[#182229] border border-[#222e35] rounded-lg px-3 py-2 text-xs font-mono text-[#e9edef] focus:outline-none focus:border-[#00a884]"
              />
            </div>

            {/* CLI Command preview */}
            <div className="pt-2 border-t border-[#222e35]">
              <div className="flex items-center gap-1.5 text-xs text-[#8696a0] mb-1">
                <Terminal className="w-3.5 h-3.5" />
                <span>Comando Sistemobile CLI:</span>
              </div>
              <div
                className="p-2.5 bg-[#0c1317] rounded-lg border border-[#222e35] font-mono text-[11px] text-[#9cdcfe]"
                style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
              >
                {adbCommand}
              </div>
            </div>

            {/* Core Security Logic Reference */}
            <div className="pt-2 border-t border-[#222e35]">
              <div className="flex items-center gap-1.5 text-xs text-[#8696a0] mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00a884]" />
                <span>Lógica de Seguridad (SistemobileRouter.java):</span>
              </div>
              <div className="bg-[#0c1317] rounded-lg border border-[#374248] p-3 font-mono text-[10px] leading-relaxed overflow-x-auto max-w-full">
                <div className="text-purple-400">public static final</div> <div className="inline text-blue-400">String</div> <div className="inline text-amber-300">PACKAGE_SXCANER</div> = <div className="inline text-green-400">&quot;com.wwsmobile.sxcaner&quot;</div>;
                <div className="mt-2 text-purple-400">if</div> (<div className="inline text-blue-300">isSxcanerLink</div>(url)) {'{'}
                <div className="pl-4 text-blue-300">GadraelGuard.sanitizeRoute</div>(route);
                <div className="pl-4 text-purple-400">return</div> <div className="inline text-blue-300">MinomusCore.safeStart</div>(context, route);
                <div>{'}'}</div>
              </div>
            </div>

            <button
              onClick={handleRunSimulation}
              disabled={isExecuting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] rounded-lg font-semibold text-xs transition-colors shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isExecuting ? 'Evaluando...' : 'Ejecutar en SistemobileRouter.java'}</span>
            </button>
          </div>

          {/* Right: Sistemobile Execution Pipeline & Terminal Logs */}
          <div className="bg-[#111b21] border border-[#222e35] rounded-xl p-5 flex flex-col justify-between min-w-0">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#00a884]" />
                  <span>Log de Evaluación de Sistemobile DC</span>
                </h3>
                {executionResult && (
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      executionResult === 'success'
                        ? 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {executionResult === 'success'
                      ? 'Despachado a wwsmobile sxcaner'
                      : executionResult === 'sanitized'
                      ? 'Sanitizado por Gadrael'
                      : 'Bloqueado'}
                  </span>
                )}
              </div>

              {/* Console logs */}
              <div
                className="bg-[#0c1317] border border-[#222e35] rounded-lg p-3.5 h-64 overflow-y-auto font-mono text-xs space-y-1.5"
                style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
              >
                {executionLog.length > 0 ? (
                  executionLog.map((log, index) => (
                    <div
                      key={index}
                      className={`leading-relaxed ${
                        log.includes('GadraelWarning')
                          ? 'text-amber-400'
                          : log.includes('Match positivo')
                          ? 'text-[#00a884] font-semibold'
                          : 'text-[#8696a0]'
                      }`}
                    >
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center text-[#8696a0]">
                    <p>Haz clic en &ldquo;Ejecutar en SistemobileRouter.java&rdquo; para ver el trazado de seguridad.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom quick actions */}
            <div className="pt-4 mt-4 border-t border-[#222e35] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#8696a0]">
                ¿Quieres probar la conversación real en la app?
              </span>
              <button
                onClick={() => onOpenWhatsAppChat('+34 612 345 678', 'Hola desde el simulador de Sistemobile DC')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#202c33] hover:bg-[#2a3942] text-[#00a884] rounded-lg text-xs font-semibold border border-[#00a884]/30 transition-colors"
              >
                <span>Abrir en wwsmobile sxcaner</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
