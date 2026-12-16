import React, { useEffect, useRef, useState } from 'react';
import { Sliders, Zap, Eye, RotateCcw } from 'lucide-react';

interface MatrixNeonCanvasProps {
  className?: string;
  showControls?: boolean;
  interactive?: boolean;
}

export const MatrixNeonCanvas: React.FC<MatrixNeonCanvasProps> = ({
  className = '',
  showControls = true,
  interactive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.2);
  const [neonIntensity, setNeonIntensity] = useState<number>(1.4);
  const [density, setDensity] = useState<number>(1.0);
  const [controlsOpen, setControlsOpen] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initStreams();
    };

    window.addEventListener('resize', handleResize);

    // Characters pool including katakana, cyber runes, Android icons, stars and symbols
    const chars =
      '01§★010101ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789GIA★SX✹🤖🌐⚡◈⬡⌬⎔⏣';

    // Stream definition
    interface Stream {
      x: number;
      y: number;
      speed: number;
      chars: { char: string; isSpecial: boolean; brightness: number }[];
      length: number;
      fontSize: number;
      isSpecialStream: boolean; // has Android or special symbol
    }

    let streams: Stream[] = [];

    const initStreams = () => {
      streams = [];
      const columnWidth = Math.max(16, Math.floor(22 / density));
      const columns = Math.floor(width / columnWidth);

      for (let i = 0; i < columns; i++) {
        const length = Math.floor(Math.random() * 24) + 12;
        const streamChars: { char: string; isSpecial: boolean; brightness: number }[] = [];
        const isSpecialStream = Math.random() < 0.25;

        for (let j = 0; j < length; j++) {
          let char = chars[Math.floor(Math.random() * chars.length)];
          const isSpecial = isSpecialStream && (char === '🤖' || char === '★' || char === '§' || char === '🌐');
          streamChars.push({
            char,
            isSpecial,
            brightness: Math.random(),
          });
        }

        streams.push({
          x: i * columnWidth + Math.random() * 4,
          y: Math.random() * -height * 1.5,
          speed: (Math.random() * 4 + 3) * speedMultiplier,
          chars: streamChars,
          length,
          fontSize: Math.floor(Math.random() * 4) + 14,
          isSpecialStream,
        });
      }
    };

    initStreams();

    // 3D Grid state
    let gridOffset = 0;
    let mouseX = width / 2;
    let mouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Draw frame
    const render = () => {
      // Clear with slight trailing opacity for motion blur / glowing trail
      ctx.fillStyle = 'rgba(4, 13, 8, 0.28)';
      ctx.fillRect(0, 0, width, height);

      const horizonY = height * 0.52;
      const vanishingX = width / 2 + (mouseX - width / 2) * 0.08;

      // -----------------------------------------------------------
      // 1. RENDER 3D PERSPECTIVE CYBER CIRCUITRY FLOOR (Bottom Half)
      // -----------------------------------------------------------
      ctx.save();
      // Floor background gradient
      const floorGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      floorGrad.addColorStop(0, 'rgba(0, 50, 20, 0.7)');
      floorGrad.addColorStop(0.3, 'rgba(2, 26, 12, 0.9)');
      floorGrad.addColorStop(1, 'rgba(1, 10, 5, 0.98)');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Glowing horizon line
      ctx.shadowBlur = 24 * neonIntensity;
      ctx.shadowColor = '#00ff66';
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Horizon glow bloom
      const horizonGlow = ctx.createRadialGradient(
        vanishingX,
        horizonY,
        0,
        vanishingX,
        horizonY,
        width * 0.4
      );
      horizonGlow.addColorStop(0, 'rgba(57, 255, 20, 0.45)');
      horizonGlow.addColorStop(0.5, 'rgba(0, 255, 102, 0.15)');
      horizonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, horizonY - 40, width, 140);

      // Perspective converging grid lines
      const numLines = 36;
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.28)';
      ctx.lineWidth = 1.2;

      for (let i = -numLines; i <= numLines; i++) {
        const spread = (i / numLines) * width * 1.8;
        const targetX = vanishingX + spread;

        ctx.beginPath();
        ctx.moveTo(vanishingX, horizonY);
        ctx.lineTo(targetX, height);
        ctx.stroke();
      }

      // Moving horizontal grid lines (z-axis depth motion)
      gridOffset = (gridOffset + 1.8 * speedMultiplier) % 60;
      const numHorizLines = 18;

      for (let j = 0; j < numHorizLines; j++) {
        // Perspective exponent mapping
        const progress = (j + gridOffset / 60) / numHorizLines;
        const expY = Math.pow(progress, 2.2);
        const currentY = horizonY + expY * (height - horizonY);

        if (currentY > horizonY && currentY <= height) {
          const alpha = Math.min(1, Math.max(0.1, expY * 1.2));
          ctx.strokeStyle = `rgba(57, 255, 20, ${alpha * 0.45 * neonIntensity})`;
          ctx.lineWidth = 1 + expY * 1.8;
          ctx.beginPath();
          ctx.moveTo(0, currentY);
          ctx.lineTo(width, currentY);
          ctx.stroke();

          // Draw random glowing circuit packets moving along lines
          if (j % 3 === 0) {
            const packetX = ((Date.now() * 0.1 * speedMultiplier * (j + 1)) % width);
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ff66';
            ctx.fillRect(packetX, currentY - 1.5, 8, 3);
          }
        }
      }
      ctx.restore();

      // -----------------------------------------------------------
      // 2. RENDER VERTICAL MATRIX DIGITAL RAIN & GLYPHS (Top Half & 3D space)
      // -----------------------------------------------------------
      ctx.save();
      for (let i = 0; i < streams.length; i++) {
        const stream = streams[i];
        ctx.font = `${stream.fontSize}px 'JetBrains Mono', monospace`;

        for (let j = 0; j < stream.chars.length; j++) {
          const charObj = stream.chars[j];
          const charY = stream.y + j * (stream.fontSize + 4);

          // Only render characters on screen
          if (charY > -20 && charY < height + 40) {
            // Leading character is brilliant white-green
            if (j === stream.chars.length - 1) {
              ctx.shadowBlur = 16 * neonIntensity;
              ctx.shadowColor = '#ffffff';
              ctx.fillStyle = '#f0fff4';
            } else if (j > stream.chars.length - 4) {
              ctx.shadowBlur = 12 * neonIntensity;
              ctx.shadowColor = '#39ff14';
              ctx.fillStyle = '#39ff14';
            } else {
              // Fading body of the stream
              const trailAlpha = j / stream.chars.length;
              ctx.shadowBlur = 6 * neonIntensity;
              ctx.shadowColor = '#00ff66';
              ctx.fillStyle = `rgba(0, 255, 102, ${Math.max(0.12, trailAlpha * 0.85)})`;
            }

            // Special highlighted icons (Android bot, star, section §, globe)
            if (charObj.isSpecial) {
              ctx.shadowBlur = 20 * neonIntensity;
              ctx.shadowColor = '#39ff14';
              ctx.fillStyle = '#ffffff';
              ctx.fillText(charObj.char, stream.x, charY);
            } else {
              ctx.fillText(charObj.char, stream.x, charY);
            }

            // Randomly mutate character periodically to simulate cyber decoding
            if (Math.random() < 0.015) {
              charObj.char = chars[Math.floor(Math.random() * chars.length)];
            }
          }
        }

        // Advance stream
        stream.y += stream.speed;

        // Reset stream when it drops below view
        if (stream.y > height + 100) {
          stream.y = Math.random() * -180 - 60;
          stream.speed = (Math.random() * 4 + 3) * speedMultiplier;
        }
      }
      ctx.restore();

      // -----------------------------------------------------------
      // 3. CYBERNETIC VIGNETTE & PERSPECTIVE DEPTH
      // -----------------------------------------------------------
      ctx.save();
      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        width * 0.3,
        width / 2,
        height / 2,
        width * 0.75
      );
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(0.7, 'rgba(2, 10, 5, 0.4)');
      vignette.addColorStop(1, 'rgba(1, 5, 2, 0.85)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [speedMultiplier, neonIntensity, density, interactive]);

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-0" />

      {/* Optional Interactive Performance & Control Panel */}
      {showControls && (
        <div className="absolute top-4 right-4 z-20 flex flex-col items-end">
          <button
            onClick={() => setControlsOpen(!controlsOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#041a0d]/80 hover:bg-[#062c16] text-[#39ff14] border border-[#00ff66]/30 backdrop-blur-md text-xs font-mono transition-colors shadow-lg shadow-[#00ff66]/10"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Matrix Engine Neón</span>
          </button>

          {controlsOpen && (
            <div className="mt-2 w-64 bg-[#031309]/95 border border-[#00ff66]/40 rounded-xl p-4 shadow-2xl backdrop-blur-lg text-xs font-mono text-[#a7f3d0] space-y-3">
              <div className="flex items-center justify-between border-b border-[#00ff66]/20 pb-2">
                <span className="text-[#39ff14] font-bold">Parámetros Gameta/GIA</span>
                <button
                  onClick={() => {
                    setSpeedMultiplier(1.2);
                    setNeonIntensity(1.4);
                    setDensity(1.0);
                  }}
                  className="text-[10px] text-[#34d399] hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reiniciar
                </button>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Velocidad de flujo:</span>
                  <span className="text-[#39ff14]">{speedMultiplier.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.4"
                  max="3.0"
                  step="0.2"
                  value={speedMultiplier}
                  onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                  className="w-full accent-[#00ff66]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Brillo Neón Verde:</span>
                  <span className="text-[#39ff14]">{neonIntensity.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="2.5"
                  step="0.1"
                  value={neonIntensity}
                  onChange={(e) => setNeonIntensity(parseFloat(e.target.value))}
                  className="w-full accent-[#00ff66]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span>Densidad de corrientes:</span>
                  <span className="text-[#39ff14]">{density.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.6"
                  max="1.8"
                  step="0.2"
                  value={density}
                  onChange={(e) => setDensity(parseFloat(e.target.value))}
                  className="w-full accent-[#00ff66]"
                />
              </div>

              <div className="pt-1 text-[10px] text-[#6ee7b7]/70 border-t border-[#00ff66]/20">
                Impulsado por la matriz cibernética de Sistemobile DC · Minomus✹.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
