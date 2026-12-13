import React, { useState } from 'react';
import { X, Send, Copy, Check, QrCode, ExternalLink, ShieldCheck } from 'lucide-react';
import { abrirWhatsApp } from '../../utils/whatsapp';

interface DirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartChat: (name: string, phone: string, initialMessage?: string) => void;
  onTestIntent: (phone: string, text: string) => void;
}

export const DirectChatModal: React.FC<DirectChatModalProps> = ({
  isOpen,
  onClose,
  onStartChat,
  onTestIntent,
}) => {
  const [countryCode, setCountryCode] = useState('+34');
  const [phone, setPhone] = useState('612345678');
  const [message, setMessage] = useState('Hola! Te contacto a través de WWSMobile SX.');
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!isOpen) return null;

  const fullPhone = `${countryCode.replace('+', '')}${phone.replace(/\D/g, '')}`;
  const encodedMsg = encodeURIComponent(message);
  const waMeUrl = `https://wa.me/${fullPhone}?text=${encodedMsg}`;
  const whatsappSchemeUrl = `whatsapp://send?phone=${fullPhone}&text=${encodedMsg}`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunchInApp = () => {
    abrirWhatsApp(fullPhone, message);
    const formattedName = `Chat directo (${countryCode} ${phone})`;
    onStartChat(formattedName, `${countryCode} ${phone}`, message);
    onClose();
  };

  const handleRunIntentTest = () => {
    onTestIntent(`${countryCode} ${phone}`, message);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg bg-[#222e35] text-[#e9edef] rounded-xl shadow-2xl border border-[#374248] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#374248] bg-[#202c33]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#00a884]/20 flex items-center justify-center text-[#00a884]">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#e9edef]">WWSMobile SX Click-to-Chat</h3>
              <p className="text-xs text-[#8696a0]">Iniciar conversación sin guardar en contactos</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#8696a0] hover:text-[#e9edef] hover:bg-[#374248] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#8696a0] mb-1">
              Número de teléfono con código de país
            </label>
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="bg-[#111b21] border border-[#374248] rounded-lg px-3 py-2 text-sm text-[#e9edef] focus:outline-none focus:border-[#00a884]"
              >
                <option value="+34">🇪🇸 +34 (España)</option>
                <option value="+52">🇲🇽 +52 (México)</option>
                <option value="+1">🇺🇸 +1 (EE.UU. / Canadá)</option>
                <option value="+54">🇦🇷 +54 (Argentina)</option>
                <option value="+57">🇨🇴 +57 (Colombia)</option>
                <option value="+56">🇨🇱 +56 (Chile)</option>
                <option value="+51">🇵🇪 +51 (Perú)</option>
              </select>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="612345678"
                className="flex-1 bg-[#111b21] border border-[#374248] rounded-lg px-3 py-2 text-sm text-[#e9edef] placeholder-[#8696a0] focus:outline-none focus:border-[#00a884]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8696a0] mb-1">
              Mensaje predefinido (opcional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe el mensaje inicial..."
              className="w-full bg-[#111b21] border border-[#374248] rounded-lg px-3 py-2 text-sm text-[#e9edef] placeholder-[#8696a0] focus:outline-none focus:border-[#00a884] resize-none"
            />
          </div>

          {/* Generated URLs */}
          <div className="space-y-2 pt-2 border-t border-[#374248]/60">
            <div className="text-xs font-medium text-[#8696a0]">Enlace wa.me generado</div>
            <div className="flex items-center gap-2 bg-[#111b21] p-2.5 rounded-lg border border-[#374248]">
              <code className="text-xs text-[#00a884] font-mono flex-1 truncate">{waMeUrl}</code>
              <button
                onClick={() => handleCopy(waMeUrl)}
                className="p-1.5 rounded hover:bg-[#202c33] text-[#8696a0] hover:text-[#e9edef] transition-colors"
                title="Copiar enlace"
              >
                {copied ? <Check className="w-4 h-4 text-[#00a884]" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setShowQR(!showQR)}
                className="p-1.5 rounded hover:bg-[#202c33] text-[#8696a0] hover:text-[#e9edef] transition-colors"
                title="Ver código QR"
              >
                <QrCode className="w-4 h-4" />
              </button>
            </div>

            {showQR && (
              <div className="flex flex-col items-center justify-center p-4 bg-[#111b21] rounded-lg border border-[#374248]">
                <div className="p-3 bg-white rounded-lg">
                  {/* Styled clean QR simulator matrix */}
                  <div className="w-32 h-32 bg-slate-900 grid grid-cols-6 grid-rows-6 gap-1 p-2">
                    <div className="bg-white col-span-2 row-span-2" />
                    <div className="bg-transparent" />
                    <div className="bg-transparent" />
                    <div className="bg-white col-span-2 row-span-2" />
                    <div className="bg-transparent" />
                    <div className="bg-white" />
                    <div className="bg-white" />
                    <div className="bg-transparent" />
                    <div className="bg-white col-span-2 row-span-2" />
                    <div className="bg-transparent" />
                    <div className="bg-white" />
                    <div className="bg-white col-span-2" />
                  </div>
                </div>
                <p className="text-[11px] text-[#8696a0] mt-2">Escanea para iniciar chat directo en WWSMobile SX</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#202c33] border-t border-[#374248]">
          <button
            onClick={handleRunIntentTest}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#8696a0] hover:text-[#e9edef] bg-[#222e35] hover:bg-[#374248] rounded-lg border border-[#374248] transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#00a884]" />
            <span>Simular en Chromium IntentHandler</span>
          </button>

          <button
            onClick={handleLaunchInApp}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#111b21] bg-[#00a884] hover:bg-[#00a884]/90 rounded-lg transition-colors shadow-sm"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Abrir en WWSMobile SX</span>
          </button>
        </div>
      </div>
    </div>
  );
};
