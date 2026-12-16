import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Send, Heart } from 'lucide-react';
import { StatusStory } from '../../types';

interface StatusViewerModalProps {
  stories: StatusStory[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  onReply?: (contactName: string, text: string) => void;
}

export const StatusViewerModal: React.FC<StatusViewerModalProps> = ({
  stories,
  initialIndex = 0,
  isOpen,
  onClose,
  onReply,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setProgress(0);
    setLiked(false);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex < stories.length - 1) {
            setCurrentIndex((c) => c + 1);
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [isOpen, currentIndex, stories.length, onClose]);

  if (!isOpen || stories.length === 0) return null;

  const current = stories[currentIndex];

  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((c) => c + 1);
      setProgress(0);
      setLiked(false);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((c) => c - 1);
      setProgress(0);
      setLiked(false);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    if (onReply) {
      onReply(current.contactName, `Respondió a tu estado: "${replyText}"`);
    }
    setReplyText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4">
      {/* Container simulating phone/web story viewer */}
      <div className="relative w-full max-w-md h-[580px] bg-[#111b21] rounded-2xl overflow-hidden shadow-2xl flex flex-col justify-between border border-[#374248]">
        {/* Progress bars */}
        <div className="absolute top-0 left-0 right-0 p-3 z-20 flex gap-1.5">
          {stories.map((story, idx) => (
            <div key={story.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white transition-all duration-100 ease-linear"
                style={{
                  width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Top bar */}
        <div className="relative z-20 pt-7 px-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <img
              src={current.contactAvatar}
              alt={current.contactName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-white/20"
            />
            <div>
              <div className="text-sm font-semibold">{current.contactName}</div>
              <div className="text-xs text-white/70">{current.timestamp}</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Center content */}
        <div
          className="relative flex-1 flex flex-col items-center justify-center p-6 text-center select-none"
          style={{
            background: current.color
              ? `linear-gradient(135deg, ${current.color}33 0%, #111b21 100%)`
              : '#111b21',
          }}
        >
          {current.imageUrl && (
            <img
              src={current.imageUrl}
              alt="Estado público wwsmobile sxcaner"
              referrerPolicy="no-referrer"
              className="w-48 h-48 rounded-xl object-cover shadow-xl mb-4 border border-white/10"
            />
          )}
          <p className="text-lg font-medium text-white max-w-xs">{current.caption}</p>

          {/* Navigation click zones */}
          <button
            onClick={handlePrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 text-white/60 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/60 hover:text-white bg-black/20 hover:bg-black/40 rounded-full transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom reply input */}
        <div className="relative z-20 p-3 bg-black/40 backdrop-blur-xs border-t border-white/10">
          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Responder a ${current.contactName}...`}
              className="flex-1 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-xs text-white placeholder-white/60 focus:outline-none focus:border-[#00a884]"
            />
            <button
              type="button"
              onClick={() => setLiked(!liked)}
              className={`p-2 rounded-full transition-colors ${liked ? 'text-red-500 bg-white/20' : 'text-white/80 hover:text-white bg-white/10'}`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-red-500' : ''}`} />
            </button>
            <button
              type="submit"
              className="p-2 bg-[#00a884] hover:bg-[#00a884]/90 text-white rounded-full transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
