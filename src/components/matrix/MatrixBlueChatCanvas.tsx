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

      {/* Center SXcaner · Minomus✹ Watermark Logo */}
      {showLogo && (
        <div className="absolute inset-0 flex items-center justify-center z-1 pointer-events-none opacity-20">
          <div className="relative flex items-center justify-center">
            {/* Outer neon blue glow ring */}
            <div className="absolute w-44 h-44 rounded-full bg-[#00f0ff]/20 blur-xl animate-pulse" />

            {/* Proprietary SXcaner · Minomus✹ Geometric Emblem in Neon Blue */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 64 64"
              className="w-32 h-32 text-[#00f0ff] fill-none stroke-current filter drop-shadow-[0_0_15px_#00f0ff]"
              strokeWidth="2.4"
            >
              <circle cx="32" cy="32" r="24" />
              <polygon points="32,10 38,26 54,32 38,38 32,54 26,38 10,32 26,26" />
              <circle cx="32" cy="32" r="5" fill="currentColor" />
            </svg>
          </div>
        </div>
      )}

      {/* Watermark text */}
      <div className="absolute bottom-24 right-4 z-10 pointer-events-none opacity-60 font-mono text-[14px] md:text-[16px] text-[#00f0ff] drop-shadow-[0_0_8px_#00f0ff] font-bold">
        §çΔπ£®ap18/wwsmobile sxcaner · Minomus✹
      </div>
    </div>
  );
};
