import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Code2,
  Cpu,
  ExternalLink,
  Sun,
  Moon,
  Sparkles,
  PhoneCall,
  Radio,
  ArrowLeft,
  Camera,
  Settings,
  X,
  Check,
  Copy,
  Link2,
  UserCheck,
  RotateCcw,
  Radio as RadioIcon,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { WhatsAppClient } from './components/whatsapp/WhatsAppClient';
import { ChromiumCodeSearch } from './components/chromium/ChromiumCodeSearch';
import { IntentStudio } from './components/intent/IntentStudio';
import { EtaAIEngine } from './components/eta/EtaAIEngine';
import { SkanerStudio } from './components/sscaner/SkanerStudio';
import { PhoneAccountRegistration } from './components/settings/PhoneAccountRegistration';
import { PublicStatusModal } from './components/settings/PublicStatusModal';
import { StatusViewerModal } from './components/whatsapp/StatusViewerModal';
import { INITIAL_CONTACTS, INITIAL_MESSAGES, STATUS_STORIES } from './data/mockData';
import { Contact, Message, StatusStory } from './types';
import { abrirWhatsApp } from './utils/whatsapp';
import { speakSpanish } from './utils/speechVoiceService';

const DEFAULT_AVATAR = '/src/assets/images/avatar_sofia_1794140295693.jpg';
const PROFILE_STORAGE_KEY = 'wwsmobile_sx_user_profile_v1';

interface UserProfileState {
  name: string;
  email: string;
  avatar: string;
  wsxHandle?: string;
  phone?: string;
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<'whatsapp' | 'eta' | 'chromium' | 'intent' | 'sscaner'>('whatsapp');
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [messages, setMessages] = useState<Record<string, Message[]>>(INITIAL_MESSAGES);
  const [stories, setStories] = useState<StatusStory[]>(STATUS_STORIES);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [highlightMatchIndex, setHighlightMatchIndex] = useState(0);
  const [intentPrefillUrl, setIntentPrefillUrl] = useState<string>('');

