import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  MoreVertical,
  Paperclip,
  Smile,
  Mic,
  Send,
  Phone,
  Video,
  CheckCheck,
  Check,
  Play,
  Pause,
  ExternalLink,
  MessageSquarePlus,
  Users,
  Image,
  FileText,
  User,
  Shield,
  Copy,
  Code2,
  Sparkles,
  Film,
  Zap,
  RefreshCw,
  ArrowLeft,
  UserPlus,
  Trash2,
  AlertTriangle,
  Volume2,
  VolumeX,
  Menu,
  Settings,
  Radio,
  Cpu,
} from 'lucide-react';
import { Contact, Message, StatusStory } from '../../types';
import { DirectChatModal } from './DirectChatModal';
import { AddAccountUserModal } from './AddAccountUserModal';
import { StatusViewerModal } from './StatusViewerModal';
import { CallModal } from './CallModal';
import { MatrixBlueChatCanvas } from '../matrix/MatrixBlueChatCanvas';
import { SafeMarkdown } from '../common/SafeMarkdown';
import { VoiceLiveAIButtons } from '../eta/VoiceLiveAIButtons';
import {
  speakSpanish,
  stopSpeaking,
  RealtimeVoiceSession,
  isSpeechRecognitionAvailable,
  isMicrophoneAvailable,
} from '../../utils/speechVoiceService';

interface WhatsAppClientProps {
  contacts: Contact[];
  messages: Record<string, Message[]>;
  stories: StatusStory[];
  userAvatar?: string;
  userName?: string;
  onSendMessage: (
    contactId: string,
    text: string,
    isVoicePrompt?: boolean,
    voiceDuration?: string
  ) => void;
  onAddContact: (contact: Contact) => void;
  onSwitchToCodeSearch: (highlightMatchIndex?: number) => void;
  onSwitchToIntentStudio: (prefillUrl?: string) => void;
  onOpenEtaAIEngine?: () => void;
  onOpenSettings?: () => void;
  onOpenSkaner?: () => void;
}

