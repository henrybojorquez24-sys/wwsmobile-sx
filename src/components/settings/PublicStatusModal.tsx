import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Pencil,
  Camera,
  Plus,
  Radio,
  Sparkles,
  Type,
  Smile,
  Scissors,
  Check,
  Trash2,
  X,
  Sliders,
} from 'lucide-react';
import { StatusStory } from '../../types';
import { createStickerFromImage } from '../../utils/stickerCutout';

interface PublicStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  userAvatar: string;
  accountHandle?: string;
  stories: StatusStory[];
  onPublishPublicStatus: (status: StatusStory) => void;
  onOpenStoryViewer: (index: number) => void;
}

interface OverlayItem {
  id: string;
  kind: 'text' | 'emoji' | 'sticker';
  content: string; // text string, emoji char, or cutout PNG dataURL
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  scale: number;
  color?: string;
}

const PHOTO_EFFECTS = [
  { id: 'none', label: 'Normal', css: 'none' },
  { id: 'neon', label: 'Neón Cyber', css: 'saturate(1.75) contrast(1.18) brightness(1.06)' },
  { id: 'matrix', label: 'Matrix Verde', css: 'hue-rotate(85deg) saturate(1.5) contrast(1.2)' },
  { id: 'gold', label: 'Dorado WSX', css: 'sepia(0.45) saturate(1.6) contrast(1.1)' },
  { id: 'bw', label: 'B&N', css: 'grayscale(1) contrast(1.25)' },
  { id: 'sepia', label: 'Vintage', css: 'sepia(0.8) contrast(1.05)' },
  { id: 'vivid', label: 'Brillo Vivo', css: 'brightness(1.2) saturate(1.45)' },
];

const EMOJI_PALETTE = ['🔥', '⭐', '😎', '💚', '⚡', '🎉', '👑', '🚀', '❤️', '✨', '🎙️', '🤖'];
const TEXT_COLORS = ['#ffffff', '#39ff14', '#fbbf24', '#38bdf8', '#f43f5e', '#000000'];

