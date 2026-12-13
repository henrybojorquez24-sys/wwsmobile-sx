import React, { useState, useEffect } from 'react';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, Shield } from 'lucide-react';

interface CallModalProps {
  contactName: string;
  contactAvatar: string;
  callType: 'voice' | 'video';
  isOpen: boolean;
  onClose: () => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  contactName,
  contactAvatar,
  callType,
  isOpen,
  onClose,
}) => {
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(callType === 'video');

  useEffect(() => {
    if (!isOpen) return;
    setSeconds(0);
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-sm h-[480px] bg-[#111b21] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between border border-[#374248]">
        {/* Top Info */}
        <div className="pt-6 px-4 text-center z-10">
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#00a884] mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Cifrado de extremo a extremo</span>
          </div>
          <h4 className="text-lg font-semibold text-white">{contactName}</h4>
          <p className="text-xs text-[#8696a0] font-mono mt-0.5">{formatDuration(seconds)}</p>
        </div>

        {/* Center Visual / Avatar */}
        <div className="flex-1 flex flex-col items-center justify-center relative">
          {isVideoEnabled ? (
            <div className="w-48 h-48 rounded-2xl bg-[#202c33] border border-[#374248] flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
              <img
                src={contactAvatar}
                alt={contactName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute bottom-2 left-2 text-[10px] bg-black/60 px-2 py-0.5 rounded text-white font-mono">
                720p HD · WebRTC
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-[#00a884] shadow-lg">
                <img
                  src={contactAvatar}
                  alt={contactName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-[#202c33] p-1.5 rounded-full border border-[#374248] text-[#00a884]">
                <Volume2 className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="p-6 bg-[#202c33]/70 backdrop-blur-xs flex items-center justify-center gap-6 border-t border-[#374248]">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3 rounded-full transition-colors ${
              isMuted ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-[#374248] text-white hover:bg-[#47555e]'
            }`}
            title={isMuted ? 'Activar micrófono' : 'Silenciar'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={() => setIsVideoEnabled(!isVideoEnabled)}
            className={`p-3 rounded-full transition-colors ${
              !isVideoEnabled ? 'bg-[#374248] text-white hover:bg-[#47555e]' : 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/30'
            }`}
            title={isVideoEnabled ? 'Desactivar cámara' : 'Activar cámara'}
          >
            {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          <button
            onClick={onClose}
            className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors shadow-lg"
            title="Finalizar llamada"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