  // Profile, Navigation Box & Settings Modal state
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [publicStatusOpen, setPublicStatusOpen] = useState(false);
  const [publicStoryViewerIndex, setPublicStoryViewerIndex] = useState<number | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const [userProfile, setUserProfile] = useState<UserProfileState>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          name: parsed.name || 'Henry Bojorquez',
          email: parsed.email || 'henrybojorquez24@gmail.com',
          avatar: parsed.avatar || DEFAULT_AVATAR,
          wsxHandle: parsed.wsxHandle || undefined,
          phone: parsed.phone || undefined,
        };
      }
    } catch {
      // ignore storage errors
    }
    return {
      name: 'Henry Bojorquez',
      email: 'henrybojorquez24@gmail.com',
      avatar: DEFAULT_AVATAR,
    };
  });

  // Sync route /sistemobile.ai.studio/sx and read linked account params if redirected from bridge
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qEmail = params.get('email') || params.get('cuenta');
      const qName = params.get('name') || params.get('nombre');
      const qAvatar = params.get('avatar');
      const qTab = params.get('tab');

      if (qEmail || qName || qAvatar) {
        setUserProfile((prev) => {
          const updated = {
            name: qName || prev.name,
            email: qEmail || prev.email,
            avatar: qAvatar || prev.avatar,
          };
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        });
      }

      if (qTab && ['whatsapp', 'eta', 'chromium', 'intent', 'sscaner'].includes(qTab)) {
        setCurrentTab(qTab as any);
      }

      if (window.location.pathname === '/' || window.location.pathname === '/sx') {
        window.history.replaceState(null, '', `/sistemobile.ai.studio/sx${window.location.search}`);
      }
    } catch {
      // ignore history/storage errors
    }
  }, []);

  // Persist user profile changes
  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
    } catch {
      // ignore quota errors
    }
  }, [userProfile]);

  // Load persisted public statuses
  useEffect(() => {
    fetch('/api/public-statuses')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.statuses) && data.statuses.length > 0) {
          setStories([...data.statuses, ...STATUS_STORIES]);
        }
      })
      .catch(() => {
        // ignore fetch errors
      });
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [profileMenuOpen]);

  const handleGalleryPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUserProfile((prev) => ({ ...prev, avatar: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Auto reply and WWSMobile SX AI responses generator
  const handleSendMessage = async (
    contactId: string,
    text: string,
    isVoicePrompt: boolean = false,
    voiceDuration?: string
  ) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderId: 'me',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOutgoing: true,
      status: 'delivered',
      type: voiceDuration ? 'voice' : 'text',
      voiceDuration,
    };

    setMessages((prev) => ({
      ...prev,
      [contactId]: [...(prev[contactId] || []), newMessage],
    }));

    // Update last message in contacts list
    setContacts((prev) =>
      prev.map((c) =>
        c.id === contactId
          ? {
              ...c,
              lastMessage: {
                text,
                timestamp: newMessage.timestamp,
                isOutgoing: true,
                status: 'delivered',
              },
            }
          : c
      )
    );

    // If message is sent to WWSMobile SX AI contact
    if (contactId === 'eta-ai') {
      try {
        const response = await fetch('/api/eta-ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, tool: isVoicePrompt ? 'voice' : undefined }),
        });
        const data = await response.json();

        const replyMsg: Message = {
          id: `eta-${Date.now()}`,
          senderId: 'eta-ai',
          text: data.reply || '✹ Respuesta generada por Gameta/GIA · Minomus✹',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isOutgoing: false,
          status: 'read',
          type: data.imageUrl ? 'image' : data.toolUsed === 'code' ? 'code' : 'text',
          mediaUrl: data.imageUrl,
          codeSnippet: data.toolUsed === 'code' ? { language: 'java', code: `// SistemobileRouter Verificación\nif (SistemobileRouter.isSxcanerLink(route)) {\n    GadraelGuard.sanitizeRoute(route);\n    SistemobileDC.dispatchSafe(ctx, route);\n}` } : undefined,
        };

        setMessages((prev) => ({
          ...prev,
          'eta-ai': [...(prev['eta-ai'] || []), replyMsg],
        }));

        // Automatically vocalize AI response in Spanish (es-MX) if requested by voice
        if (isVoicePrompt) {
          speakSpanish(replyMsg.text);
        }

        setContacts((prev) =>
          prev.map((c) =>
            c.id === 'eta-ai'
              ? {
                  ...c,
                  lastMessage: {
                    text: replyMsg.text.slice(0, 75),
                    timestamp: replyMsg.timestamp,
                    isOutgoing: false,
                    status: 'read',
                  },
                }
              : c
          )
        );
        return;
      } catch (err) {
        console.error('Error fetching WWSMobile SX reply:', err);
      }
    }

    // Standard contacts auto-reply after 1.2s
    setTimeout(() => {
      let replyText = '¡Recibido! Revisando los registros de Sistemobile DC para verificar la compatibilidad.';
      if (text.toLowerCase().includes('intent') || text.toLowerCase().includes('android') || text.toLowerCase().includes('ruta')) {
        replyText =
          'Exacto, en SistemobileRouter.java se valida com.wwsmobile.sxcaner mediante isSxcanerLink() antes de despachar.';
      } else if (text.toLowerCase().includes('wa.me') || text.toLowerCase().includes('link') || text.toLowerCase().includes('enlace')) {
        replyText =
          'Los enlaces wa.me se enrutan directamente hacia wwsmobile sxcaner cuando el destino está disponible.';
      } else if (contactId === 'sofia') {
        replyText =
          '¡Buen punto! Acabo de enviar el ajuste a revisión en Sistemobile DC para asegurar la validación de Gadrael.';
      } else if (contactId === 'carlos' || contactId === 'marcos') {
        replyText =
          'Genial, funciona fluido tanto en Sistemobile DC como en la sesión de wwsmobile sxcaner.';
      }

      const replyMsg: Message = {
        id: `reply-${Date.now()}`,
        senderId: contactId,
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isOutgoing: false,
        status: 'read',
      };

      setMessages((prev) => ({
        ...prev,
        [contactId]: [...(prev[contactId] || []), replyMsg],
      }));

      // Mark user message as read
      setMessages((prev) => ({
        ...prev,
        [contactId]: (prev[contactId] || []).map((m) =>
          m.id === newMessage.id ? { ...m, status: 'read' } : m
        ),
      }));

      setContacts((prev) =>
        prev.map((c) =>
          c.id === contactId
            ? {
                ...c,
                lastMessage: {
                  text: replyText,
                  timestamp: replyMsg.timestamp,
                  isOutgoing: false,
                  status: 'read',
                },
              }
            : c
        )
      );
    }, 1200);
  };

  const handleAddContact = (newContact: Contact) => {
    setContacts((prev) => [newContact, ...prev]);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const canonicalPublishedPath = `${typeof window !== 'undefined' ? window.location.origin : ''}/sistemobile.ai.studio/sx`;

  return (
    <div className={`h-screen w-full max-w-full flex flex-col overflow-hidden ${isDarkMode ? 'dark bg-[#0c1317]' : 'bg-[#f0f2f5]'}`}>
      {/* Hidden gallery input for profile photo */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryPhotoChange}
        className="hidden"
      />

      {/* Top Bar: Left (Atrás -> wwsmobile.ai.studio + Profile Circle + Brand) | Right (Theme + Motor) */}
      <header className="min-h-14 w-full max-w-full min-w-0 px-3 sm:px-5 py-2 bg-[#050f26] dark:bg-[#050f26] border-b border-[#38bdf8]/30 shadow-[0_2px_20px_rgba(56,189,248,0.18)] flex items-center justify-between gap-2 shrink-0 z-40 select-none relative">
        {/* Top-Left Zone: Atrás button + Profile Circle + Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 relative" ref={profileMenuRef}>
          {/* Atrás button -> https://wwsmobile.ai.studio/ */}
          <a
            href="https://wwsmobile.ai.studio/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0b1d42]/90 hover:bg-[#132c5e] text-[#e0f2fe] border border-[#38bdf8]/40 shadow-[0_0_10px_rgba(56,189,248,0.2)] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            title="Atrás · Volver a https://wwsmobile.ai.studio/"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span>Atrás</span>
          </a>

          {/* Three-lines Menu button (opens secondary navigation box) */}
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              profileMenuOpen
                ? 'bg-[#132c5e] text-[#fbbf24] border-[#fbbf24]/60'
                : 'bg-[#0b1d42]/90 hover:bg-[#132c5e] text-[#e0f2fe] border-[#38bdf8]/40'
            }`}
            title="Menú de wwsmobile sxcaner"
            aria-label="Abrir menú principal"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Profile Circle button (opens nav box & gallery photo) */}
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            className={`relative w-9 h-9 rounded-full p-[2px] bg-gradient-to-tr from-[#fbbf24] via-[#38bdf8] to-[#00e676] shrink-0 transition-transform active:scale-95 cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.45)] ${
              profileMenuOpen ? 'ring-2 ring-[#fbbf24] shadow-[0_0_16px_#fbbf24]' : 'hover:scale-105'
            }`}
            title="Perfil y Menú wwsmobile sxcaner"
            aria-label="Abrir menú de perfil wwsmobile sxcaner"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-[#040c1f]">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#00e676] border-2 border-[#050f26] rounded-full shadow-[0_0_6px_#00e676]" />
          </button>

          {/* Brand wordmark */}
          <span className="text-sm sm:text-base font-bold tracking-tight text-[#fbbf24] drop-shadow-[0_0_8px_rgba(250,204,21,0.5)] whitespace-nowrap font-mono truncate">
            wwsmobile sxcaner
          </span>

          {/* Profile & Navigation Box ("cuadro") behind three-lines icon & profile circle */}
          {profileMenuOpen && (
            <div className="absolute left-0 top-12 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-[#111b21] border border-[#2a3942] rounded-2xl shadow-2xl overflow-hidden z-50 text-[#e9edef] animate-in fade-in duration-150">
              {/* Account & Gallery Profile Photo Header */}
              <div className="p-4 bg-gradient-to-br from-[#182229] via-[#111b21] to-[#061c11] border-b border-[#222e35]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="relative w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#00a884] via-[#39ff14] to-[#00ffcc] shrink-0 group cursor-pointer"
                    title="Cambiar foto de perfil desde galería"
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#0c1317]">
                      <img
                        src={userProfile.avatar}
                        alt={userProfile.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                      />
                    </div>
                    <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#39ff14] text-[#020b05] flex items-center justify-center border-2 border-[#111b21] shadow">
                      <Camera className="w-3 h-3" />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white truncate">{userProfile.name}</div>
                    <div className="text-[11px] text-[#8696a0] truncate font-mono">
                      {userProfile.wsxHandle || userProfile.email}
                    </div>
                    {userProfile.wsxHandle && (
                      <div className="text-[10px] text-[#39ff14] truncate font-mono">
                        {userProfile.email}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#00a884]/20 hover:bg-[#00a884]/30 text-[#39ff14] border border-[#00a884]/40 text-[10px] font-medium transition-colors cursor-pointer"
                    >
                      <Camera className="w-3 h-3" />
                      <span>Cambiar foto de galería</span>
                    </button>
                  </div>
                </div>

                {/* Connected account bridge indicator */}
                <div className="mt-3 pt-2.5 border-t border-white/10 text-[10px] text-[#8696a0] space-y-0.5 font-mono">
                  <div className="flex items-center gap-1 text-[#00a884]">
                    <UserCheck className="w-3 h-3 shrink-0" />
                    <span className="truncate">Cuenta vinculada a wwsmobile.ai.studio</span>
                  </div>
                  <div className="truncate text-[#8696a0]/80">
                    MSN Correo Digital · sistemobile.ai.studio
                  </div>
                </div>
              </div>

              {/* Navigation Buttons Box */}
              <div className="p-2 space-y-1 max-h-[55vh] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentTab('whatsapp');
                    setProfileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    currentTab === 'whatsapp'
                      ? 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/40'
                      : 'text-[#e9edef] hover:bg-[#202c33]'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>wwsmobile sxcaner</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentTab('eta');
                    setProfileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    currentTab === 'eta'
                      ? 'bg-[#39ff14]/20 text-[#39ff14] border border-[#39ff14]/40'
                      : 'text-[#39ff14] hover:bg-[#202c33]'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Gameta/GIA · Minomus✹</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setHighlightMatchIndex(0);
                    setCurrentTab('chromium');
                    setProfileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    currentTab === 'chromium'
                      ? 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/40'
                      : 'text-[#e9edef] hover:bg-[#202c33]'
                  }`}
                >
                  <Code2 className="w-4 h-4 shrink-0" />
                  <span>Buscador de Código Sistemobile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentTab('intent');
                    setProfileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    currentTab === 'intent'
                      ? 'bg-[#00a884]/20 text-[#00a884] border border-[#00a884]/40'
                      : 'text-[#e9edef] hover:bg-[#202c33]'
                  }`}
                >
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>Motor de Rutas Sistemobile DC</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentTab('sscaner');
                    setProfileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    currentTab === 'sscaner'
                      ? 'bg-[#ff1e38]/20 text-[#ff5566] border border-[#ff1e38]/40'
                      : 'text-[#ff8899] hover:bg-[#202c33] hover:text-white'
                  }`}
                >
                  <Radio className="w-4 h-4 text-[#ff1e38] shrink-0 animate-pulse" />
                  <span>SXcaner · Gadrael</span>
                </button>

                <a
                  href="https://sistemobile.ai.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setProfileMenuOpen(false)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#e9edef] hover:bg-[#202c33] transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <ExternalLink className="w-4 h-4 text-[#8696a0] shrink-0" />
                    <span>Portal Sistemobile</span>
                  </span>
                  <span className="text-[10px] text-[#8696a0]">Sistemobile DC</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    abrirWhatsApp();
                    setProfileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#39ff14] hover:bg-[#202c33] transition-colors cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" />
                  <span>Enlace directo wa.me</span>
                </button>
              </div>

              {/* Bottom of Profile Box: Ajustes button */}
              <div className="p-2 bg-[#182229] border-t border-[#222e35]">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-[#e9edef] bg-[#202c33] hover:bg-[#2a3942] border border-[#374248] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4 text-[#00a884]" />
                    <span>Ajustes</span>
                  </span>
                  <span className="text-[10px] text-[#8696a0] font-mono">Cuenta y URL</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Zone: Clean Primary Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {currentTab === 'eta' ? (
            <button
              onClick={() => setCurrentTab('whatsapp')}
              className="px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-[#040c1f] bg-[#38bdf8] hover:bg-[#38bdf8]/90 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-[0_0_14px_rgba(56,189,248,0.45)] flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Abrir wwsmobile sxcaner</span>
            </button>
          ) : (
            <button
              onClick={() => setCurrentTab('eta')}
              className="px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold text-[#040c1f] bg-gradient-to-r from-[#fbbf24] to-[#facc15] hover:brightness-110 rounded-lg transition-all whitespace-nowrap shrink-0 shadow-[0_0_16px_rgba(250,204,21,0.5)] flex items-center gap-1.5 font-mono"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gameta/GIA · Minomus✹</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Viewport */}
      <main className="flex-1 min-h-0 min-w-0 w-full overflow-hidden relative">
        {currentTab === 'whatsapp' && (
          <WhatsAppClient
            contacts={contacts}
            messages={messages}
            stories={stories}
            userAvatar={userProfile.avatar}
            userName={userProfile.name}
            onSendMessage={handleSendMessage}
            onAddContact={handleAddContact}
            onOpenEtaAIEngine={() => setCurrentTab('eta')}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenSkaner={() => setCurrentTab('sscaner')}
            onSwitchToCodeSearch={(matchIdx) => {
              setHighlightMatchIndex(matchIdx || 0);
              setCurrentTab('chromium');
            }}
            onSwitchToIntentStudio={(url) => {
              setIntentPrefillUrl(url || '');
              setCurrentTab('intent');
            }}
          />
        )}

        {currentTab === 'eta' && (
          <EtaAIEngine
            onShareToWhatsApp={(text, mediaUrl) => {
              const sharedMsg: Message = {
                id: `shared-${Date.now()}`,
                senderId: 'eta-ai',
                text,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isOutgoing: false,
                status: 'read',
                type: mediaUrl ? 'image' : 'text',
                mediaUrl,
              };
              setMessages((prev) => ({
                ...prev,
                'eta-ai': [...(prev['eta-ai'] || []), sharedMsg],
              }));
              setCurrentTab('whatsapp');
            }}
            onOpenCodeSearch={() => setCurrentTab('chromium')}
          />
        )}

        {currentTab === 'chromium' && (
          <ChromiumCodeSearch
            initialMatchIndex={highlightMatchIndex}
            onOpenIntentSimulator={(dataUri) => {
              setIntentPrefillUrl(dataUri || '');
              setCurrentTab('intent');
            }}
            onOpenWhatsAppClient={() => setCurrentTab('whatsapp')}
          />
        )}

        {currentTab === 'intent' && (
          <IntentStudio
            initialUrl={intentPrefillUrl}
            onOpenWhatsAppChat={(phone, text) => {
              setCurrentTab('whatsapp');
            }}
            onOpenCodeSearchMatch={(matchIdx) => {
              setHighlightMatchIndex(matchIdx);
              setCurrentTab('chromium');
            }}
          />
        )}

        {currentTab === 'sscaner' && (
          <SkanerStudio
            onOpenWhatsApp={() => setCurrentTab('whatsapp')}
          />
        )}
      </main>

      {/* Settings Modal ("Ajustes") */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-[#111b21] border border-[#2a3942] rounded-2xl shadow-2xl overflow-hidden text-[#e9edef] flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-5 py-4 bg-[#202c33] border-b border-[#2a3942]">
              <div className="flex items-center gap-2.5">
                <Settings className="w-5 h-5 text-[#00a884]" />
                <div>
                  <h2 className="text-sm font-bold text-white">Ajustes de wwsmobile sxcaner</h2>
                  <p className="text-[11px] text-[#8696a0]">Perfil conectado y acceso principal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 rounded-lg text-[#8696a0] hover:text-white hover:bg-[#374248] transition-colors cursor-pointer"
                aria-label="Cerrar ajustes"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {/* Profile Photo Gallery Picker */}
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-[#00a884] via-[#39ff14] to-[#00ffcc] shrink-0">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#0c1317]">
                    <img
                      src={userProfile.avatar}
                      alt={userProfile.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-white">Foto de perfil (Galería)</div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Elegir de galería</span>
                    </button>
                    {userProfile.avatar !== DEFAULT_AVATAR && (
                      <button
                        type="button"
                        onClick={() => setUserProfile((prev) => ({ ...prev, avatar: DEFAULT_AVATAR }))}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#202c33] hover:bg-[#2a3942] text-[#8696a0] hover:text-white text-xs border border-[#374248] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restablecer</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Linked Account Info */}
              <div className="space-y-3 pt-3 border-t border-[#222e35]">
                <div className="text-xs font-semibold text-[#00a884] flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  <span>Cuenta principal vinculada</span>
                </div>
                <p className="text-[11px] text-[#8696a0] leading-relaxed">
                  Misma cuenta registrada en <a href="https://msn-digital.ai.studio/" target="_blank" rel="noopener noreferrer" className="text-[#e9edef] underline hover:text-[#39ff14] font-mono">MSN Correo Digital</a> y conectada con <span className="text-[#e9edef] font-mono">sistemobile.ai.studio</span> para acceder a <span className="text-[#e9edef] font-mono">wwsmobile.ai.studio</span>.
                </p>

                <div>
                  <label className="block text-[11px] text-[#8696a0] mb-1">Nombre de usuario</label>
                  <input
                    type="text"
                    value={userProfile.name}
                    onChange={(e) => setUserProfile((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-[#182229] border border-[#2a3942] rounded-lg px-3 py-2 text-xs text-[#e9edef] focus:outline-none focus:border-[#00a884]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#8696a0] mb-1">Correo de cuenta registrada</label>
                  <input
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full bg-[#182229] border border-[#2a3942] rounded-lg px-3 py-2 text-xs font-mono text-[#e9edef] focus:outline-none focus:border-[#00a884]"
                  />
                </div>
              </div>

              {/* Phone Number & _wsx@smobile.ai Registration */}
              <PhoneAccountRegistration
                currentHandle={userProfile.wsxHandle}
                currentPhone={userProfile.phone}
                userName={userProfile.name}
                userAvatar={userProfile.avatar}
                onAccountCreated={({ fullHandle, phone }) => {
                  setUserProfile((prev) => ({
                    ...prev,
                    wsxHandle: fullHandle,
                    phone,
                  }));
                }}
              />

              {/* Estado público WSX entry inside Ajustes */}
              <div className="pt-3 border-t border-[#222e35]">
                <button
                  type="button"
                  onClick={() => setPublicStatusOpen(true)}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-[#052413]/80 hover:bg-[#08381d] border border-[#39ff14]/45 transition-all cursor-pointer text-left shadow-[0_0_16px_rgba(57,255,20,0.12)]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#39ff14]/20 border border-[#39ff14]/60 flex items-center justify-center shrink-0">
                      <RadioIcon className="w-4 h-4 text-[#39ff14]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#39ff14] truncate">
                        Estado público
                      </div>
                      <div className="text-[11px] text-[#d1fae5]/80 truncate">
                        Sube foto de galería, efectos, texto, emojis y stickers
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#39ff14] shrink-0" />
                </button>
              </div>

              {/* Secondary Ecosystem Tools inside Ajustes */}
              <div className="space-y-2 pt-3 border-t border-[#222e35]">
                <div className="text-xs font-semibold text-white">Módulos de Sistemobile DC & SXcaner</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHighlightMatchIndex(0);
                      setCurrentTab('chromium');
                      setSettingsOpen(false);
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#202c33] hover:bg-[#2a3942] border border-[#374248] text-[11px] font-medium text-[#e9edef] transition-colors cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#00a884] shrink-0" />
                    <span className="truncate">Código Sistemobile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('intent');
                      setSettingsOpen(false);
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#202c33] hover:bg-[#2a3942] border border-[#374248] text-[11px] font-medium text-[#e9edef] transition-colors cursor-pointer"
                  >
                    <Cpu className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                    <span className="truncate">Rutas Sistemobile DC</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('sscaner');
                      setSettingsOpen(false);
                    }}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-[#202c33] hover:bg-[#2a3942] border border-[#374248] text-[11px] font-medium text-[#ff8899] transition-colors cursor-pointer"
                  >
                    <Radio className="w-3.5 h-3.5 text-[#ff1e38] shrink-0" />
                    <span className="truncate">SXcaner · Gadrael</span>
                  </button>
                </div>
              </div>

              {/* Published URL Route & Main Bridge */}
              <div className="space-y-2.5 pt-3 border-t border-[#222e35]">
                <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Link2 className="w-4 h-4 text-[#39ff14]" />
                  <span>Ruta de acceso wwsmobile sxcaner</span>
                </div>
                <div className="flex items-center gap-2 bg-[#0c1317] border border-[#2a3942] rounded-lg p-2.5">
                  <code className="text-[11px] text-[#39ff14] font-mono flex-1 truncate">
                    {canonicalPublishedPath}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(canonicalPublishedPath);
                      setCopiedUrl(true);
                      setTimeout(() => setCopiedUrl(false), 2000);
                    }}
                    className="p-1.5 rounded hover:bg-[#202c33] text-[#8696a0] hover:text-white transition-colors shrink-0 cursor-pointer"
                    title="Copiar URL"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-[#39ff14]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <a
                  href="https://wwsmobile.ai.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-[#202c33] hover:bg-[#2a3942] border border-[#374248] text-xs font-medium text-[#e9edef] transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <ArrowLeft className="w-3.5 h-3.5 text-[#39ff14]" />
                    <span>Volver a wwsmobile.ai.studio</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#8696a0]" />
                </a>
              </div>

              {/* Theme Toggle */}
              <div className="flex items-center justify-between pt-3 border-t border-[#222e35]">
                <span className="text-xs text-[#e9edef]">Apariencia de la plataforma</span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#202c33] hover:bg-[#2a3942] border border-[#374248] text-xs font-medium transition-colors cursor-pointer"
                >
                  {isDarkMode ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-[#00a884]" />
                      <span>Modo Oscuro</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>Modo Claro</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="px-5 py-3 bg-[#202c33] border-t border-[#2a3942] flex justify-end">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] text-xs font-bold transition-colors cursor-pointer"
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Estado Público Modal ("Estados público") */}
      <PublicStatusModal
        isOpen={publicStatusOpen}
        onClose={() => setPublicStatusOpen(false)}
        userName={userProfile.name}
        userAvatar={userProfile.avatar}
        accountHandle={userProfile.wsxHandle}
        stories={stories}
        onPublishPublicStatus={(newStory) => {
          setStories((prev) => [newStory, ...prev]);
        }}
        onOpenStoryViewer={(idx) => setPublicStoryViewerIndex(idx)}
      />

      {/* Story viewer opened from Estado Público strip */}
      <StatusViewerModal
        isOpen={publicStoryViewerIndex !== null}
        stories={stories}
        initialIndex={publicStoryViewerIndex ?? 0}
        onClose={() => setPublicStoryViewerIndex(null)}
      />
    </div>
  );
}
