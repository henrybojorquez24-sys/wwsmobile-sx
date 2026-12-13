import React, { useEffect, useRef } from 'react';

interface MatrixBlueChatCanvasProps {
  className?: string;
  showLogo?: boolean;
}

export const MatrixBlueChatCanvas: React.FC<MatrixBlueChatCanvasProps> = ({
  className = '',
  showLogo = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
      initStreams();
    };

    window.addEventListener('resize', handleResize);

    // Characters strictly ∅ and 1 for the Matrix blue stream
    const chars = '∅1∅11∅01∅1∅1';

    interface Stream {
      x: number;
      y: number;
      speed: number;
      chars: string[];
      length: number;
      fontSize: number;
    }

    let streams: Stream[] = [];

    const initStreams = () => {
      streams = [];
      const columnWidth = 20;
      const columns = Math.floor(width / columnWidth);

      for (let i = 0; i < columns; i++) {
        const length = Math.floor(Math.random() * 18) + 8;
        const streamChars: string[] = [];
        for (let j = 0; j < length; j++) {
          streamChars.push(chars[Math.floor(Math.random() * chars.length)]);
        }

        streams.push({
          x: i * columnWidth + Math.random() * 4,
          y: Math.random() * -height,
          speed: Math.random() * 2.5 + 1.5,
          chars: streamChars,
          length,
          fontSize: Math.floor(Math.random() * 3) + 13,
        });
      }
    };

    initStreams();

    const render = () => {
      // Clear with trailing fade for neon blue glow trail - making it darker as in screenshot
      ctx.fillStyle = 'rgba(2, 6, 12, 0.18)';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      for (let i = 0; i < streams.length; i++) {
        const stream = streams[i];
        ctx.font = `${stream.fontSize}px 'JetBrains Mono', monospace`;

        for (let j = 0; j < stream.chars.length; j++) {
          const char = stream.chars[j];
          const charY = stream.y + j * (stream.fontSize + 3);

          if (charY > -20 && charY < height + 20) {
            if (j === stream.chars.length - 1) {
              // Leading character: bright neon cyan/white
              ctx.shadowBlur = 12;
              ctx.shadowColor = '#00f0ff';
              ctx.fillStyle = '#ffffff';
            } else {
              // Stream body: neon blue
              const alpha = (j / stream.chars.length) * 0.7;
              ctx.shadowBlur = 6;
              ctx.shadowColor = '#0099ff';
              ctx.fillStyle = `rgba(0, 240, 255, ${Math.max(0.15, alpha)})`;
            }

            ctx.fillText(char, stream.x, charY);

            if (Math.random() < 0.02) {
              stream.chars[j] = chars[Math.floor(Math.random() * chars.length)];
            }
          }
        }

        stream.y += stream.speed;
        if (stream.y > height + 50) {
          stream.y = Math.random() * -100 - 50;
          stream.speed = Math.random() * 2.5 + 1.5;
        }
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Canvas Matrix Blue ∅ & 1 Rain */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-0" />

      {/* Center WhatsApp Watermark Logo */}
      {showLogo && (
        <div className="absolute inset-0 flex items-center justify-center z-1 pointer-events-none opacity-20">
          <div className="relative flex items-center justify-center">
            {/* Outer neon blue glow ring */}
            <div className="absolute w-44 h-44 rounded-full bg-[#00f0ff]/20 blur-xl animate-pulse" />
            
            {/* WhatsApp SVG Logo in Neon Blue */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="w-32 h-32 text-[#00f0ff] fill-current filter drop-shadow-[0_0_15px_#00f0ff]"
            >
              <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01C17.18 3.03 14.69 2 12.04 2zM12.04 20.1c-1.43 0-2.83-.38-4.06-1.1l-.29-.17-3.03.8.81-2.95-.19-.31c-.81-1.31-1.24-2.83-1.24-4.38 0-4.55 3.7-8.25 8.25-8.25 2.2 0 4.27.86 5.82 2.42 1.56 1.56 2.41 3.63 2.41 5.83 0 4.55-3.7 8.25-8.25 8.25zm4.52-6.17c-.25-.13-1.47-.73-1.7-.81-.23-.08-.4-.13-.57.13-.17.25-.66.81-.81.98-.15.17-.3.19-.55.06-.25-.13-1.05-.39-2-1.24-.74-.66-1.24-1.48-1.39-1.73-.15-.25-.02-.38.11-.51.11-.11.25-.3.38-.45.13-.15.17-.25.25-.42.08-.17.04-.32-.02-.45-.06-.13-.57-1.38-.78-1.89-.2-.5-.41-.43-.57-.44h-.49c-.17 0-.45.06-.69.32-.24.25-.91.89-.91 2.17 0 1.28.93 2.52 1.06 2.7.13.17 1.83 2.79 4.43 3.91.62.27 1.1.43 1.48.55.62.2 1.18.17 1.62.1.5-.08 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29z" />
            </svg>
          </div>
        </div>
      )}

      {/* Watermark text as seen in screenshot */}
      <div className="absolute bottom-24 right-4 z-10 pointer-events-none opacity-60 font-mono text-[14px] md:text-[16px] text-[#00f0ff] drop-shadow-[0_0_8px_#00f0ff] font-bold">
        §çΔπ£®ap18/WhatsAppMetaAI
      </div>
    </div>
  );
};
