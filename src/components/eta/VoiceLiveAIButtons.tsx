import React, { useState, useEffect, useRef } from 'react';
import { Radio, Volume2, Mic, Send, Square } from 'lucide-react';

export type VoiceButtonMode = 'flotante' | 'neon' | 'live' | 'orbital';

interface VoiceLiveAIButtonsProps {
  onSendVoicePrompt: (spokenText: string) => void;
  compact?: boolean;
}

export const VoiceLiveAIButtons: React.FC<VoiceLiveAIButtonsProps> = ({
  onSendVoicePrompt,
  compact = false,
}) => {
  const [activeMode, setActiveMode] = useState<VoiceButtonMode | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Live timer (00:00) ticking every second while any live mode is active
  useEffect(() => {
    if (!activeMode) {
      setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeMode]);

  // Clean up SpeechRecognition on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore cleanup error
      }
    };
  }, []);

  const formatDuration = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSecs % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const stopSession = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    setActiveMode(null);
    setStatusNotice(null);
  };

  const startVoiceSession = (mode: VoiceButtonMode) => {
    if (activeMode === mode) {
      if (transcript.trim()) {
        onSendVoicePrompt(transcript.trim());
        setTranscript('');
      }
      stopSession();
      return;
    }

    setActiveMode(mode);
    setElapsedSeconds(0);
    setStatusNotice('Escuchando en vivo... habla con la IA o escribe abajo.');

    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setStatusNotice('Micrófono en modo texto/voz directo listo. Escribe o presiona enviar.');
      return;
    }

    try {
      recognitionRef.current?.stop();
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'es-ES';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        setTranscript(combined.trim());

        const last = event.results[event.results.length - 1];
        if (last && last.isFinal && combined.trim()) {
          onSendVoicePrompt(combined.trim());
          setTranscript('');
        }
      };

      recognition.onerror = () => {
        setStatusNotice('Dictado listo en modo directo (escribe o usa micrófono del navegador).');
      };

      recognition.onend = () => {
        recognitionRef.current = null;
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch {
      setStatusNotice('Canal de voz IA activo. Escribe tu mensaje de voz y pulsa Enviar.');
    }
  };

  const handleManualSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) return;
    onSendVoicePrompt(transcript.trim());
    setTranscript('');
  };

  return (
    <div
      className={`rounded-2xl border border-[#38bdf8]/35 bg-[#040e24]/90 backdrop-blur-md shadow-[0_8px_28px_rgba(2,12,34,0.65)] ${
        compact ? 'p-2.5' : 'p-3.5'
      } space-y-3`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-[#bae6fd]">
          <Volume2 className="w-4 h-4 text-[#fbbf24] shrink-0" />
          <span className="font-bold text-white">Hablar con la IA · 4 Opciones 3D</span>
        </div>
        {activeMode && (
          <button
            type="button"
            onClick={stopSession}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-[11px] font-mono text-red-200 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Detener</span>
          </button>
        )}
      </div>

      {/* The 4 3D AI Voice Buttons */}
      <div className="flex flex-wrap items-center justify-around sm:justify-start gap-3.5 py-1">
        {/* 1. Botón flotante 3D */}
        <button
          type="button"
          onClick={() => startVoiceSession('flotante')}
          className={`boton-flotante ${activeMode === 'flotante' ? 'is-active' : ''}`}
          aria-label="Transmitir en vivo"
          title="Opción 1: Botón Flotante 3D (Transmitir en vivo)"
        >
          <span className="icono-microfono">🎙</span>
          <span className="ondas" />
        </button>

        {/* 2. Botón neón 3D */}
        <button
          type="button"
          onClick={() => startVoiceSession('neon')}
          className={`boton-neon ${activeMode === 'neon' ? 'is-active' : ''}`}
          title="Opción 2: Botón Neón 3D (EMITIR EN VIVO)"
        >
          EMITIR EN VIVO
        </button>

        {/* 3. Botón live 3D */}
        <button
          type="button"
          onClick={() => startVoiceSession('live')}
          className={`boton-live ${activeMode === 'live' ? 'is-active' : ''}`}
          title="Opción 3: Botón Live 3D con contador en tiempo real"
        >
          <span className="punto" />
          <span>EN VIVO</span>
          <time>{formatDuration(elapsedSeconds)}</time>
        </button>

        {/* 4. Botón 3D Consola IA Directa */}
        <button
          type="button"
          onClick={() => startVoiceSession('orbital')}
          className={`boton-ia-3d ${activeMode === 'orbital' ? 'is-active' : ''}`}
          title="Opción 4: Hablar con IA en 3D"
        >
          <Radio className="w-4 h-4 shrink-0" />
          <span>HABLAR IA 3D</span>
        </button>
      </div>

      {/* Live voice interaction bar when any of the 4 3D buttons is active */}
      {activeMode && (
        <form
          onSubmit={handleManualSend}
          className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 border-t border-[#38bdf8]/20"
        >
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#39ff14] shrink-0">
            <Mic className="w-3.5 h-3.5 animate-pulse" />
            <span className="tabular-nums">{formatDuration(elapsedSeconds)}</span>
          </div>
          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={statusNotice || 'Habla o escribe para conversar con la IA...'}
            className="flex-1 min-w-0 bg-[#0b1d42] border border-[#38bdf8]/40 rounded-lg px-3 py-1.5 text-xs text-white placeholder-[#93c5fd]/70 focus:outline-none focus:border-[#39ff14]"
          />
          <button
            type="submit"
            disabled={!transcript.trim()}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#39ff14] hover:bg-[#39ff14]/90 disabled:opacity-45 text-[#020b05] text-xs font-bold cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar voz</span>
          </button>
        </form>
      )}
    </div>
  );
};
