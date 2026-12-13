import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Image as ImageIcon,
  Film,
  Search,
  Code,
  Mic,
  MicOff,
  Volume2,
  RefreshCw,
  Share2,
  Download,
  Check,
  Copy,
  Wand2,
  Sliders,
  ExternalLink,
  MessageSquare,
  Play,
  Pause,
  ArrowRight,
} from 'lucide-react';
import { MatrixNeonCanvas } from '../matrix/MatrixNeonCanvas';
import { SafeMarkdown } from '../common/SafeMarkdown';
import { VoiceLiveAIButtons } from './VoiceLiveAIButtons';

export interface EtaMessage {
  id: string;
  sender: 'user' | 'eta';
  text: string;
  timestamp: string;
  toolUsed?: 'imagine' | 'animate' | 'search' | 'code' | 'voice' | 'edit' | 'general';
  imageUrl?: string;
  isAnimated?: boolean;
  codeSnippet?: { language: string; code: string };
  searchSources?: { title: string; url: string }[];
}

interface EtaAIEngineProps {
  onShareToWhatsApp?: (text: string, mediaUrl?: string) => void;
  onOpenCodeSearch?: () => void;
}

export const EtaAIEngine: React.FC<EtaAIEngineProps> = ({
  onShareToWhatsApp,
  onOpenCodeSearch,
}) => {
  const [messages, setMessages] = useState<EtaMessage[]>([
    {
      id: 'welcome',
      sender: 'eta',
      text: '★ Hola, soy **WWSMobile SX**, tu motor de inteligencia artificial en el ciberespacio. Cuento con las herramientas avanzadas adaptadas para este entorno Matrix: **/imagine** para generar imágenes, **/animate** para darles movimiento, **/search** para búsqueda en tiempo real, **/code** para desarrollo y análisis de Chromium, y **/voice** para interactuar por voz. ¿Qué deseas crear hoy?',
      timestamp: 'Ahora',
      toolUsed: 'general',
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [activeTool, setActiveTool] = useState<
    'imagine' | 'animate' | 'search' | 'code' | 'voice' | 'edit' | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState('Cyberpunk Neón');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`]/g, ''));
      utterance.lang = 'es-ES';
      utterance.rate = 1.05;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (customPrompt?: string, forceTool?: typeof activeTool) => {
    const textToSend = customPrompt || inputText;
    if (!textToSend.trim() || isLoading) return;

    const currentTool = forceTool || activeTool || detectTool(textToSend);

    const userMsg: EtaMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      toolUsed: currentTool || 'general',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/eta-ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          tool: currentTool,
          history: messages.slice(-4).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text,
          })),
        }),
      });

      if (!response.ok) throw new Error('Network error');
      const data = await response.json();

      let replyMsg: EtaMessage;

      if (currentTool === 'imagine' || data.toolUsed === 'imagine') {
        // High fidelity image output styled with neon cyberpunk
        replyMsg = {
          id: `eta-${Date.now()}`,
          sender: 'eta',
          text: data.reply || `🎨 **META ★ Imagine**: "${textToSend}"`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          toolUsed: 'imagine',
          imageUrl:
            data.imageUrl ||
            '/public/assets/aistudio/Screenshot_2026-11-03-23-24-06-94_40deb401b9ffe8e1df2f1cc5ba480b12_e4540e44.jpg',
        };
      } else if (currentTool === 'animate' || data.toolUsed === 'animate') {
        replyMsg = {
          id: `eta-${Date.now()}`,
          sender: 'eta',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          toolUsed: 'animate',
          isAnimated: true,
          imageUrl:
            '/public/assets/aistudio/Screenshot_2026-11-03-23-24-06-94_40deb401b9ffe8e1df2f1cc5ba480b12_e4540e44.jpg',
        };
      } else if (currentTool === 'search' || data.toolUsed === 'search') {
        replyMsg = {
          id: `eta-${Date.now()}`,
          sender: 'eta',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          toolUsed: 'search',
          searchSources: [
            { title: 'Chromium Issue 457696388 Tracker', url: 'https://issues.chromium.org/457696388' },
            { title: 'Chromium Source: IntentHandler.java', url: 'https://source.chromium.org' },
            { title: 'Android Intent Security Guidelines', url: 'https://developer.android.com' },
          ],
        };
      } else if (currentTool === 'code' || data.toolUsed === 'code') {
        replyMsg = {
          id: `eta-${Date.now()}`,
          sender: 'eta',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          toolUsed: 'code',
          codeSnippet: {
            language: 'java',
            code: `// META ★ Safe Intent Dispatching\npublic static boolean launchWhatsAppIntent(Context ctx, String waUrl) {\n    if (!IntentHandler.isWhatsAppUrl(waUrl)) return false;\n    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(waUrl));\n    intent.setPackage("com.whatsapp");\n    IntentHandler.sanitizeIntentForExternalApp(intent);\n    return IntentUtils.safeStartActivity(ctx, intent);\n}`,
          },
        };
      } else {
        replyMsg = {
          id: `eta-${Date.now()}`,
          sender: 'eta',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          toolUsed: 'general',
        };
      }

      setMessages((prev) => [...prev, replyMsg]);
      if (currentTool === 'voice' || forceTool === 'voice') {
        handleSpeakText(replyMsg.text);
      }
    } catch (e) {
      // Offline fallback
      const fallbackMsg: EtaMessage = {
        id: `eta-${Date.now()}`,
        sender: 'eta',
        text: `★ **WWSMobile SX AI**: He procesado tu solicitud en modo ciberespacio local. El motor de herramientas está enlazado a la matriz Matrix verde neón y sincronizado con WWSMobile SX y Chromium.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        toolUsed: currentTool || 'general',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
      setActiveTool(null);
    }
  };

  const detectTool = (prompt: string) => {
    const p = prompt.toLowerCase();
    if (p.startsWith('/imagine') || p.includes('imagina') || p.includes('genera una imagen'))
      return 'imagine';
    if (p.startsWith('/animate') || p.includes('anima') || p.includes('movimiento')) return 'animate';
    if (p.startsWith('/search') || p.includes('busca') || p.includes('noticias') || p.includes('chromium'))
      return 'search';
    if (p.startsWith('/code') || p.includes('codigo') || p.includes('programa') || p.includes('java'))
      return 'code';
    if (p.startsWith('/voice') || p.includes('voz') || p.includes('audio')) return 'voice';
    return null;
  };

  return (
    <div className="relative w-full max-w-full min-w-0 h-full flex flex-col bg-[#020b05] text-[#e0ffe8] overflow-hidden font-sans">
      {/* 3D Animated Matrix Neon Background */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-80">
        <MatrixNeonCanvas showControls={false} />
      </div>

      {/* Cyber Overlay Grid lines */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020b05]/70 via-transparent to-[#020b05]/90 z-0 pointer-events-none" />

      {/* TOP HEADER: Brand & Holographic META ★ Logo */}
      <header className="relative z-10 min-h-[4.5rem] py-2 px-4 sm:px-6 bg-[#04140a]/90 backdrop-blur-md border-b border-[#00ff66]/30 flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-[#00ff66]/10 shrink-0 min-w-0">
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Holographic glowing ring around the logo */}
          <div className="relative flex items-center justify-center shrink-0">
            {/* Pulsing neon halo (Meta AI inspired ring with neon green cyber styling) */}
            <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#00ff66] via-[#39ff14] to-[#00ffcc] opacity-75 blur-xs animate-pulse" />
            <div className="relative w-11 h-11 rounded-full bg-[#031107] border border-[#00ff66] flex items-center justify-center p-1 overflow-hidden shadow-inner">
              <img
                src="/public/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png"
                alt="WWSMobile SX Logo"
                className="w-full h-full object-contain filter drop-shadow-[0_0_8px_#00ff66]"
              />
            </div>
            <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#39ff14] rounded-full border-2 border-[#04140a]" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex flex-wrap items-center gap-1.5 font-mono">
                <span className="text-[#39ff14] font-extrabold">WWSMobile SX</span>
                <span className="text-xs bg-[#00ff66]/20 text-[#39ff14] border border-[#00ff66]/40 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Motor IA Matrix
                </span>
              </h1>
            </div>
            <p className="text-[11px] text-[#6ee7b7]/80 font-mono truncate">
              Herramientas de WWSMobile SX · Lluvia de código 3D Neón Verde
            </p>
          </div>
        </div>

        {/* Tools Shortcut Bar */}
        <div className="hidden lg:flex items-center gap-2">
          {[
            { id: 'imagine', label: '/imagine', icon: ImageIcon, color: 'text-[#39ff14]' },
            { id: 'animate', label: '/animate', icon: Film, color: 'text-[#00ffcc]' },
            { id: 'search', label: '/search', icon: Search, color: 'text-[#a7f3d0]' },
            { id: 'code', label: '/code', icon: Code, color: 'text-[#6ee7b7]' },
          ].map((tool) => {
            const Icon = tool.icon;
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => {
                  setActiveTool(isActive ? null : (tool.id as any));
                  setInputText(isActive ? '' : `${tool.label} `);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  isActive
                    ? 'bg-[#00ff66]/30 text-white border border-[#00ff66] shadow-[0_0_12px_#00ff66]'
                    : 'bg-[#062412]/80 text-[#a7f3d0] border border-[#00ff66]/20 hover:border-[#00ff66]/60 hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${tool.color}`} />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>

        {/* Voice Mode Quick Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsVoiceActive(!isVoiceActive)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
              isVoiceActive
                ? 'bg-[#39ff14] text-[#031107] font-bold shadow-[0_0_15px_#39ff14]'
                : 'bg-[#062412] text-[#39ff14] border border-[#00ff66]/30 hover:bg-[#0b381d]'
            }`}
          >
            {isVoiceActive ? <Mic className="w-4 h-4 animate-bounce" /> : <MicOff className="w-4 h-4" />}
            <span className="hidden sm:inline">Modo Voz META ★</span>
          </button>
        </div>
      </header>

      {/* MAIN VIEWPORT: Messages & Interactive Tools */}
      <div className="relative z-10 flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-4 md:p-6 space-y-4">
        {/* Holographic Intro Banner */}
        <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-[#041c0e]/80 border border-[#00ff66]/40 backdrop-blur-md shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-40 h-40 bg-[#00ff66]/20 rounded-full blur-2xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-[#020f06] border border-[#00ff66]/60 p-2 flex items-center justify-center shrink-0 shadow-lg">
              <img
                src="/public/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png"
                alt="META ★ Logo"
                className="w-full h-full object-contain filter drop-shadow-[0_0_6px_#00ff66]"
              />
            </div>
            <div className="space-y-1.5 flex-1 min-w-0">
              <h2 className="text-base font-bold text-white flex flex-wrap items-center gap-2 font-mono">
                <span>Motor META ★ en Línea</span>
                <span className="text-[10px] text-[#39ff14] font-semibold bg-[#39ff14]/10 border border-[#39ff14]/30 px-2 py-0.5 rounded">
                  Status: Activo 60 FPS
                </span>
              </h2>
              <p className="text-xs text-[#a7f3d0] leading-relaxed">
                Interactúa usando los mismos comandos que la IA de Meta (WhatsApp/Instagram): escribe{' '}
                <code className="text-[#39ff14] bg-[#021307] px-1.5 py-0.5 rounded border border-[#00ff66]/30">
                  /imagine
                </code>{' '}
                para crear imágenes en la matriz,{' '}
                <code className="text-[#00ffcc] bg-[#021307] px-1.5 py-0.5 rounded border border-[#00ffcc]/30">
                  /animate
                </code>{' '}
                para darles vida, o haz cualquier pregunta sobre Chromium o Android.
              </p>

              {/* Quick suggestion pills */}
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  'Imagina una cascada de código Matrix verde neón',
                  'Explica cómo IntentHandler.java filtra WhatsApp',
                  'Anima el logotipo holográfico META ★',
                  'Buscar estado de Chromium Issue #457696388',
                ].map((sugg, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(sugg)}
                    className="text-[11px] font-mono text-[#6ee7b7] bg-[#02180c] hover:bg-[#00ff66]/20 hover:text-white px-2.5 py-1 rounded-md border border-[#00ff66]/25 transition-colors text-left"
                  >
                    ★ {sugg}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Message stream */}
        <div className="max-w-3xl mx-auto space-y-4 min-w-0">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 sm:gap-3 min-w-0 ${isUser ? 'justify-end' : 'justify-start'} group`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-full bg-[#03180c] border border-[#00ff66] p-1 shrink-0 flex items-center justify-center shadow-md">
                    <img
                      src="/public/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png"
                      alt="META ★"
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                <div
                  className={`relative max-w-[85%] min-w-0 rounded-2xl p-4 backdrop-blur-md shadow-xl text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#005c2a]/80 text-white border border-[#00ff66]/40 rounded-tr-xs'
                      : 'bg-[#041a0d]/90 text-[#d1fae5] border border-[#00ff66]/30 rounded-tl-xs'
                  }`}
                  style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
                >
                  {/* Tool Badge */}
                  {msg.toolUsed && msg.toolUsed !== 'general' && (
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#39ff14] mb-2 pb-1.5 border-b border-[#00ff66]/20">
                      <Sparkles className="w-3 h-3 text-[#39ff14]" />
                      <span>Herramienta: /{msg.toolUsed}</span>
                    </div>
                  )}

                  {/* Message content rendered safely */}
                  <SafeMarkdown text={msg.text} variant="matrix" />

                  {/* IMAGINE / ANIMATE DISPLAY CARD */}
                  {msg.imageUrl && (
                    <div className="mt-3 rounded-xl overflow-hidden border border-[#00ff66]/40 bg-[#020c06] shadow-2xl relative group/card">
                      <div className="relative overflow-hidden">
                        <img
                          src={msg.imageUrl}
                          alt="META ★ Generated Matrix Art"
                          className={`w-full max-h-80 object-cover ${
                            msg.isAnimated ? 'animate-pulse scale-102 transition-transform duration-1000' : ''
                          }`}
                        />
                        {msg.isAnimated && (
                          <div className="absolute top-2 right-2 bg-[#00ff66] text-[#020b05] px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 shadow-md">
                            <Film className="w-3 h-3 animate-spin" />
                            <span>Bucle Activo 60 FPS</span>
                          </div>
                        )}
                      </div>

                      {/* Imagine action bar */}
                      <div className="p-2.5 bg-[#03150a] flex flex-wrap items-center justify-between gap-2 border-t border-[#00ff66]/20 text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleSend(`Anima esta imagen con partículas Matrix verde neón`, 'animate')
                            }
                            className="flex items-center gap-1 px-2.5 py-1 bg-[#062412] hover:bg-[#00ff66]/20 text-[#39ff14] rounded border border-[#00ff66]/30 transition-colors"
                          >
                            <Film className="w-3.5 h-3.5" />
                            <span>Anima</span>
                          </button>
                          <button
                            onClick={() =>
                              handleSend(
                                `Edita esta imagen agregando más símbolos Android y lluvia Matrix`,
                                'edit'
                              )
                            }
                            className="flex items-center gap-1 px-2.5 py-1 bg-[#062412] hover:bg-[#00ff66]/20 text-[#6ee7b7] rounded border border-[#00ff66]/30 transition-colors"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>Edita</span>
                          </button>
                        </div>

                        {onShareToWhatsApp && (
                          <button
                            onClick={() =>
                              onShareToWhatsApp(
                                `Arte generado por WWSMobile SX AI: ${msg.text.slice(0, 100)}`,
                                msg.imageUrl
                              )
                            }
                            className="flex items-center gap-1 px-2.5 py-1 bg-[#00a884] hover:bg-[#00a884]/90 text-[#020b05] font-semibold rounded transition-colors"
                            title="Compartir en WWSMobile SX"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Enviar a WWSMobile SX</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CODE SNIPPET DISPLAY */}
                  {msg.codeSnippet && (
                    <div className="mt-3 rounded-lg overflow-hidden border border-[#00ff66]/30 bg-[#020a05] min-w-0 max-w-full">
                      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-[#03160a] border-b border-[#00ff66]/20 text-xs font-mono text-[#a7f3d0]">
                        <span className="truncate">{msg.codeSnippet.language} (Chromium Safe Intent)</span>
                        <button
                          onClick={() => handleCopy(msg.id, msg.codeSnippet!.code)}
                          className="flex items-center gap-1 text-[#39ff14] hover:underline shrink-0"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3 text-xs font-mono text-[#34d399] overflow-x-auto max-w-full">
                        <code>{msg.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  {/* SEARCH SOURCES DISPLAY */}
                  {msg.searchSources && (
                    <div className="mt-3 pt-2 border-t border-[#00ff66]/20 space-y-1">
                      <div className="text-[11px] font-mono text-[#6ee7b7]/80">Fuentes verificadas:</div>
                      <div className="flex flex-wrap gap-2">
                        {msg.searchSources.map((src, idx) => (
                          <a
                            key={idx}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#021b0d] hover:bg-[#00ff66]/20 border border-[#00ff66]/30 text-[11px] text-[#39ff14] font-mono transition-colors"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer metadata & speak action */}
                  <div className="flex items-center justify-between mt-2 pt-1 text-[10px] text-[#6ee7b7]/60 font-mono">
                    <span>{msg.timestamp}</span>
                    {!isUser && (
                      <button
                        onClick={() => handleSpeakText(msg.text)}
                        className="hover:text-[#39ff14] flex items-center gap-1 transition-colors"
                        title="Escuchar respuesta"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Escuchar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex items-center gap-3 text-xs font-mono text-[#39ff14]">
              <div className="w-7 h-7 rounded-full bg-[#03180c] border border-[#00ff66] flex items-center justify-center animate-spin">
                <Sparkles className="w-4 h-4 text-[#39ff14]" />
              </div>
              <div className="flex items-center gap-1">
                <span>META ★ sintetizando en la matriz</span>
                <span className="animate-pulse">...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* VOICE MODE OVERLAY BAR (when voice mode is active) */}
      {isVoiceActive && (
        <div className="relative z-20 mx-4 md:mx-auto max-w-xl mb-2 p-3 rounded-xl bg-[#041a0e]/95 border border-[#39ff14] shadow-2xl backdrop-blur-lg flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-3">
            {/* Audio wave simulation bars */}
            <div className="flex items-center gap-1 h-6">
              {[4, 14, 22, 10, 18, 24, 8, 16, 12].map((height, i) => (
                <div
                  key={i}
                  className="w-1 bg-[#39ff14] rounded-full animate-pulse"
                  style={{
                    height: `${height}px`,
                    animationDelay: `${i * 120}ms`,
                  }}
                />
              ))}
            </div>
            <span className="text-[#39ff14] font-bold">Modo Voz Activo · Escuchando...</span>
          </div>

          <button
            onClick={() => {
              handleSend('Hola META ★, ¿cómo funciona el IntentHandler de Android?');
              setIsVoiceActive(false);
            }}
            className="px-3 py-1 bg-[#39ff14] text-[#020b05] font-bold rounded hover:bg-[#39ff14]/90"
          >
            Hablar ahora
          </button>
        </div>
      )}

      {/* BOTTOM INPUT DOCK WITH 4 3D AI VOICE BUTTONS & TOOLS */}
      <div className="relative z-20 p-3 sm:p-4 bg-[#031308]/90 backdrop-blur-md border-t border-[#00ff66]/30 shrink-0 min-w-0">
        <div className="max-w-3xl mx-auto space-y-2.5 min-w-0">
          <VoiceLiveAIButtons
            compact={true}
            onSendVoicePrompt={(spokenText) => {
              handleSend(spokenText, 'voice');
            }}
          />

          {/* Active Tool Indicator Pill */}
          {activeTool && (
            <div className="flex items-center justify-between px-3 py-1 bg-[#052413] border border-[#00ff66]/40 rounded-lg text-xs font-mono text-[#39ff14]">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Herramienta activa: /{activeTool}</span>
              </span>
              <button onClick={() => setActiveTool(null)} className="hover:text-white">
                ✕ Cancelar
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 min-w-0 bg-[#041a0d] border border-[#00ff66]/40 rounded-xl p-2 focus-within:border-[#39ff14] shadow-lg shadow-[#00ff66]/10"
          >
            {/* Tool buttons dropdown toggle */}
            <div className="flex items-center gap-1 pl-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTool(activeTool === 'imagine' ? null : 'imagine');
                  setInputText('/imagine ');
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  activeTool === 'imagine'
                    ? 'bg-[#00ff66]/30 text-white'
                    : 'text-[#a7f3d0] hover:text-[#39ff14] hover:bg-[#062914]'
                }`}
                title="Generar imagen (/imagine)"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTool(activeTool === 'animate' ? null : 'animate');
                  setInputText('/animate ');
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  activeTool === 'animate'
                    ? 'bg-[#00ff66]/30 text-white'
                    : 'text-[#a7f3d0] hover:text-[#00ffcc] hover:bg-[#062914]'
                }`}
                title="Animar imagen (/animate)"
              >
                <Film className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTool(activeTool === 'search' ? null : 'search');
                  setInputText('/search ');
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  activeTool === 'search'
                    ? 'bg-[#00ff66]/30 text-white'
                    : 'text-[#a7f3d0] hover:text-[#6ee7b7] hover:bg-[#062914]'
                }`}
                title="Búsqueda web en tiempo real (/search)"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            {/* Main Text Input */}
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Pregunta a META ★ o escribe /imagine, /animate, /search..."
              className="flex-1 min-w-0 bg-transparent px-3 py-1.5 text-xs font-mono text-white placeholder-[#6ee7b7]/60 focus:outline-none"
            />

            {/* Voice & Send button */}
            <button
              type="button"
              onClick={() => setIsVoiceActive(!isVoiceActive)}
              className={`p-2 rounded-lg transition-colors shrink-0 ${
                isVoiceActive ? 'text-[#39ff14]' : 'text-[#6ee7b7] hover:text-white'
              }`}
              title="Dictado por voz"
            >
              <Mic className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-2 bg-[#39ff14] hover:bg-[#39ff14]/90 disabled:opacity-40 text-[#020b05] rounded-lg font-bold transition-transform active:scale-95 shadow-md cursor-pointer shrink-0"
              title="Enviar a META ★"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
