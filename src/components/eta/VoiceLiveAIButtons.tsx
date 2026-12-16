import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Volume2,
  Mic,
  Send,
  Square,
  AlertTriangle,
  Sparkles,
  VolumeX,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  RealtimeVoiceSession,
  speakSpanish,
  stopSpeaking,
  isSpeechRecognitionAvailable,
  isMicrophoneAvailable,
} from '../../utils/speechVoiceService';

export type VoiceButtonMode = 'flotante' | 'neon' | 'live' | 'orbital';

interface VoiceLiveAIButtonsProps {
  onSendVoicePrompt: (spokenText: string) => void | Promise<void>;
  compact?: boolean;
}

const QUICK_VOICE_PROMPTS = [
  'Hola wwsmobile sxcaner, ¿cómo estás hoy?',
  'Explica cómo funciona SistemobileRouter en Sistemobile DC',
  '¿Cuáles son las herramientas de Gameta/GIA y Minomus✹?',
  'Genera una descripción SXcaner y Gadrael en tiempo real',
];

export const VoiceLiveAIButtons: React.FC<VoiceLiveAIButtonsProps> = ({
  onSendVoicePrompt,
  compact = false,
}) => {
  const [activeMode, setActiveMode] = useState<VoiceButtonMode | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micVolume, setMicVolume] = useState(0);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [isSpeakingResponse, setIsSpeakingResponse] = useState(false);
  const [isSendingPrompt, setIsSendingPrompt] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const voiceSessionRef = useRef<RealtimeVoiceSession | null>(null);

  // Initialize and clean up voice session
  useEffect(() => {
    voiceSessionRef.current = new RealtimeVoiceSession();
    return () => {
      voiceSessionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  // Timer ticks ONLY when speech recognition is truly active and listening
  useEffect(() => {
    if (!isListening) {
      setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isListening]);

  const formatDuration = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSecs % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const handleStopListening = async (sendTranscript = true) => {
    const session = voiceSessionRef.current;
    const finalTxt = session?.transcript || liveTranscript;

    if (session) {
      session.stop();
    }

    setIsListening(false);
    setActiveMode(null);
    setMicVolume(0);

    if (sendTranscript && finalTxt.trim()) {
      await dispatchPrompt(finalTxt.trim());
    }
  };

  const dispatchPrompt = async (text: string) => {
    setIsSendingPrompt(true);
    setLiveTranscript(text);
    stopSpeaking();

    try {
      await onSendVoicePrompt(text);
    } catch {
      // Error handled by parent
    } finally {
      setIsSendingPrompt(false);
    }
  };

  const handleStartVoiceSession = async (mode: VoiceButtonMode) => {
    // If clicking the same active mode, stop and send what was captured
    if (activeMode === mode && isListening) {
      await handleStopListening(true);
      return;
    }

    // Reset previous states
    setErrorNotice(null);
    setLiveTranscript('');
    setElapsedSeconds(0);
    setMicVolume(0);
    setActiveMode(mode);
    stopSpeaking();

    // Check availability first
    if (!isSpeechRecognitionAvailable()) {
      setActiveMode(null);
      setIsListening(false);
      setErrorNotice(
        'El reconocimiento de voz no está soportado en este navegador. Utiliza la alternativa directa de voz a continuación.'
      );
      return;
    }

    if (!isMicrophoneAvailable()) {
      setActiveMode(null);
      setIsListening(false);
      setErrorNotice(
        'El micrófono no está accesible en este dispositivo o entorno iframe. Utiliza la alternativa funcional a continuación.'
      );
      return;
    }

    const session = voiceSessionRef.current;
    if (!session) return;

    const started = await session.start({
      onStart: () => {
        setIsListening(true);
        setErrorNotice(null);
      },
      onResult: (text, _isFinal) => {
        setLiveTranscript(text);
      },
      onVolumeChange: (vol) => {
        setMicVolume(vol);
      },
      onError: (errType, msg) => {
        setIsListening(false);
        setActiveMode(null);
        setMicVolume(0);
        setErrorNotice(msg);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });

    if (!started) {
      setIsListening(false);
      setActiveMode(null);
    }
  };

  const handleStopSpeakingAudio = () => {
    stopSpeaking();
    setIsSpeakingResponse(false);
  };

  const handleQuickPromptClick = async (prompt: string) => {
    setErrorNotice(null);
    setManualInput(prompt);
    await dispatchPrompt(prompt);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim() || isSendingPrompt) return;
    const txt = manualInput.trim();
    setManualInput('');
    await dispatchPrompt(txt);
  };

  return (
    <div
      className={`rounded-2xl border border-[#38bdf8]/40 bg-[#040e24]/95 backdrop-blur-md shadow-[0_8px_32px_rgba(2,12,34,0.7)] ${
        compact ? 'p-2.5' : 'p-3.5'
      } space-y-3 select-none`}
    >
      {/* Header zone with status indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-[#bae6fd]">
          <Volume2 className="w-4 h-4 text-[#fbbf24] shrink-0" />
          <span className="font-bold text-white">Hablar en vivo con la IA (es-MX)</span>
        </div>

        <div className="flex items-center gap-2">
          {isSpeakingResponse && (
            <button
              type="button"
              onClick={handleStopSpeakingAudio}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#fbbf24]/20 border border-[#fbbf24]/40 text-[10px] font-mono text-[#fbbf24] hover:bg-[#fbbf24]/30 cursor-pointer"
              title="Silenciar respuesta de voz"
            >
              <VolumeX className="w-3 h-3" />
              <span>Silenciar</span>
            </button>
          )}

          {isListening && (
            <button
              type="button"
              onClick={() => handleStopListening(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/25 hover:bg-red-500/40 border border-red-400/50 text-[11px] font-mono font-bold text-red-200 cursor-pointer shadow-[0_0_10px_rgba(239,68,68,0.3)] transition-colors"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Detener y Enviar</span>
            </button>
          )}
        </div>
      </div>

      {/* The 4 3D AI Voice Buttons */}
      <div className="flex flex-wrap items-center justify-around sm:justify-start gap-3.5 py-1">
        {/* 1. Botón flotante 3D */}
        <button
          type="button"
          onClick={() => handleStartVoiceSession('flotante')}
          className={`boton-flotante ${activeMode === 'flotante' && isListening ? 'is-active' : ''}`}
          aria-label="Transmitir en vivo"
          title="Opción 1: Botón Flotante 3D con micrófono (Transmitir en vivo)"
        >
          <span className="icono-microfono">🎙</span>
          <span className="ondas" />
        </button>

        {/* 2. Botón neón 3D */}
        <button
          type="button"
          onClick={() => handleStartVoiceSession('neon')}
          className={`boton-neon ${activeMode === 'neon' && isListening ? 'is-active' : ''}`}
          title="Opción 2: Botón Neón 3D (EMITIR EN VIVO)"
        >
          EMITIR EN VIVO
        </button>

        {/* 3. Botón live 3D */}
        <button
          type="button"
          onClick={() => handleStartVoiceSession('live')}
          className={`boton-live ${activeMode === 'live' && isListening ? 'is-active' : ''}`}
          title="Opción 3: Botón Live 3D con contador real"
        >
          <span className="punto" />
          <span>EN VIVO</span>
          <time>{formatDuration(elapsedSeconds)}</time>
        </button>

        {/* 4. Botón 3D Consola IA Directa */}
        <button
          type="button"
          onClick={() => handleStartVoiceSession('orbital')}
          className={`boton-ia-3d ${activeMode === 'orbital' && isListening ? 'is-active' : ''}`}
          title="Opción 4: HABLAR IA 3D"
        >
          <Radio className="w-4 h-4 shrink-0" />
          <span>HABLAR IA 3D</span>
        </button>
      </div>

      {/* ACTIVE REAL-TIME LISTENING DOCK (Only visible when microphone is truly listening) */}
      {isListening && (
        <div className="p-3 rounded-xl bg-[#06183a] border border-[#39ff14]/50 shadow-[0_0_20px_rgba(57,255,20,0.2)] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[#39ff14] font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#39ff14] animate-ping" />
              <span>Escuchando en vivo (es-MX)...</span>
              <span className="tabular-nums bg-[#020b05] px-1.5 py-0.5 rounded border border-[#39ff14]/30 text-white">
                {formatDuration(elapsedSeconds)}
              </span>
            </div>

            {/* Dynamic Volume Waves Meter */}
            <div className="flex items-center gap-1 h-5 px-2 bg-[#030d22] rounded-md border border-[#38bdf8]/30">
              {[12, 28, 45, 60, 45, 28, 14].map((baseHeight, i) => {
                const scaledHeight = Math.max(4, Math.min(22, (baseHeight * (micVolume + 15)) / 70));
                return (
                  <span
                    key={i}
                    style={{ height: `${scaledHeight}px` }}
                    className="w-1 bg-[#39ff14] rounded-full transition-all duration-75"
                  />
                );
              })}
            </div>
          </div>

          {/* Real-time speech transcription preview */}
          <div className="min-h-[38px] p-2.5 rounded-lg bg-[#030d22] border border-[#38bdf8]/30 text-xs font-mono text-white flex items-center justify-between gap-2">
            <p className="flex-1 min-w-0 break-words">
              {liveTranscript ? (
                <span>&ldquo;{liveTranscript}&rdquo;</span>
              ) : (
                <span className="text-[#93c5fd]/60 italic">Habla por el micrófono para transcribir en tiempo real...</span>
              )}
            </p>
            {liveTranscript.trim() && (
              <button
                type="button"
                onClick={() => handleStopListening(true)}
                className="px-2 py-1 rounded bg-[#39ff14] text-[#020b05] text-[11px] font-bold shrink-0 hover:bg-[#39ff14]/90 cursor-pointer"
              >
                Enviar ahora
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sending state indicator */}
      {isSendingPrompt && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-[#0b1d42] border border-[#38bdf8]/40 text-xs font-mono text-[#38bdf8]">
          <Sparkles className="w-4 h-4 animate-spin text-[#fbbf24]" />
          <span>Enviando audio/texto a la IA y preparando respuesta por voz...</span>
        </div>
      )}

      {/* ERROR NOTICE & FUNCTIONAL ALTERNATIVE WHEN MIC IS DENIED OR NOT SUPPORTED */}
      {errorNotice && (
        <div className="p-3 rounded-xl bg-[#2b0c10] border border-red-500/50 text-xs space-y-2.5 shadow-lg">
          <div className="flex items-start gap-2 text-red-200">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <strong className="text-white block font-semibold">Aviso de micrófono:</strong>
              <p className="text-[11px] leading-relaxed text-red-200/90">{errorNotice}</p>
            </div>
          </div>

          {/* Functional Alternative inside the app */}
          <div className="pt-2 border-t border-red-500/25 space-y-2">
            <div className="text-[11px] font-medium text-[#ffd279] flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Alternativa activa: pulsa una pregunta para hablar con la IA por voz</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_VOICE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleQuickPromptClick(prompt)}
                  className="px-2.5 py-1 rounded-lg bg-[#0e1d35] hover:bg-[#1a345e] border border-[#38bdf8]/30 text-[11px] font-mono text-[#e0f2fe] text-left transition-colors cursor-pointer"
                >
                  🎙️ {prompt}
                </button>
              ))}
            </div>

            {/* Direct text prompt with voice speech output */}
            <form onSubmit={handleManualSubmit} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Escribe tu mensaje y la IA responderá por voz..."
                className="flex-1 min-w-0 bg-[#09152b] border border-[#38bdf8]/40 rounded-lg px-3 py-1.5 text-xs text-white placeholder-[#94a3b8] focus:outline-none focus:border-[#39ff14]"
              />
              <button
                type="submit"
                disabled={!manualInput.trim() || isSendingPrompt}
                className="px-3 py-1.5 rounded-lg bg-[#39ff14] hover:bg-[#39ff14]/90 disabled:opacity-40 text-[#020b05] text-xs font-bold cursor-pointer shrink-0"
              >
                Hablar con IA
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