export const WhatsAppClient: React.FC<WhatsAppClientProps> = ({
  contacts,
  messages,
  stories,
  userAvatar = '/src/assets/images/avatar_sofia_1794140295693.jpg',
  userName = 'wwsmobile sxcaner',
  onSendMessage,
  onAddContact,
  onSwitchToCodeSearch,
  onSwitchToIntentStudio,
  onOpenEtaAIEngine,
  onOpenSettings,
  onOpenSkaner,
}) => {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024 ? null : contacts[0]?.id || 'sofia'
  );
  const [inputText, setInputText] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'unread' | 'groups'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDirectModal, setShowDirectModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [callActive, setCallActive] = useState<{ type: 'voice' | 'video'; open: boolean }>({
    type: 'voice',
    open: false,
  });
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [useMatrixWallpaper, setUseMatrixWallpaper] = useState(false);
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(false);
  const sidebarMenuRef = useRef<HTMLDivElement>(null);

  // Real voice recording state for "Mensaje de voz"
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const [recordingTranscript, setRecordingTranscript] = useState('');
  const [recordingVolume, setRecordingVolume] = useState(0);
  const [voiceErrorNotice, setVoiceErrorNotice] = useState<string | null>(null);
  const recordingSessionRef = useRef<RealtimeVoiceSession | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedContact = selectedContactId
    ? contacts.find((c) => c.id === selectedContactId)
    : undefined;
  const currentMessages = selectedContactId ? messages[selectedContactId] || [] : [];

  // Scroll to bottom on message update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, selectedContactId]);

  // Voice note timer (only runs when active)
  useEffect(() => {
    if (!isRecordingVoice) {
      setRecordingElapsed(0);
      return;
    }
    const timer = setInterval(() => {
      setRecordingElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRecordingVoice]);

  useEffect(() => {
    return () => {
      recordingSessionRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (!sidebarMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (sidebarMenuRef.current && !sidebarMenuRef.current.contains(e.target as Node)) {
        setSidebarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [sidebarMenuOpen]);

  const formatVoiceSecs = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSecs % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const handleStartVoiceRecording = async () => {
    setVoiceErrorNotice(null);
    setRecordingTranscript('');
    setRecordingElapsed(0);
    setRecordingVolume(0);
    stopSpeaking();

    if (!isSpeechRecognitionAvailable()) {
      setIsRecordingVoice(false);
      setVoiceErrorNotice(
        'El reconocimiento de voz no está disponible en este navegador. Escribe directamente o selecciona una sugerencia para escuchar la IA.'
      );
      return;
    }

    if (!isMicrophoneAvailable()) {
      setIsRecordingVoice(false);
      setVoiceErrorNotice(
        'El micrófono no está accesible en este dispositivo o entorno. Utiliza el teclado o pulsa una sugerencia para escuchar la IA.'
      );
      return;
    }

    if (!recordingSessionRef.current) {
      recordingSessionRef.current = new RealtimeVoiceSession();
    }

    const session = recordingSessionRef.current;
    const started = await session.start({
      onStart: () => {
        setIsRecordingVoice(true);
        setVoiceErrorNotice(null);
      },
      onResult: (text) => {
        setRecordingTranscript(text);
      },
      onVolumeChange: (vol) => {
        setRecordingVolume(vol);
      },
      onError: (_errType, msg) => {
        setIsRecordingVoice(false);
        setVoiceErrorNotice(msg);
      },
      onEnd: () => {
        setIsRecordingVoice(false);
      },
    });

    if (!started) {
      setIsRecordingVoice(false);
    }
  };

  const handleCancelVoiceRecording = () => {
    recordingSessionRef.current?.stop();
    setIsRecordingVoice(false);
    setRecordingElapsed(0);
    setRecordingTranscript('');
    setRecordingVolume(0);
  };

  const handleFinishAndSendVoice = () => {
    const session = recordingSessionRef.current;
    const finalTxt = session?.transcript || recordingTranscript;
    session?.stop();
    setIsRecordingVoice(false);

    if (!selectedContactId) return;

    const dur = formatVoiceSecs(recordingElapsed);
    if (selectedContactId === 'eta-ai') {
      const promptToSend = finalTxt.trim() || 'Hola Gameta/GIA, ¿cómo funciona SistemobileRouter en Sistemobile DC?';
      onSendMessage(selectedContactId, promptToSend, true);
    } else {
      const msgText = finalTxt.trim()
        ? `🎤 Mensaje de voz (${dur}): ${finalTxt.trim()}`
        : `🎤 Mensaje de voz (${dur})`;
      onSendMessage(selectedContactId, msgText, false, dur);
    }

    setRecordingTranscript('');
    setRecordingElapsed(0);
  };

  const handlePlayVoiceNote = (id: string, text: string) => {
    if (playingVoiceId === id) {
      stopSpeaking();
      setPlayingVoiceId(null);
      setVoiceProgress(0);
      return;
    }

    setPlayingVoiceId(id);
    setVoiceProgress(15);

    const spokenText = text.replace(/^🎤 Mensaje de voz \([^)]+\):?\s*/i, '');
    speakSpanish(spokenText || text, {
      onStart: () => {
        setVoiceProgress(25);
      },
      onEnd: () => {
        setPlayingVoiceId(null);
        setVoiceProgress(100);
      },
      onError: () => {
        setPlayingVoiceId(null);
        setVoiceProgress(0);
      },
    });
  };

  // Handle send message
  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedContactId) return;

    onSendMessage(selectedContactId, inputText);
    setInputText('');
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Filtered contacts
  const filteredContacts = contacts.filter((c) => {
    const matchesQuery =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage.text.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesQuery) return false;
    if (filterTab === 'unread') return (c.unreadCount || 0) > 0;
    if (filterTab === 'groups') return c.isGroup === true;
    return true;
  });

  return (
    <div className="flex h-full w-full max-w-full min-w-0 bg-[#040c1f] text-[#e9edef] overflow-hidden select-none">
      {/* LEFT SIDEBAR: Home Screen with Attached Image & Neon Blue/Gold Glow */}
      <aside
        className={`${
          selectedContact ? 'hidden lg:flex' : 'flex'
        } relative w-full lg:w-[380px] xl:w-[420px] h-full flex-col border-r border-[#38bdf8]/30 bg-[#040c1f] shrink-0 min-w-0 overflow-hidden shadow-[inset_-1px_0_24px_rgba(56,189,248,0.12)]`}
      >
        {/* Background Image + Neon Glow Atmosphere */}
        <img
          src="/assets/aistudio/Screenshot_2026-12-13-04-35-08-69_40deb401b9ffe8e1df2f1cc5ba480b12_4958fa2c.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-40 saturate-150 contrast-110 scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040c1f]/80 via-[#071636]/70 to-[#030917]/90" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(250,204,21,0.22),transparent_58%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_12%,rgba(56,189,248,0.24),transparent_52%)]" />

        {/* User profile & action icons */}
        <div className="relative z-10 h-16 px-4 bg-[#071530]/80 backdrop-blur-md flex items-center justify-between border-b border-[#38bdf8]/25 shrink-0 shadow-[0_2px_16px_rgba(56,189,248,0.12)]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative cursor-pointer shrink-0" onClick={() => setShowStatusModal(true)}>
              <div className="w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#fbbf24] via-[#38bdf8] to-[#00e676] shadow-[0_0_12px_rgba(250,204,21,0.45)]">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#040c1f]">
                  <img
                    src={userAvatar}
                    alt={userName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#00e676] border-2 border-[#071530] rounded-full shadow-[0_0_6px_#00e676]" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-semibold text-white truncate block drop-shadow-[0_0_8px_rgba(56,189,248,0.45)]">{userName}</span>
              <p className="text-[11px] text-[#7dd3fc] truncate">v2.2415 · Conectado</p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[#bae6fd] shrink-0 relative" ref={sidebarMenuRef}>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="p-2 rounded-full hover:bg-[#38bdf8]/15 text-[#38bdf8] hover:text-white transition-colors"
              title="Agregar usuario por cuenta (_wsx@smobile.ai)"
              aria-label="Agregar usuario wwsmobile sxcaner"
            >
              <UserPlus className="w-5 h-5 drop-shadow-[0_0_6px_rgba(56,189,248,0.65)]" />
            </button>
            <button
              onClick={() => setShowDirectModal(true)}
              className="p-2 rounded-full hover:bg-[#38bdf8]/15 text-[#00e676] hover:text-white transition-colors"
              title="Enlace directo (wa.me)"
              aria-label="Enlace directo wwsmobile sxcaner"
            >
              <MessageSquarePlus className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarMenuOpen((prev) => !prev)}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                sidebarMenuOpen
                  ? 'bg-[#38bdf8]/25 text-[#fbbf24]'
                  : 'hover:bg-[#38bdf8]/15 text-[#bae6fd] hover:text-white'
              }`}
              title="Más opciones y herramientas"
              aria-label="Abrir menú secundario"
            >
              <Menu className="w-5 h-5" />
            </button>

            {sidebarMenuOpen && (
              <div className="absolute right-0 top-12 w-60 bg-[#0b1833] border border-[#38bdf8]/40 rounded-xl shadow-2xl p-1.5 z-50 space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMenuOpen(false);
                    onOpenEtaAIEngine?.();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#fbbf24] hover:bg-[#132952] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Gameta/GIA · Minomus✹</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMenuOpen(false);
                    setSelectedStoryIndex(0);
                    setShowStatusModal(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#bae6fd] hover:bg-[#132952] transition-colors cursor-pointer"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Ver Estados recientes</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMenuOpen(false);
                    onSwitchToCodeSearch(0);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#bae6fd] hover:bg-[#132952] transition-colors cursor-pointer"
                >
                  <Code2 className="w-4 h-4 shrink-0" />
                  <span>Buscador de Código Sistemobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarMenuOpen(false);
                    onSwitchToIntentStudio('');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#bae6fd] hover:bg-[#132952] transition-colors cursor-pointer"
                >
                  <Cpu className="w-4 h-4 shrink-0" />
                  <span>Motor de Rutas Sistemobile DC</span>
                </button>
                {onOpenSkaner && (
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarMenuOpen(false);
                      onOpenSkaner();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#ff8899] hover:bg-[#132952] transition-colors cursor-pointer"
                  >
                    <Radio className="w-4 h-4 text-[#ff1e38] shrink-0" />
                    <span>SXcaner · Gadrael</span>
                  </button>
                )}
                {onOpenSettings && (
                  <button
                    type="button"
                    onClick={() => {
                      setSidebarMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[#00e676] hover:bg-[#132952] border-t border-[#38bdf8]/20 mt-1 pt-2 transition-colors cursor-pointer"
                  >
                    <Settings className="w-4 h-4 shrink-0" />
                    <span>Ajustes y Estado público</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Featured Gameta/GIA · Minomus✹ Banner */}
        <div
          onClick={() => setSelectedContactId('eta-ai')}
          className="relative z-10 mx-3 mt-2.5 mb-1 p-2.5 rounded-xl bg-gradient-to-r from-[#07193a]/90 via-[#0b2758]/85 to-[#07193a]/90 backdrop-blur-md border border-[#fbbf24]/50 flex items-center justify-between cursor-pointer hover:border-[#fbbf24] transition-all shadow-[0_0_18px_rgba(250,204,21,0.18)] group select-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-9 h-9 rounded-full p-[1.5px] bg-gradient-to-tr from-[#fbbf24] via-[#38bdf8] to-[#00e676] animate-pulse shrink-0 shadow-[0_0_10px_rgba(250,204,21,0.5)]">
              <img
                src="/assets/aistudio/Screenshot_2026-12-13-04-35-08-69_40deb401b9ffe8e1df2f1cc5ba480b12_4958fa2c.jpg"
                alt="Gameta/GIA · Minomus✹"
                className="w-full h-full object-cover rounded-full bg-[#040c1f]"
              />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span className="text-[#fbbf24] drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]">Gameta/GIA</span>
                <span className="text-[9px] bg-[#38bdf8]/20 text-[#7dd3fc] px-1.5 py-0.2 rounded border border-[#38bdf8]/40 font-mono">
                  Minomus✹
                </span>
              </div>
              <p className="text-[10px] text-[#bae6fd]/85 truncate">
                /imagine · /animate · Neón Azul & Oro
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-[#fbbf24] shrink-0 px-2 py-0.5 rounded bg-[#fbbf24]/15 border border-[#fbbf24]/40">
            SXcaner
          </span>
        </div>

        {/* Search bar & filter pills */}
        <div className="relative z-10 p-3 bg-[#06122b]/65 backdrop-blur-md space-y-2 border-b border-[#38bdf8]/20">
          <div className="flex items-center gap-2 bg-[#0b1d42]/80 px-3 py-1.5 rounded-lg border border-[#38bdf8]/30 focus-within:border-[#fbbf24] focus-within:shadow-[0_0_12px_rgba(250,204,21,0.2)] transition-all">
            <Search className="w-4 h-4 text-[#7dd3fc]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar un chat o iniciar uno nuevo"
              className="w-full bg-transparent text-xs text-white placeholder-[#7dd3fc]/60 focus:outline-none"
            />
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1.5 pt-1">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                filterTab === 'all'
                  ? 'bg-[#38bdf8]/20 text-[#7dd3fc] border border-[#38bdf8]/50 shadow-[0_0_10px_rgba(56,189,248,0.25)]'
                  : 'bg-[#0b1d42]/70 text-[#93c5fd]/75 hover:text-white border border-transparent'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilterTab('unread')}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                filterTab === 'unread'
                  ? 'bg-[#fbbf24]/20 text-[#fbbf24] border border-[#fbbf24]/50 shadow-[0_0_10px_rgba(250,204,21,0.25)]'
                  : 'bg-[#0b1d42]/70 text-[#93c5fd]/75 hover:text-white border border-transparent'
              }`}
            >
              No leídos
            </button>
            <button
              onClick={() => setFilterTab('groups')}
              className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                filterTab === 'groups'
                  ? 'bg-[#00e676]/20 text-[#00e676] border border-[#00e676]/50 shadow-[0_0_10px_rgba(0,230,118,0.25)]'
                  : 'bg-[#0b1d42]/70 text-[#93c5fd]/75 hover:text-white border border-transparent'
              }`}
            >
              Grupos
            </button>
          </div>
        </div>

        {/* Stories preview banner */}
        <div className="relative z-10 px-3 py-2 bg-[#071530]/75 backdrop-blur-md border-b border-[#38bdf8]/20 flex items-center justify-between text-xs">
          <span className="text-[#93c5fd]">Estados recientes ({stories.length})</span>
          <button
            onClick={() => {
              setSelectedStoryIndex(0);
              setShowStatusModal(true);
            }}
            className="text-[#fbbf24] hover:underline font-medium drop-shadow-[0_0_6px_rgba(250,204,21,0.5)]"
          >
            Ver todos
          </button>
        </div>

        {/* Contacts list */}
        <div className="relative z-10 flex-1 overflow-y-auto divide-y divide-[#38bdf8]/15">
          {filteredContacts.map((contact) => {
            const isSelected = contact.id === selectedContactId;
            return (
              <div
                key={contact.id}
                onClick={() => setSelectedContactId(contact.id)}
                className={`flex items-center gap-3 px-3 py-3 cursor-pointer transition-all backdrop-blur-[2px] ${
                  isSelected
                    ? 'bg-[#0c234d]/80 border-l-2 border-[#fbbf24] shadow-[inset_0_0_18px_rgba(56,189,248,0.2)]'
                    : 'bg-[#040d21]/45 hover:bg-[#091c40]/75'
                }`}
              >
                {/* Avatar with potential story ring */}
                <div className="relative shrink-0">
                  {contact.id === 'eta-ai' ? (
                    <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#fbbf24] via-[#38bdf8] to-[#00e676] animate-pulse shadow-[0_0_10px_rgba(250,204,21,0.45)]">
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#040c1f] flex items-center justify-center p-1">
                        <img
                          src={contact.avatar}
                          alt={contact.name}
                          className="w-full h-full object-contain filter drop-shadow-[0_0_4px_#fbbf24]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-[#071530] border border-[#38bdf8]/40 shadow-[0_0_8px_rgba(56,189,248,0.18)]">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {contact.status === 'online' && (
                    <span
                      className={`absolute bottom-0 right-0 w-3 h-3 ${
                        contact.id === 'eta-ai'
                          ? 'bg-[#fbbf24] shadow-[0_0_6px_#fbbf24]'
                          : 'bg-[#00e676] shadow-[0_0_6px_#00e676]'
                      } border-2 border-[#040c1f] rounded-full`}
                    />
                  )}
                </div>

                {/* Contact info & snippet */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-medium text-white truncate">{contact.name}</span>
                    <span className="text-[11px] text-[#7dd3fc]/80 shrink-0 font-mono">
                      {contact.lastMessage.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1 text-xs text-[#bae6fd]/75 truncate">
                      {contact.lastMessage.isOutgoing && (
                        <CheckCheck className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                      )}
                      <span className="truncate">{contact.lastMessage.text}</span>
                    </div>
                    {contact.unreadCount ? (
                      <span className="shrink-0 bg-[#fbbf24] text-[#040c1f] text-[10px] font-bold px-1.5 py-0.2 rounded-full shadow-[0_0_8px_rgba(250,204,21,0.6)]">
                        {contact.unreadCount}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* RIGHT PANEL: Active Chat Window (full-width below 1024px when chat selected) */}
      <main
        className={`${
          selectedContact ? 'flex' : 'hidden lg:flex'
        } flex-1 min-w-0 flex-col h-full bg-[#0b141a] relative overflow-hidden`}
      >
        {selectedContact ? (
          <>
            {/* Top Chat Header */}
            <div className={`min-h-16 py-2 px-3 sm:px-4 ${selectedContact.id === 'eta-ai' ? 'bg-[#041a0d] border-b border-[#00ff66]/40' : 'bg-[#202c33] border-b border-[#222e35]'} flex flex-wrap items-center justify-between gap-2 z-10 shrink-0 min-w-0`}>
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setSelectedContactId(null)}
                  className="lg:hidden flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#111b21]/60 hover:bg-[#374248] text-[#e9edef] text-xs font-medium transition-colors shrink-0 border border-white/10"
                  title="Volver a la lista de chats"
                  aria-label="Atrás"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>
                {selectedContact.id === 'eta-ai' ? (
                  <div className="relative w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#00ff66] via-[#39ff14] to-[#00ffcc] animate-pulse shrink-0">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#031107] flex items-center justify-center p-1">
                      <img
                        src={selectedContact.avatar}
                        alt={selectedContact.name}
                        className="w-full h-full object-contain filter drop-shadow-[0_0_4px_#00ff66]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-[#111b21] shrink-0 border border-[#374248]">
                    <img
                      src={selectedContact.avatar}
                      alt={selectedContact.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[#e9edef] truncate flex items-center gap-1.5">
                    <span className="truncate">{selectedContact.name}</span>
                    {selectedContact.id === 'eta-ai' && (
                      <span className="text-[10px] bg-[#00ff66] text-[#031107] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider shrink-0">
                        Gameta/GIA
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-[#8696a0] truncate font-mono">
                    {selectedContact.id === 'eta-ai' ? (
                      <span className="text-[#39ff14] font-medium">★ Motor Activo · /imagine · /animate</span>
                    ) : selectedContact.status === 'online' ? (
                      <span className="text-[#00a884] font-medium">en línea</span>
                    ) : (
                      selectedContact.lastSeen || selectedContact.about
                    )}
                  </p>
                </div>
              </div>

              {/* Actions right */}
              <div className="flex items-center flex-wrap gap-1.5 text-[#aebac1] max-w-full min-w-0">
                {selectedContact.id === 'eta-ai' ? (
                  <>
                    <div className="hidden lg:flex items-center gap-1.5 mr-1">
                      <button
                        onClick={() => setInputText('/imagine ')}
                        className="px-2 py-1 bg-[#062412] hover:bg-[#00ff66]/20 text-[#39ff14] border border-[#00ff66]/30 rounded text-xs font-mono transition-colors"
                      >
                        /imagine
                      </button>
                      <button
                        onClick={() => setInputText('/animate ')}
                        className="px-2 py-1 bg-[#062412] hover:bg-[#00ff66]/20 text-[#00ffcc] border border-[#00ff66]/30 rounded text-xs font-mono transition-colors"
                      >
                        /animate
                      </button>
                    </div>

                    <button
                      onClick={() => setUseMatrixWallpaper(!useMatrixWallpaper)}
                      className={`px-2.5 py-1 text-xs font-mono rounded border transition-colors flex items-center gap-1 whitespace-nowrap ${
                        useMatrixWallpaper
                          ? 'bg-[#39ff14] text-[#031107] font-bold border-[#39ff14]'
                          : 'bg-[#062412] text-[#39ff14] border-[#00ff66]/40 hover:bg-[#09351a]'
                      }`}
                      title="Activar/Desactivar Fondo Matrix Neón"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Fondo Matrix</span>
                    </button>

                    <button
                      onClick={onOpenEtaAIEngine}
                      className="px-2.5 py-1 text-xs font-mono bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] font-bold rounded flex items-center gap-1 shadow-sm transition-colors border border-[#00ff66]/30 whitespace-nowrap"
                      title="Abrir Pantalla Completa Gameta/GIA · Minomus✹"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Minomus✹</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setCallActive({ type: 'video', open: true })}
                      className="p-2 rounded-full hover:bg-[#374248] hover:text-white transition-colors"
                      title="Videollamada"
                    >
                      <Video className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCallActive({ type: 'voice', open: true })}
                      className="p-2 rounded-full hover:bg-[#374248] hover:text-white transition-colors"
                      title="Llamada de voz"
                    >
                      <Phone className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Chat Messages Area with Neon Blue Matrix ∅ & 1 background and WhatsApp logo watermark */}
            <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden p-4 md:p-6 space-y-3 relative bg-[#020812]">
              <MatrixBlueChatCanvas showLogo={true} />

              {/* Security notice banner - darker as in screenshot */}
              <div className="relative z-10 flex items-center justify-center my-2">
                <div className="bg-[#111b21]/90 border border-[#222e35] px-4 sm:px-6 py-2.5 rounded-lg text-[11px] text-[#ffd279] flex items-center gap-3 max-w-lg text-center shadow-lg backdrop-blur-md">
                  <Shield className="w-4 h-4 shrink-0 text-[#ffd279]" />
                  <span>
                    {selectedContact.id === 'eta-ai'
                      ? 'Los mensajes generados con Gameta/GIA · Minomus✹ utilizan inteligencia privada cifrada en Sistemobile DC.'
                      : 'Los mensajes y las llamadas están cifrados de extremo a extremo.'}
                  </span>
                </div>
              </div>

              {/* Message bubbles container */}
              <div className="relative z-10 space-y-3 min-w-0">

              {/* Message bubbles */}
              {currentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex min-w-0 ${msg.isOutgoing ? 'justify-end' : 'justify-start'} group`}
                >
                  <div
                    className={`relative max-w-[85%] md:max-w-[75%] min-w-0 rounded-xl px-3.5 py-2 text-sm shadow-xs ${
                      msg.isOutgoing
                        ? 'bg-[#005c4b] text-[#e9edef] rounded-tr-xs'
                        : 'bg-[#202c33] text-[#e9edef] rounded-tl-xs'
                    }`}
                    style={{ overflowWrap: 'break-word', wordBreak: 'normal' }}
                  >
                    {/* Code snippet message type */}
                    {msg.type === 'code' && msg.codeSnippet ? (
                      <div className="my-1 min-w-0 max-w-full">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#8696a0] pb-1 border-b border-white/10 mb-1.5">
                          <span className="font-mono text-[#00a884] truncate">
                            Sistemobile DC: {msg.codeSnippet.language}
                          </span>
                          <button
                            onClick={() => handleCopyCode(msg.codeSnippet!.code)}
                            className="flex items-center gap-1 hover:text-white transition-colors shrink-0"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{copiedCode === msg.codeSnippet.code ? 'Copiado' : 'Copiar'}</span>
                          </button>
                        </div>
                        <pre className="bg-[#0b141a] p-2.5 rounded-lg font-mono text-xs text-[#aebac1] overflow-x-auto max-w-full border border-[#374248]">
                          <code>{msg.codeSnippet.code}</code>
                        </pre>
                      </div>
                    ) : null}

                    {/* Image message type (generated by Gameta/GIA or user) */}
                    {msg.type === 'image' && msg.mediaUrl ? (
                      <div className="my-2 rounded-xl overflow-hidden border border-[#00ff66]/40 shadow-xl bg-black/40">
                        <img
                          src={msg.mediaUrl}
                          alt="Generado por Gameta/GIA · Minomus✹"
                          className="w-full max-h-72 object-cover"
                        />
                        <div className="p-2.5 bg-[#03150a] flex flex-wrap items-center justify-between gap-2 text-xs font-mono border-t border-[#00ff66]/20">
                          <span className="text-[#39ff14] flex items-center gap-1.5 font-bold">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Gameta/GIA · Minomus✹</span>
                          </span>
                          <button
                            onClick={() => {
                              setInputText('/animate esta escena de la matriz');
                            }}
                            className="px-3 py-1 rounded bg-[#00ff66] hover:bg-[#00ff66]/90 text-[#031107] font-bold flex items-center gap-1.5 transition-colors shadow-md"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Anima</span>
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {/* Voice note message type */}
                    {(msg.type === 'voice' || msg.voiceDuration) && (
                      <div className="my-1.5 p-2 rounded-xl bg-black/25 border border-white/10 min-w-[220px] max-w-full">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handlePlayVoiceNote(msg.id, msg.text)}
                            className="w-9 h-9 rounded-full bg-[#00a884] hover:bg-[#00a884]/90 text-white flex items-center justify-center shrink-0 shadow transition-transform active:scale-95 cursor-pointer"
                            title="Reproducir nota de voz"
                          >
                            {playingVoiceId === msg.id ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-0.5 h-6">
                              {[8, 14, 20, 12, 24, 16, 10, 22, 26, 14, 18, 12, 20, 10, 16].map((h, idx) => {
                                const isPlayed = playingVoiceId === msg.id && (idx / 15) * 100 <= voiceProgress;
                                return (
                                  <span
                                    key={idx}
                                    style={{ height: `${h}px` }}
                                    className={`w-1 rounded-full transition-colors ${
                                      isPlayed ? 'bg-[#53bdeb]' : 'bg-[#8696a0]'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-[#8696a0] font-mono">
                              <span>{msg.voiceDuration || '0:14'}</span>
                              {playingVoiceId === msg.id && (
                                <span className="text-[#53bdeb] animate-pulse">Reproduciendo...</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Standard text - safe lightweight Markdown rendering for META AI and chat messages */}
                    <SafeMarkdown text={msg.text} variant="whatsapp" className="text-[13px]" />

                    {/* Voice listen button for AI responses */}
                    {!msg.isOutgoing && selectedContact.id === 'eta-ai' && (
                      <div className="mt-1 pt-1 border-t border-white/10 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handlePlayVoiceNote(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-[#39ff14] hover:underline cursor-pointer"
                          title="Escuchar respuesta por voz"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Escuchar respuesta</span>
                        </button>
                      </div>
                    )}

                    {/* Meta info: time and status */}
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#8696a0]">
                      <span className="font-mono">{msg.timestamp}</span>
                      {msg.isOutgoing && (
                        <span>
                          {msg.status === 'read' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" />
                          ) : msg.status === 'delivered' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-[#8696a0]" />
                          ) : (
                            <Check className="w-3.5 h-3.5 text-[#8696a0]" />
                          )}
                        </span>
                      )}
                    </div>

                    {/* Reactions */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="absolute -bottom-2.5 right-2 bg-[#202c33] border border-[#374248] rounded-full px-1.5 py-0.5 text-xs flex items-center gap-1 shadow-sm">
                        {msg.reactions.map((r, i) => (
                          <span key={i}>
                            {r.emoji} {r.count > 1 ? r.count : ''}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Attachments drawer */}
            {showAttachMenu && (
              <div className="absolute bottom-20 left-12 z-30 bg-[#202c33] rounded-2xl p-3 shadow-2xl border border-[#374248] flex flex-col gap-2">
                <button
                  onClick={() => {
                    setInputText('Compartiendo captura de pantalla de Buscador de Código Sistemobile');
                    setShowAttachMenu(false);
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#2a3942] text-xs text-[#e9edef] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
                    <Image className="w-4 h-4" />
                  </div>
                  <span>Fotos y videos</span>
                </button>
                <button
                  onClick={() => {
                    setInputText('Archivo adjunto: SistemobileRouter.java (Sistemobile DC)');
                    setShowAttachMenu(false);
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#2a3942] text-xs text-[#e9edef] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                  <span>Documento</span>
                </button>
                <button
                  onClick={() => {
                    setShowAttachMenu(false);
                    setShowDirectModal(true);
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#2a3942] text-xs text-[#e9edef] transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[#00a884]/20 text-[#00a884] flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <span>Generar Enlace wa.me</span>
                </button>
              </div>
            )}

            {/* Quick emoji drawer */}
            {showEmojiPicker && (
              <div className="absolute bottom-20 left-4 z-30 bg-[#202c33] rounded-xl p-2.5 shadow-2xl border border-[#374248] flex items-center gap-2">
                {['👍', '❤️', '😂', '😮', '😢', '🙏', '🚀', '🔥', '💻'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      setInputText((prev) => prev + emoji);
                      setShowEmojiPicker(false);
                    }}
                    className="p-1.5 hover:bg-[#374248] rounded-lg text-lg transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {/* 4 3D Voice Buttons when chatting with AI */}
            {selectedContact.id === 'eta-ai' && (
              <div className="px-3 pt-2 pb-1 bg-[#0b141a] border-t border-[#222e35] shrink-0">
                <VoiceLiveAIButtons
                  compact={true}
                  onSendVoicePrompt={(spokenText) => {
                    onSendMessage(selectedContact.id, spokenText, true);
                  }}
                />
              </div>
            )}

            {/* Error notice if microphone access is denied or not supported */}
            {voiceErrorNotice && (
              <div className="px-3 py-2 bg-[#2b0c10] border-t border-red-500/40 text-xs flex items-start justify-between gap-2 shrink-0">
                <div className="flex items-start gap-2 text-red-200 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-semibold text-white">Micrófono no disponible:</p>
                    <p className="text-[11px] text-red-200/90">{voiceErrorNotice}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setVoiceErrorNotice(null);
                          if (selectedContactId) {
                            onSendMessage(selectedContactId, 'Hola Gameta/GIA, ¿cómo estás hoy?', true);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-[#111b21] hover:bg-[#202c33] text-[11px] font-mono text-[#39ff14] border border-[#39ff14]/30 cursor-pointer"
                      >
                        🎙️ Preguntar por voz: &ldquo;Hola Gameta/GIA&rdquo;
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVoiceErrorNotice(null);
                          if (selectedContactId) {
                            onSendMessage(selectedContactId, 'Explica cómo funciona SistemobileRouter en Sistemobile DC', true);
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-[#111b21] hover:bg-[#202c33] text-[11px] font-mono text-[#38bdf8] border border-[#38bdf8]/30 cursor-pointer"
                      >
                        🎙️ Preguntar por voz: &ldquo;SistemobileRouter&rdquo;
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVoiceErrorNotice(null)}
                  className="text-red-400 hover:text-white text-xs shrink-0 p-1 cursor-pointer"
                  title="Cerrar aviso"
                >
                  ✕
                </button>
              </div>
            )}

            {/* If currently recording voice, render the live voice recording bar */}
            {isRecordingVoice ? (
              <div className="h-16 px-3 sm:px-4 bg-[#182229] border-t border-[#39ff14]/50 flex items-center justify-between gap-3 shrink-0 min-w-0 shadow-[0_0_16px_rgba(57,255,20,0.15)]">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-8 h-8 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center shrink-0 animate-pulse">
                    <Mic className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#39ff14] tabular-nums shrink-0">
                    {formatVoiceSecs(recordingElapsed)}
                  </span>
                  {/* Dynamic waveform based on real mic volume */}
                  <div className="hidden sm:flex items-center gap-0.5 h-5 px-1.5 bg-[#0b141a] rounded">
                    {[8, 18, 30, 20, 10, 26, 14, 22].map((h, i) => {
                      const scaledH = Math.max(4, Math.min(20, (h * (recordingVolume + 20)) / 60));
                      return (
                        <span
                          key={i}
                          style={{ height: `${scaledH}px` }}
                          className="w-0.5 bg-[#39ff14] rounded-full transition-all duration-75"
                        />
                      );
                    })}
                  </div>
                  <p className="text-xs font-mono text-white truncate flex-1 min-w-0">
                    {recordingTranscript ? `"${recordingTranscript}"` : 'Escuchando en tiempo real en español (es-MX)...'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleCancelVoiceRecording}
                    className="p-2 rounded-full hover:bg-[#202c33] text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                    title="Cancelar grabación"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishAndSendVoice}
                    className="p-2.5 bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] rounded-full transition-colors shadow-sm cursor-pointer"
                    title="Detener y enviar mensaje de voz"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Bottom Message Input Bar */
              <form
                onSubmit={handleSend}
                className="h-16 px-3 sm:px-4 bg-[#202c33] flex items-center gap-2 border-t border-[#222e35] shrink-0 min-w-0"
              >
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`p-2 rounded-full hover:bg-[#374248] transition-colors shrink-0 ${
                    showEmojiPicker ? 'text-[#00a884]' : 'text-[#8696a0]'
                  }`}
                  title="Emojis"
                >
                  <Smile className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowAttachMenu(!showAttachMenu)}
                  className={`p-2 rounded-full hover:bg-[#374248] transition-colors shrink-0 ${
                    showAttachMenu ? 'text-[#00a884]' : 'text-[#8696a0]'
                  }`}
                  title="Adjuntar"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Escribe un mensaje aquí..."
                  className="flex-1 min-w-0 bg-[#2a3942] border border-transparent focus:border-[#00a884]/40 rounded-lg px-4 py-2 text-sm text-[#e9edef] placeholder-[#8696a0] focus:outline-none"
                />

                {inputText.trim() ? (
                  <button
                    type="submit"
                    className="p-2.5 bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] rounded-full transition-colors shadow-sm cursor-pointer"
                    title="Enviar"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartVoiceRecording}
                    className="p-2.5 rounded-full hover:bg-[#374248] text-[#39ff14] hover:text-white transition-colors cursor-pointer"
                    title="Mensaje de voz en vivo (es-MX)"
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                )}
              </form>
            )}
          </>
        ) : (
          <div className="relative flex-1 flex flex-col items-center justify-center p-8 text-center text-[#bae6fd] bg-[#040c1f] overflow-hidden">
            <img
              src="/assets/aistudio/Screenshot_2026-12-13-04-35-08-69_40deb401b9ffe8e1df2f1cc5ba480b12_4958fa2c.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-35 saturate-150"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040c1f]/75 via-[#071636]/65 to-[#030917]/90" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(250,204,21,0.25),transparent_55%)]" />
            <div className="relative z-10 flex flex-col items-center p-6 rounded-2xl bg-[#06122b]/75 backdrop-blur-md border border-[#38bdf8]/40 shadow-[0_0_32px_rgba(56,189,248,0.25)] max-w-sm">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#fbbf24] shadow-[0_0_24px_rgba(250,204,21,0.5)] mb-4">
                <img
                  src="/assets/aistudio/Screenshot_2026-12-13-04-35-08-69_40deb401b9ffe8e1df2f1cc5ba480b12_4958fa2c.jpg"
                  alt="wwsmobile sxcaner"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-lg font-bold text-white drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]">
                wwsmobile sxcaner
              </h3>
              <p className="text-xs text-[#bae6fd]/85 mt-1.5 leading-relaxed">
                Envía y recibe mensajes con estilo neón azul y dorado, sin necesidad de mantener el teléfono conectado.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <DirectChatModal
        isOpen={showDirectModal}
        onClose={() => setShowDirectModal(false)}
        onStartChat={(name, phone, initialMsg) => {
          const newContact: Contact = {
            id: `direct-${Date.now()}`,
            name,
            phone,
            avatar: '/src/assets/images/avatar_carlos_1794140295791.jpg',
            status: 'online',
            about: 'Chat iniciado vía wa.me Click-to-Chat',
            unreadCount: 0,
            lastMessage: {
              text: initialMsg || 'Chat iniciado',
              timestamp: 'Ahora',
              isOutgoing: true,
              status: 'sent',
            },
          };
          onAddContact(newContact);
          setSelectedContactId(newContact.id);
          if (initialMsg) {
            onSendMessage(newContact.id, initialMsg);
          }
        }}
        onTestIntent={(phone, text) => {
          const generatedUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(
            text
          )}`;
          onSwitchToIntentStudio(generatedUrl);
        }}
      />

      <AddAccountUserModal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onSelectUser={(acc) => {
          const existing = contacts.find(
            (c) =>
              c.phone.toLowerCase() === acc.fullHandle.toLowerCase() ||
              c.id === `wsx-${acc.username}`
          );
          if (existing) {
            setSelectedContactId(existing.id);
            return;
          }
          const newContact: Contact = {
            id: `wsx-${acc.username}`,
            name: `${acc.displayName} (${acc.fullHandle})`,
            phone: acc.fullHandle,
            avatar: acc.avatar,
            status: 'online',
            about: `Cuenta wwsmobile sxcaner: ${acc.fullHandle}`,
            unreadCount: 0,
            lastMessage: {
              text: `Conectado con ${acc.fullHandle}`,
              timestamp: 'Ahora',
              isOutgoing: true,
              status: 'read',
            },
          };
          onAddContact(newContact);
          setSelectedContactId(newContact.id);
        }}
      />

      <StatusViewerModal
        isOpen={showStatusModal}
        stories={stories}
        initialIndex={selectedStoryIndex}
        onClose={() => setShowStatusModal(false)}
        onReply={(name, text) => {
          const targetId = selectedContactId || contacts[0]?.id;
          if (targetId) {
            onSendMessage(targetId, `Reacción al estado de ${name}: ${text}`);
          }
        }}
      />

      <CallModal
        contactName={selectedContact?.name || 'Contacto'}
        contactAvatar={selectedContact?.avatar || ''}
        callType={callActive.type}
        isOpen={callActive.open}
        onClose={() => setCallActive({ ...callActive, open: false })}
      />
    </div>
  );
};
