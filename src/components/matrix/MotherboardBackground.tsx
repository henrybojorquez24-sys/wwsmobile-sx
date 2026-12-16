import React, { useEffect, useRef } from 'react';

interface MotherboardBackgroundProps {
  className?: string;
  activeFrequency?: string;
}

export const MotherboardBackground: React.FC<MotherboardBackgroundProps> = ({
  className = '',
  activeFrequency = '466.16 Hz',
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
    };

    window.addEventListener('resize', handleResize);

    // PCB Red Neon Circuit Traces & Nodes
    interface Trace {
      x: number;
      y: number;
      length: number;
      dir: 'h' | 'v';
      pulses: { pos: number; speed: number; color: string }[];
    }

    const traces: Trace[] = [];
    const initTraces = () => {
      traces.length = 0;
      const count = Math.floor((width * height) / 18000);
      for (let i = 0; i < count; i++) {
        const dir = Math.random() > 0.5 ? 'h' : 'v';
        const x = Math.floor(Math.random() * width);
        const y = Math.floor(Math.random() * height);
        const length = Math.floor(Math.random() * 120) + 40;
        const pulses = [];
        if (Math.random() > 0.4) {
          pulses.push({
            pos: Math.random() * length,
            speed: (Math.random() * 2 + 1) * (Math.random() > 0.5 ? 1 : -1),
            color: Math.random() > 0.3 ? '#ff1e38' : '#ff5566',
          });
        }
        traces.push({ x, y, length, dir, pulses });
      }
    };

    initTraces();

    let angle = 0;
    const render = () => {
      // Dark crimson/black background with fading trail
      ctx.fillStyle = 'rgba(10, 2, 4, 0.25)';
      ctx.fillRect(0, 0, width, height);

      ctx.save();

      // Draw PCB traces
      ctx.lineWidth = 1.5;
      for (const t of traces) {
        ctx.strokeStyle = 'rgba(255, 30, 56, 0.22)';
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        if (t.dir === 'h') {
          ctx.lineTo(t.x + t.length, t.y);
        } else {
          ctx.lineTo(t.x, t.y + t.length);
        }
        ctx.stroke();

        // Draw solder pads / nodes at corners
        ctx.fillStyle = 'rgba(255, 60, 90, 0.4)';
        ctx.fillRect(t.x - 2, t.y - 2, 4, 4);

        // Animate pulse packets along traces
        for (const p of t.pulses) {
          p.pos += p.speed;
          if (p.pos > t.length) p.pos = 0;
          if (p.pos < 0) p.pos = t.length;

          const px = t.dir === 'h' ? t.x + p.pos : t.x;
          const py = t.dir === 'h' ? t.y : t.y + p.pos;

          ctx.shadowBlur = 12;
          ctx.shadowColor = '#ff1e38';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
          ctx.shadowBlur = 0;
        }
      }

      // Draw central CPU socket watermark / serigraphy
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(angle);
      angle += 0.0005;

      ctx.strokeStyle = 'rgba(255, 30, 56, 0.15)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-160, -160, 320, 320);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeRect(-180, -180, 360, 360);

      ctx.font = "10px 'JetBrains Mono', monospace";
      ctx.fillStyle = 'rgba(255, 56, 80, 0.35)';
      ctx.fillText("SOCKET LGA-466 // SXCANER · GADRAEL CORE", -150, -170);
      ctx.fillText(`HARMONIC TELEMETRY: ${activeFrequency}`, -150, 185);

      ctx.restore();
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeFrequency]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-0" />
      {/* Red neon vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(15,2,5,0.85)_90%)] pointer-events-none" />
    </div>
  );
};