export const PublicStatusModal: React.FC<PublicStatusModalProps> = ({
  isOpen,
  onClose,
  userName,
  userAvatar,
  accountHandle,
  stories,
  onPublishPublicStatus,
  onOpenStoryViewer,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [captionText, setCaptionText] = useState('');
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Creative Editor State (Effects, Text, Emojis, Auto-Cutout Stickers)
  const [activeEditorTab, setActiveEditorTab] = useState<'effects' | 'text' | 'emojis' | 'stickers'>('effects');
  const [selectedEffectId, setSelectedEffectId] = useState<string>('none');
  const [overlays, setOverlays] = useState<OverlayItem[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [newTextInput, setNewTextInput] = useState('');
  const [newTextColor, setNewTextColor] = useState('#39ff14');
  const [cutoutStickers, setCutoutStickers] = useState<string[]>([]);
  const [cutoutTolerance, setCutoutTolerance] = useState(48);
  const [isProcessingSticker, setIsProcessingSticker] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishFeedback, setPublishFeedback] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const stickerInputRef = useRef<HTMLInputElement>(null);
  const editorCanvasStageRef = useRef<HTMLDivElement>(null);
  const draggingIdRef = useRef<string | null>(null);

  if (!isOpen) return null;

  const activeEffect = PHOTO_EFFECTS.find((f) => f.id === selectedEffectId) || PHOTO_EFFECTS[0];

  const handleChooseGalleryPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedPhoto(reader.result);
        setPublishFeedback(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCreateCutoutSticker = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingSticker(true);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof reader.result === 'string') {
          const transparentSticker = await createStickerFromImage(reader.result, {
            tolerance: cutoutTolerance,
          });
          setCutoutStickers((prev) => [transparentSticker, ...prev]);
          const item: OverlayItem = {
            id: `stk-${Date.now()}`,
            kind: 'sticker',
            content: transparentSticker,
            x: 50,
            y: 50,
            scale: 1,
          };
          setOverlays((prev) => [...prev, item]);
          setSelectedOverlayId(item.id);
        }
      } finally {
        setIsProcessingSticker(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddTextOverlay = () => {
    if (!newTextInput.trim()) return;
    const item: OverlayItem = {
      id: `txt-${Date.now()}`,
      kind: 'text',
      content: newTextInput.trim(),
      x: 50,
      y: 45,
      scale: 1,
      color: newTextColor,
    };
    setOverlays((prev) => [...prev, item]);
    setSelectedOverlayId(item.id);
    setNewTextInput('');
  };

  const handleAddEmojiOverlay = (emoji: string) => {
    const item: OverlayItem = {
      id: `emj-${Date.now()}`,
      kind: 'emoji',
      content: emoji,
      x: 50,
      y: 50,
      scale: 1.1,
    };
    setOverlays((prev) => [...prev, item]);
    setSelectedOverlayId(item.id);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingIdRef.current || !editorCanvasStageRef.current) return;
    const rect = editorCanvasStageRef.current.getBoundingClientRect();
    const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));

    setOverlays((prev) =>
      prev.map((item) =>
        item.id === draggingIdRef.current ? { ...item, x: xPct, y: yPct } : item
      )
    );
  };

  const handleApplyEditsToPhoto = async () => {
    const baseSrc = selectedPhoto || userAvatar;
    if (!baseSrc) {
      setIsEditorOpen(false);
      return;
    }

    try {
      const baseImg = await loadImg(baseSrc);
      const canvas = document.createElement('canvas');
      const targetW = 720;
      const targetH = Math.max(480, Math.round((baseImg.height / baseImg.width) * targetW)) || 720;
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsEditorOpen(false);
        return;
      }

      ctx.filter = activeEffect.css;
      ctx.drawImage(baseImg, 0, 0, targetW, targetH);
      ctx.filter = 'none';

      for (const item of overlays) {
        const px = (item.x / 100) * targetW;
        const py = (item.y / 100) * targetH;

        if (item.kind === 'text') {
          const fontSize = Math.round(34 * item.scale);
          ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(0,0,0,0.8)';
          ctx.strokeText(item.content, px, py);
          ctx.fillStyle = item.color || '#ffffff';
          ctx.fillText(item.content, px, py);
        } else if (item.kind === 'emoji') {
          const fontSize = Math.round(52 * item.scale);
          ctx.font = `${fontSize}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(item.content, px, py);
        } else if (item.kind === 'sticker') {
          try {
            const stkImg = await loadImg(item.content);
            const drawW = 150 * item.scale;
            const drawH = (stkImg.height / stkImg.width) * drawW;
            ctx.drawImage(stkImg, px - drawW / 2, py - drawH / 2, drawW, drawH);
          } catch {
            // ignore bad sticker draw
          }
        }
      }

      const flattenedUrl = canvas.toDataURL('image/jpeg', 0.92);
      setSelectedPhoto(flattenedUrl);
      setSelectedEffectId('none');
      setOverlays([]);
      setIsEditorOpen(false);
      setPublishFeedback('Edición aplicada a tu foto. Pulsa "Aceptar" para compartirla en Estado público.');
    } catch {
      setIsEditorOpen(false);
    }
  };

  const handleAcceptPublish = async () => {
    const photoToPublish = selectedPhoto;
    if (!photoToPublish) {
      setPublishFeedback('Primero elige una foto de tu galería con el botón de cámara (+).');
      return;
    }

    setIsPublishing(true);
    setPublishFeedback(null);

    const newStory: StatusStory = {
      id: `pub-${Date.now()}`,
      contactId: 'me',
      contactName: accountHandle ? `${userName} (${accountHandle})` : userName,
      contactAvatar: userAvatar,
      timestamp: 'Ahora mismo',
      caption: captionText.trim() || `Estado público WSX de ${accountHandle || userName}`,
      imageUrl: photoToPublish,
      color: '#00ff66',
    };

    try {
      await fetch('/api/public-statuses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName: newStory.contactName,
          contactAvatar: userAvatar,
          accountHandle: accountHandle || userName,
          caption: newStory.caption,
          imageUrl: photoToPublish,
        }),
      });
    } catch {
      // still publish locally
    } finally {
      onPublishPublicStatus(newStory);
      setIsPublishing(false);
      setPublishFeedback(
        `¡Publicado! Quien tenga tu cuenta (${accountHandle || userName}) ya ve tu foto en Estado público WSX.`
      );
    }
  };

  const selectedOverlay = overlays.find((o) => o.id === selectedOverlayId);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-sm p-2 sm:p-4">
      {/* Hidden gallery inputs */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleChooseGalleryPhoto}
        className="hidden"
      />
      <input
        ref={stickerInputRef}
        type="file"
        accept="image/*"
        onChange={handleCreateCutoutSticker}
        className="hidden"
      />

      <div className="relative w-full max-w-md h-[92vh] max-h-[780px] bg-[#060f17] border border-[#22323d] rounded-3xl shadow-2xl overflow-hidden flex flex-col text-white">
        {/* TOP HEADER matching screenshot: Green back arrow + "Estados publico" */}
        <header className="px-4 pt-4 pb-3 bg-[#0a1620] border-b border-white/10 flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={isEditorOpen ? () => setIsEditorOpen(false) : onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-[#39ff14] transition-colors cursor-pointer"
            aria-label="Atrás"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
          </button>
          <div className="leading-tight">
            <div className="text-lg font-bold tracking-tight text-white">Estados</div>
            <div className="text-lg font-bold tracking-tight text-[#39ff14] -mt-1">público</div>
          </div>
          {accountHandle && (
            <span className="ml-auto text-[10px] font-mono text-[#7dd3fc] truncate max-w-[165px]">
              {accountHandle}
            </span>
          )}
        </header>

        {!isEditorOpen ? (
          <>
          {/* MAIN PUBLIC STATUS SCREEN matching attached image */}
          <div className="relative flex-1 flex flex-col justify-between overflow-y-auto px-4 py-3 bg-gradient-to-b from-[#08131d] via-[#061019] to-[#040a10]">
            {/* Top 3-card row matching the screenshot */}
            <div className="grid grid-cols-3 gap-2.5 shrink-0">
              {/* Card 1: Broadcast / Live wave bubble */}
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="h-32 rounded-2xl bg-[#0e1b24] border border-white/10 hover:border-[#39ff14]/50 flex flex-col items-center justify-center p-2 transition-colors cursor-pointer"
                title="Transmitir estado WSX"
              >
                <div className="w-12 h-12 rounded-full bg-[#1a2933] border border-white/15 flex items-center justify-center text-white">
                  <Radio className="w-6 h-6 text-[#39ff14]" />
                </div>
                <span className="mt-2 text-[11px] font-medium text-[#cbd5e1]">En vivo</span>
              </button>

              {/* Card 2: Añadir estado */}
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="h-32 rounded-2xl bg-[#0e1b24] border border-white/10 hover:border-[#39ff14]/60 flex flex-col items-center justify-between py-3 px-2 transition-colors cursor-pointer"
              >
                <div className="relative">
                  <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#38bdf8] via-[#39ff14] to-[#fbbf24]">
                    <img
                      src={selectedPhoto || userAvatar}
                      alt={userName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover bg-[#060f17]"
                    />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white text-[#060f17] border-2 border-[#0e1b24] flex items-center justify-center font-bold shadow">
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-white text-center leading-tight">
                  Añadir estado
                </span>
              </button>

              {/* Card 3: Contact story preview (green ring like screenshot "Am") */}
              {stories[0] ? (
                <button
                  type="button"
                  onClick={() => onOpenStoryViewer(0)}
                  className="relative h-32 rounded-2xl overflow-hidden bg-[#13222d] border border-white/15 group cursor-pointer text-left"
                >
                  <img
                    src={stories[0].imageUrl || stories[0].contactAvatar}
                    alt={stories[0].contactName}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="relative z-10 h-full flex flex-col justify-between p-2">
                    <div className="w-9 h-9 rounded-full p-[2px] border-2 border-[#39ff14] bg-black/50">
                      <img
                        src={stories[0].contactAvatar}
                        alt={stories[0].contactName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-white truncate">
                      {stories[0].contactName.split(' ')[0]}
                    </span>
                  </div>
                </button>
              ) : (
                <div className="h-32 rounded-2xl bg-[#0e1b24] border border-white/10 flex items-center justify-center text-[11px] text-[#8696a0]">
                  Sin estados
                </div>
              )}
            </div>

            {/* CENTER HERO PREVIEW: "tu foto que elijas aparecerá aquí" + "comparte una wsx publica" + "Aceptar" */}
            <div className="my-3 flex flex-col items-center text-center space-y-3">
              {/* Preview Frame */}
              <div className="relative w-52 h-52 rounded-3xl bg-gradient-to-br from-[#064e3b] via-[#042f2e] to-[#082f49] border-2 border-white/80 shadow-[0_0_28px_rgba(57,255,20,0.22)] overflow-hidden flex items-center justify-center">
                {selectedPhoto ? (
                  <>
                    <img
                      src={selectedPhoto}
                      alt="Foto elegida para estado público"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setIsEditorOpen(true)}
                      className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black text-[10px] font-semibold text-[#39ff14] border border-[#39ff14]/50 flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Editar</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-4">
                    <div className="w-20 h-20 rounded-full bg-[#25d366] border-2 border-white flex items-center justify-center shadow-lg">
                      <span className="text-2xl font-black text-white tracking-tight">wsX★</span>
                    </div>
                    <div className="mt-2.5 bg-white text-[#0b141a] rounded-xl px-3 py-2 text-[11px] font-bold leading-snug shadow-md max-w-[160px]">
                      tu foto que elijas aparecerá aquí
                    </div>
                  </div>
                )}
              </div>

              {/* Optional caption input when photo chosen */}
              {selectedPhoto && (
                <input
                  type="text"
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  placeholder="Añade un comentario a tu wsx pública..."
                  className="w-full max-w-xs bg-[#0f1f2a] border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-[#94a3b8] focus:outline-none focus:border-[#39ff14]"
                />
              )}

              {/* Green heading matching image */}
              <div className="text-lg font-extrabold text-[#39ff14] leading-tight">
                comparte una wsx publica
              </div>

              {/* White pill "Aceptar" button */}
              <button
                type="button"
                onClick={handleAcceptPublish}
                disabled={isPublishing}
                className="w-full max-w-[260px] py-2.5 px-6 rounded-full bg-white hover:bg-slate-100 active:scale-95 disabled:opacity-60 text-[#0b141a] font-bold text-sm shadow-lg transition-all cursor-pointer"
              >
                {isPublishing ? 'Publicando...' : 'Aceptar'}
              </button>

              {publishFeedback && (
                <div className="max-w-xs text-[11px] text-[#39ff14] bg-[#052413] border border-[#39ff14]/40 rounded-xl px-3 py-2">
                  {publishFeedback}
                </div>
              )}

              {/* Bottom caption from screenshot */}
              <p className="text-[11px] text-[#cbd5e1]/80 max-w-[250px] leading-snug pr-12 pb-6">
                sube una foto de tu galería al estado público, quien tenga tu nombre de cuenta les aparecerá en su estado público wsx
              </p>
            </div>
          </div>

          {/* BOTTOM-RIGHT FLOATING PAIR: Pencil (✏️) & Camera+ (📷+) */}
          <div className="absolute bottom-5 right-5 flex flex-col items-center gap-3 z-20">
            {/* Pencil button: Effects, Text, Emojis & Auto-Cutout Stickers */}
            <button
              type="button"
              onClick={() => setIsEditorOpen(true)}
              className="w-12 h-12 rounded-2xl bg-[#27343d] hover:bg-[#334450] border border-white/20 text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              title="Efectos, texto, emojis y stickers con recorte automático"
              aria-label="Editar foto con efectos, texto, emojis y stickers"
            >
              <Pencil className="w-5 h-5" />
            </button>

            {/* Camera+ button: Choose gallery photo */}
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="w-14 h-14 rounded-2xl bg-white hover:bg-slate-100 text-[#0b141a] shadow-[0_8px_24px_rgba(0,0,0,0.6)] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
              title="Subir foto de tu galería"
              aria-label="Elegir foto de galería"
            >
              <div className="relative">
                <Camera className="w-6 h-6 stroke-[2.2]" />
                <Plus className="w-3.5 h-3.5 stroke-[3] absolute -top-1.5 -right-2 bg-white rounded-full" />
              </div>
            </button>
          </div>
          </>
        ) : (
          /* CREATIVE PHOTO EDITOR (Pencil button action) */
          <div className="flex-1 flex flex-col overflow-hidden bg-[#050d14]">
            {/* Interactive Canvas Stage */}
            <div
              ref={editorCanvasStageRef}
              onPointerMove={handleStagePointerMove}
              onPointerUp={() => {
                draggingIdRef.current = null;
              }}
              onPointerLeave={() => {
                draggingIdRef.current = null;
              }}
              className="relative flex-1 min-h-[240px] bg-black flex items-center justify-center overflow-hidden select-none touch-none"
            >
              {selectedPhoto ? (
                <img
                  src={selectedPhoto}
                  alt="Vista previa editor"
                  style={{ filter: activeEffect.css }}
                  className="max-h-full max-w-full object-contain pointer-events-none"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  <img
                    src={userAvatar}
                    alt="Base"
                    style={{ filter: activeEffect.css }}
                    className="w-40 h-40 rounded-2xl object-cover opacity-80"
                  />
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-[#39ff14] text-[#020b05] text-xs font-bold cursor-pointer"
                  >
                    Elegir foto de galería primero
                  </button>
                </div>
              )}

              {/* Draggable Text, Emojis & Cutout Stickers */}
              {overlays.map((item) => (
                <div
                  key={item.id}
                  onPointerDown={() => {
                    draggingIdRef.current = item.id;
                    setSelectedOverlayId(item.id);
                  }}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: `translate(-50%, -50%) scale(${item.scale})`,
                  }}
                  className={`absolute cursor-move select-none ${
                    selectedOverlayId === item.id ? 'ring-2 ring-[#39ff14] rounded-lg px-1' : ''
                  }`}
                >
                  {item.kind === 'text' && (
                    <span
                      style={{ color: item.color || '#ffffff', textShadow: '0 2px 6px rgba(0,0,0,0.9)' }}
                      className="text-xl font-extrabold whitespace-nowrap"
                    >
                      {item.content}
                    </span>
                  )}
                  {item.kind === 'emoji' && <span className="text-4xl">{item.content}</span>}
                  {item.kind === 'sticker' && (
                    <img
                      src={item.content}
                      alt="Sticker recortado"
                      className="w-24 h-24 object-contain pointer-events-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
                    />
                  )}
                </div>
              ))}

              {/* Selected overlay quick scale/delete bar */}
              {selectedOverlay && (
                <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/80 border border-white/20 rounded-xl px-2.5 py-1 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setOverlays((prev) =>
                        prev.map((o) =>
                          o.id === selectedOverlay.id
                            ? { ...o, scale: Math.max(0.5, +(o.scale - 0.15).toFixed(2)) }
                            : o
                        )
                      )
                    }
                    className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono text-[10px]">Tamaño</span>
                  <button
                    type="button"
                    onClick={() =>
                      setOverlays((prev) =>
                        prev.map((o) =>
                          o.id === selectedOverlay.id
                            ? { ...o, scale: Math.min(2.5, +(o.scale + 0.15).toFixed(2)) }
                            : o
                        )
                      )
                    }
                    className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOverlays((prev) => prev.filter((o) => o.id !== selectedOverlay.id));
                      setSelectedOverlayId(null);
                    }}
                    className="p-1 text-red-400 hover:text-red-300 cursor-pointer"
                    title="Eliminar elemento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Editor Tabs: Efectos | Texto | Emojis | Stickers Recorte Auto */}
            <div className="p-3 bg-[#0a1620] border-t border-white/10 space-y-3 shrink-0">
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'effects', label: 'Efectos', icon: Sparkles },
                  { id: 'text', label: 'Texto', icon: Type },
                  { id: 'emojis', label: 'Emojis', icon: Smile },
                  { id: 'stickers', label: 'Stickers', icon: Scissors },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeEditorTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveEditorTab(tab.id as any)}
                      className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#39ff14]/20 text-[#39ff14] border border-[#39ff14]/50'
                          : 'bg-[#112230] text-[#cbd5e1] hover:bg-[#183042]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Photo Effects */}
              {activeEditorTab === 'effects' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {PHOTO_EFFECTS.map((ef) => (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => setSelectedEffectId(ef.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                        selectedEffectId === ef.id
                          ? 'bg-[#39ff14] text-[#020b05] border-[#39ff14] font-bold'
                          : 'bg-[#112230] text-white border-white/10 hover:border-white/30'
                      }`}
                    >
                      {ef.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Tab 2: Text Overlay */}
              {activeEditorTab === 'text' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newTextInput}
                      onChange={(e) => setNewTextInput(e.target.value)}
                      placeholder="Escribe texto para tu foto..."
                      className="flex-1 min-w-0 bg-[#112230] border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#39ff14]"
                    />
                    <button
                      type="button"
                      onClick={handleAddTextOverlay}
                      className="px-3 py-2 rounded-xl bg-[#39ff14] text-[#020b05] text-xs font-bold cursor-pointer"
                    >
                      Añadir
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#94a3b8]">Color:</span>
                    {TEXT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewTextColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                          newTextColor === c ? 'border-[#39ff14] scale-110' : 'border-white/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Emojis */}
              {activeEditorTab === 'emojis' && (
                <div className="flex flex-wrap items-center gap-2">
                  {EMOJI_PALETTE.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleAddEmojiOverlay(emoji)}
                      className="w-9 h-9 rounded-xl bg-[#112230] hover:bg-[#1a3448] text-xl flex items-center justify-center cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              {/* Tab 4: Gallery Auto-Cutout Stickers (Quitando el fondo) */}
              {activeEditorTab === 'stickers' && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => stickerInputRef.current?.click()}
                      disabled={isProcessingSticker}
                      className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#39ff14] text-[#020b05] text-xs font-bold cursor-pointer"
                    >
                      <Scissors className="w-4 h-4" />
                      <span>
                        {isProcessingSticker
                          ? 'Recortando fondo...'
                          : 'Crear sticker de galería (quitar fondo)'}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-[#94a3b8]">
                    <Sliders className="w-3.5 h-3.5 text-[#38bdf8]" />
                    <span>Nivel de recorte:</span>
                    <input
                      type="range"
                      min={20}
                      max={95}
                      value={cutoutTolerance}
                      onChange={(e) => setCutoutTolerance(Number(e.target.value))}
                      className="flex-1 accent-[#39ff14]"
                    />
                    <span className="font-mono text-white w-7">{cutoutTolerance}</span>
                  </div>

                  {cutoutStickers.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {cutoutStickers.map((stk, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            const item: OverlayItem = {
                              id: `stk-${Date.now()}-${i}`,
                              kind: 'sticker',
                              content: stk,
                              x: 50,
                              y: 50,
                              scale: 1,
                            };
                            setOverlays((prev) => [...prev, item]);
                            setSelectedOverlayId(item.id);
                          }}
                          className="w-12 h-12 rounded-xl bg-[#112230] border border-white/15 p-1 shrink-0 hover:border-[#39ff14] cursor-pointer"
                          title="Tocar para pegar sticker"
                        >
                          <img src={stk} alt="Mi sticker" className="w-full h-full object-contain" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Editor Confirm / Cancel */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#182834] hover:bg-[#223646] text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Volver</span>
                </button>
                <button
                  type="button"
                  onClick={handleApplyEditsToPhoto}
                  className="flex-1 py-2 px-4 rounded-xl bg-[#39ff14] hover:bg-[#39ff14]/90 text-[#020b05] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Aplicar efectos y stickers</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
