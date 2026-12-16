/**
 * Real-time Speech Recognition (es-MX) & Text-To-Speech (TTS) Voice Service
 * Supports live microphone capture, real volume analysis, speech recognition,
 * and reliable speech synthesis with graceful fallbacks.
 */

export interface VoiceRecognizerCallbacks {
  onStart?: () => void;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (errorType: 'not-allowed' | 'not-supported' | 'no-speech' | 'network' | 'unknown', message: string) => void;
  onEnd?: () => void;
  onVolumeChange?: (volume: number) => void; // 0 to 100
}

export function isSpeechRecognitionAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export function isMicrophoneAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
}

/**
 * Text-to-Speech in Spanish (es-MX preferred)
 */
export function speakSpanish(
  rawText: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: any) => void;
  }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  try {
    window.speechSynthesis.cancel();

    // Clean markdown asterisks, backticks, hashes, and links for natural speaking
    const cleanText = rawText
      .replace(/[*#`_~]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/https?:\/\/\S+/g, 'enlace web')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return false;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'es-MX';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick best Spanish voice
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const mxVoice = voices.find((v) => v.lang === 'es-MX' || v.lang.startsWith('es-MX'));
      const anyEsVoice = voices.find((v) => v.lang.startsWith('es'));
      if (mxVoice) {
        utterance.voice = mxVoice;
      } else if (anyEsVoice) {
        utterance.voice = anyEsVoice;
      }
    }

    if (callbacks?.onStart) utterance.onstart = callbacks.onStart;
    if (callbacks?.onEnd) utterance.onend = callbacks.onEnd;
    if (callbacks?.onError) utterance.onerror = callbacks.onError;

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    callbacks?.onError?.(err);
    return false;
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Real-time Speech Controller using Web Speech API + Web Audio API
 */
export class RealtimeVoiceSession {
  private recognition: any = null;
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  private isRunning: boolean = false;
  private fullTranscript: string = '';

  public get active(): boolean {
    return this.isRunning;
  }

  public get transcript(): string {
    return this.fullTranscript;
  }

  public async start(callbacks: VoiceRecognizerCallbacks): Promise<boolean> {
    this.stop();
    this.fullTranscript = '';

    // Step 1: Verify browser support
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      callbacks.onError?.(
        'not-supported',
        'El reconocimiento de voz no está disponible en este navegador o contexto.'
      );
      return false;
    }

    // Step 2: Request real microphone access via getUserMedia
    try {
      if (isMicrophoneAvailable()) {
        this.mediaStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        // Set up real AudioContext to measure live microphone volume
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            this.audioContext = new AudioContextClass();
            if (this.audioContext.state === 'suspended') {
              await this.audioContext.resume();
            }
            const source = this.audioContext.createMediaStreamSource(this.mediaStream);
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 256;
            source.connect(this.analyser);

            const bufferLength = this.analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const checkVolume = () => {
              if (!this.isRunning || !this.analyser) return;
              this.analyser.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < bufferLength; i++) {
                sum += dataArray[i];
              }
              const average = sum / bufferLength;
              const volume = Math.min(100, Math.round((average / 128) * 100));
              callbacks.onVolumeChange?.(volume);
              this.animFrameId = requestAnimationFrame(checkVolume);
            };

            this.animFrameId = requestAnimationFrame(checkVolume);
          }
        } catch {
          // Audio analyzer is optional enhancement
        }
      }
    } catch (micErr: any) {
      const isDenied =
        micErr.name === 'NotAllowedError' ||
        micErr.name === 'PermissionDeniedError' ||
        micErr.name === 'SecurityError';

      callbacks.onError?.(
        isDenied ? 'not-allowed' : 'unknown',
        isDenied
          ? 'Permiso de micrófono denegado. Concede permiso en el navegador o visor para hablar.'
          : 'No se pudo acceder al micrófono del dispositivo.'
      );
      this.stop();
      return false;
    }

    // Step 3: Initialize SpeechRecognition with Spanish (es-MX)
    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'es-MX';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        this.isRunning = true;
        callbacks.onStart?.();
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            final += item[0].transcript;
          } else {
            interim += item[0].transcript;
          }
        }

        const combined = (final || interim).trim();
        if (combined) {
          this.fullTranscript = combined;
          callbacks.onResult?.(combined, Boolean(final));
        }
      };

      recognition.onerror = (event: any) => {
        const error = event.error;
        if (error === 'no-speech') {
          // Normal when user pauses, don't kill session
          return;
        }

        if (error === 'not-allowed' || error === 'service-not-allowed') {
          this.stop();
          callbacks.onError?.(
            'not-allowed',
            'Permiso de micrófono bloqueado. Activa el micrófono en los ajustes de tu navegador.'
          );
        } else if (error === 'network') {
          callbacks.onError?.(
            'network',
            'Error de conexión con el servicio de reconocimiento de voz de Sistemobile.'
          );
        } else {
          callbacks.onError?.('unknown', `Aviso de audio: ${error || 'micrófono desconectado'}`);
        }
      };

      recognition.onend = () => {
        // If user didn't explicitly stop, but recognition ended, trigger onEnd
        if (this.isRunning) {
          this.isRunning = false;
          callbacks.onEnd?.();
        }
      };

      recognition.start();
      this.recognition = recognition;
      this.isRunning = true;
      return true;
    } catch (err: any) {
      callbacks.onError?.('unknown', 'No se pudo iniciar el reconocedor de voz.');
      this.stop();
      return false;
    }
  }

  public stop(): void {
    this.isRunning = false;

    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }

    if (this.mediaStream) {
      try {
        this.mediaStream.getTracks().forEach((track) => track.stop());
      } catch {
        // ignore
      }
      this.mediaStream = null;
    }

    if (this.audioContext) {
      try {
        this.audioContext.close();
      } catch {
        // ignore
      }
      this.audioContext = null;
      this.analyser = null;
    }
  }
}
