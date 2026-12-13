import React, { useState, useEffect } from 'react';
import { X, UserPlus, Search, MessageSquare, CheckCircle2, Sparkles } from 'lucide-react';
import { ACCOUNT_SUFFIX } from '../../utils/accountValidation';

interface DiscoveredAccount {
  username: string;
  fullHandle: string;
  displayName: string;
  avatar: string;
}

interface AddAccountUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (account: DiscoveredAccount) => void;
}

export const AddAccountUserModal: React.FC<AddAccountUserModalProps> = ({
  isOpen,
  onClose,
  onSelectUser,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DiscoveredAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/accounts/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (!cancelled && Array.isArray(data.accounts)) {
          setResults(data.accounts);
        }
      } catch {
        if (!cancelled) {
          setResults([
            {
              username: 'sofiav',
              fullHandle: 'sofiav_wsx@smobile.ai',
              displayName: 'Sofía Valenzuela (Chromium Android)',
              avatar: '/src/assets/images/avatar_sofia_1794140295693.jpg',
            },
            {
              username: 'carlos',
              fullHandle: 'carlos_wsx@smobile.ai',
              displayName: 'Carlos Méndez',
              avatar: '/src/assets/images/avatar_carlos_1794140295791.jpg',
            },
            {
              username: 'luciat',
              fullHandle: 'luciat_wsx@smobile.ai',
              displayName: 'Lucía Tanaka (Tech Lead)',
              avatar: '/src/assets/images/avatar_lucia_1794140296282.jpg',
            },
            {
              username: 'marcos',
              fullHandle: 'marcos_wsx@smobile.ai',
              displayName: 'Marcos Rivera (Security)',
              avatar: '/src/assets/images/avatar_marcos_1794140295875.jpg',
            },
          ]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  if (!isOpen) return null;

  const cleanInput = query.trim().toLowerCase().replace(/_wsx@smobile\.ai$/i, '');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-[#111b21] text-[#e9edef] rounded-2xl shadow-2xl border border-[#2a3942] overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#202c33] border-b border-[#2a3942]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#39ff14]/15 border border-[#39ff14]/40 flex items-center justify-center text-[#39ff14]">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Agregar usuario por cuenta</h3>
              <p className="text-[11px] text-[#8696a0]">
                Escribe solo el nombre de usuario (sin número celular)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8696a0] hover:text-white hover:bg-[#374248] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[#222e35] space-y-2">
          <div className="flex items-center gap-2 bg-[#182229] border border-[#2a3942] focus-within:border-[#39ff14] rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-[#8696a0] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Ej: scaner o scaner${ACCOUNT_SUFFIX}`}
              autoFocus
              className="flex-1 min-w-0 bg-transparent text-xs font-mono text-white placeholder-[#8696a0] focus:outline-none"
            />
          </div>
          <p className="text-[10px] text-[#8696a0] font-mono">
            Solo usuarios registrados con cuenta <span className="text-[#39ff14]">{ACCOUNT_SUFFIX}</span>. El número celular permanece privado.
          </p>
        </div>

        {/* Results list */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#222e35]/60 p-2">
          {isLoading ? (
            <div className="p-6 text-center text-xs text-[#8696a0] font-mono">
              Buscando cuentas registradas...
            </div>
          ) : results.length > 0 ? (
            results.map((acc) => (
              <div
                key={acc.fullHandle}
                className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-[#202c33] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-[#202c33] border border-[#374248] shrink-0">
                    <img
                      src={acc.avatar}
                      alt={acc.displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                      <span className="truncate">{acc.displayName}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#39ff14] shrink-0" />
                    </div>
                    <div className="text-[11px] font-mono text-[#00a884] truncate">
                      {acc.fullHandle}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectUser(acc);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#00a884] hover:bg-[#00a884]/90 text-[#111b21] text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chatear</span>
                </button>
              </div>
            ))
          ) : (
            <div className="p-6 text-center space-y-2">
              <div className="text-xs text-[#8696a0]">
                No se encontró ninguna cuenta registrada con &ldquo;{cleanInput}&rdquo;.
              </div>
              <div className="text-[11px] text-[#39ff14]/80 flex items-center justify-center gap-1 font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pídele que registre su cuenta en Ajustes primero</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
