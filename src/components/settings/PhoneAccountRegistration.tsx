import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  Sparkles,
  Mail,
} from 'lucide-react';
import {
  ACCOUNT_SUFFIX,
  COUNTRY_DIAL_CODES,
  validateWsxUsername,
} from '../../utils/accountValidation';

interface PhoneAccountRegistrationProps {
  currentHandle?: string;
  currentPhone?: string;
  userName: string;
  userAvatar: string;
  onAccountCreated: (account: {
    username: string;
    fullHandle: string;
    phone: string;
  }) => void;
}

export const PhoneAccountRegistration: React.FC<PhoneAccountRegistrationProps> = ({
  currentHandle,
  currentPhone,
  userName,
  userAvatar,
  onAccountCreated,
}) => {
  const [step, setStep] = useState<'phone' | 'otp' | 'username' | 'done'>(
    currentHandle ? 'done' : 'phone'
  );
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_DIAL_CODES[0]); // +52 🇲🇽
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedDemoOtp, setGeneratedDemoOtp] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmationMsg, setConfirmationMsg] = useState<string>('');
  const [copiedHandle, setCopiedHandle] = useState(false);

  const fullPhone = `${selectedCountry.code}${phoneNumber.replace(/\D/g, '')}`;
  const validation = validateWsxUsername(usernameInput);

  // Check username availability whenever valid format changes
  useEffect(() => {
    if (step !== 'username') return;
    if (!validation.isValidFormat) {
      setIsUsernameAvailable(null);
      return;
    }

    let cancelled = false;
    setIsCheckingAvailability(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/accounts/check?username=${encodeURIComponent(usernameInput)}`);
        const data = await res.json();
        if (!cancelled) {
          setIsUsernameAvailable(Boolean(data.available));
        }
      } catch {
        if (!cancelled) {
          setIsUsernameAvailable(true);
        }
      } finally {
        if (!cancelled) setIsCheckingAvailability(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [usernameInput, validation.isValidFormat, step]);

  const isGreenBox =
    validation.isValidFormat && isUsernameAvailable === true && !isCheckingAvailability;

  const handleRequestOtp = async () => {
    setErrorMsg(null);
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.length < 7) {
      setErrorMsg('Ingresa un número de celular válido después del código de país.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/accounts/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo enviar el código.');
        return;
      }
      setGeneratedDemoOtp(data.demoCode || '');
      setOtpInput('');
      setStep('otp');
    } catch {
      const localCode = String(Math.floor(1000 + Math.random() * 9000));
      setGeneratedDemoOtp(localCode);
      setOtpInput('');
      setStep('otp');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMsg(null);
    const cleanOtp = otpInput.replace(/\D/g, '');
    if (cleanOtp.length !== 4) {
      setErrorMsg('Ingresa los 4 dígitos del código de verificación.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/accounts/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: fullPhone, code: cleanOtp }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setErrorMsg(data.error || 'Los 4 dígitos no coinciden.');
        return;
      }
      setStep('username');
    } catch {
      if (cleanOtp === generatedDemoOtp) {
        setStep('username');
      } else {
        setErrorMsg('Los 4 dígitos no coinciden.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAccount = async () => {
    if (!isGreenBox) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/accounts/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: fullPhone,
          username: usernameInput,
          displayName: userName,
          avatar: userAvatar,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo crear la cuenta.');
        if (res.status === 409) setIsUsernameAvailable(false);
        return;
      }

      const fullHandle = data.account?.fullHandle || `${usernameInput}${ACCOUNT_SUFFIX}`;
      setConfirmationMsg(
        data.confirmationMessage ||
          `Tu cuenta wwsmobile sxcaner fue registrada. Tu nombre de usuario para que tus amigos te busquen es: ${fullHandle}`
      );
      onAccountCreated({
        username: usernameInput,
        fullHandle,
        phone: fullPhone,
      });
      setStep('done');
    } catch {
      const fullHandle = `${usernameInput}${ACCOUNT_SUFFIX}`;
      setConfirmationMsg(
        `Tu cuenta wwsmobile sxcaner fue registrada. Tu nombre de usuario para que tus amigos te busquen es: ${fullHandle}`
      );
      onAccountCreated({
        username: usernameInput,
        fullHandle,
        phone: fullPhone,
      });
      setStep('done');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3 pt-3 border-t border-[#222e35]">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-semibold text-[#39ff14] flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Registro de número y cuenta wwsmobile sxcaner</span>
        </div>
        {step !== 'phone' && step !== 'done' && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setStep('phone');
            }}
            className="text-[10px] text-[#8696a0] hover:text-white underline cursor-pointer"
          >
            Cambiar número
          </button>
        )}
      </div>

      {/* STEP 1: Country Dial Code + Phone Number */}
      {step === 'phone' && (
        <div className="space-y-3 bg-[#0c1317] border border-[#2a3942] rounded-xl p-3.5">
          <label className="block text-[11px] text-[#8696a0]">
            Registrar número de celular (solo se usa para validar tu cuenta)
          </label>

          <div className="flex items-stretch gap-2 relative">
            {/* Country flag + dial code button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCountryDropdownOpen((prev) => !prev)}
                className="h-full flex items-center gap-1.5 px-2.5 py-2 bg-[#182229] hover:bg-[#202c33] border border-[#2a3942] rounded-lg text-xs font-mono text-white whitespace-nowrap cursor-pointer"
                title="Seleccionar país"
              >
                <span className="text-base leading-none">{selectedCountry.flag}</span>
                <span>{selectedCountry.code}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#8696a0]" />
              </button>

              {countryDropdownOpen && (
                <div className="absolute left-0 top-11 w-56 max-h-52 overflow-y-auto bg-[#182229] border border-[#2a3942] rounded-xl shadow-2xl z-30 py-1">
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <button
                      key={`${c.code}-${c.name}`}
                      type="button"
                      onClick={() => {
                        setSelectedCountry(c);
                        setCountryDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-xs hover:bg-[#2a3942] transition-colors cursor-pointer ${
                        selectedCountry.code === c.code ? 'bg-[#00a884]/20 text-[#39ff14]' : 'text-[#e9edef]'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span>{c.flag}</span>
                        <span className="truncate">{c.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#8696a0]">{c.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Phone digits input */}
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d\s-]/g, ''))}
              placeholder="Ej. 5512345678"
              className="flex-1 min-w-0 bg-[#182229] border border-[#2a3942] rounded-lg px-3 py-2 text-xs font-mono text-[#e9edef] placeholder-[#8696a0]/60 focus:outline-none focus:border-[#00a884]"
            />
          </div>

          {errorMsg && (
            <div className="text-[11px] text-red-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRequestOtp}
            disabled={isSubmitting}
            className="w-full py-2 px-3 rounded-lg bg-[#00a884] hover:bg-[#00a884]/90 disabled:opacity-50 text-[#111b21] text-xs font-bold transition-colors cursor-pointer"
          >
            {isSubmitting ? 'Enviando código...' : 'Registro de número'}
          </button>
        </div>
      )}

      {/* STEP 2: 4-Digit Verification Code */}
      {step === 'otp' && (
        <div className="space-y-3 bg-[#0c1317] border border-[#2a3942] rounded-xl p-3.5">
          <div className="text-[11px] text-[#e9edef] leading-relaxed">
            Pon los <strong className="text-[#39ff14]">4 dígitos</strong> que llegaron a tu cuenta de{' '}
            <strong className="text-[#38bdf8]">wwsmobile sxcaner</strong> o a tu correo{' '}
            <a
              href="https://msn-digital.ai.studio/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00a884] underline inline-flex items-center gap-0.5 hover:text-[#39ff14]"
            >
              <span>MSN Correo Digital (https://msn-digital.ai.studio/)</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>{' '}
            o a tu bandeja de Sistemobile.
          </div>

          {generatedDemoOtp && (
            <div className="px-2.5 py-1.5 rounded-lg bg-[#052413] border border-[#00a884]/40 text-[11px] font-mono text-[#a7f3d0] flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#39ff14] shrink-0" />
                <span>Código generado ({selectedCountry.flag} {fullPhone}):</span>
              </span>
              <strong className="text-[#39ff14] tracking-widest text-xs">{generatedDemoOtp}</strong>
            </div>
          )}

          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="Ingresa los 4 dígitos"
            className="w-full bg-[#182229] border border-[#2a3942] rounded-lg px-3 py-2.5 text-center text-sm font-mono tracking-[0.4em] text-white placeholder-[#8696a0]/60 placeholder:tracking-normal focus:outline-none focus:border-[#39ff14]"
          />

          {errorMsg && (
            <div className="text-[11px] text-red-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#39ff14] hover:bg-[#39ff14]/90 disabled:opacity-50 text-[#020b05] text-xs font-bold transition-colors cursor-pointer"
            >
              <span>{isSubmitting ? 'Verificando...' : 'Siguiente'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Create WWSMobile SX Account Name (_wsx@smobile.ai) */}
      {step === 'username' && (
        <div className="space-y-3 bg-[#0c1317] border border-[#2a3942] rounded-xl p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-[#39ff14] font-mono bg-[#052413] px-2.5 py-1.5 rounded-lg border border-[#39ff14]/30">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Número celular registrado: {selectedCountry.flag} {fullPhone}</span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] text-[#e9edef] font-medium">
              Escribe tu nombre de cuenta wwsmobile sxcaner (ejemplo: <span className="font-mono text-[#39ff14]">scaner_wsx@smobile.ai</span>)
            </label>

            {/* Input bar contains ONLY the username; _wsx@smobile.ai stays outside in text */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="ejemplo: scaner"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={`flex-1 min-w-0 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-[#8696a0]/60 focus:outline-none border-2 transition-colors ${
                  isGreenBox
                    ? 'border-[#39ff14] bg-[#052413] ring-2 ring-[#39ff14]/25'
                    : 'border-red-500 bg-red-950/20 ring-2 ring-red-500/20'
                }`}
              />
              <span className="text-xs font-mono text-[#8696a0] shrink-0 select-all">
                {ACCOUNT_SUFFIX}
              </span>
            </div>

            {/* Live validation & availability feedback */}
            <div className="space-y-1 pt-1 text-[10px] font-mono">
              <div className={validation.hasNoSymbolsOrUppercase ? 'text-[#39ff14]' : 'text-red-400'}>
                {validation.hasNoSymbolsOrUppercase ? '✓' : '✕'} Solo letras minúsculas, sin símbolos ni signos
              </div>
              <div className={validation.hasMoreThanFiveLetters ? 'text-[#39ff14]' : 'text-red-400'}>
                {validation.hasMoreThanFiveLetters ? '✓' : '✕'} Más de 5 letras ({validation.letterCount}/6 mínimo)
              </div>
              <div className={validation.hasMaxTwoDigits ? 'text-[#39ff14]' : 'text-red-400'}>
                {validation.hasMaxTwoDigits ? '✓' : '✕'} Máximo 2 números ({validation.digitCount}/2)
              </div>
              {validation.isValidFormat && (
                <div
                  className={
                    isCheckingAvailability
                      ? 'text-amber-300'
                      : isUsernameAvailable
                      ? 'text-[#39ff14]'
                      : 'text-red-400'
                  }
                >
                  {isCheckingAvailability
                    ? '⏳ Verificando disponibilidad...'
                    : isUsernameAvailable
                    ? `✓ Disponible: ${usernameInput}${ACCOUNT_SUFFIX}`
                    : `✕ El nombre "${usernameInput}" ya existe, elige otro`}
                </div>
              )}
              {!validation.isValidFormat && validation.errorMessage && usernameInput.length > 0 && (
                <div className="text-red-400 pt-0.5">{validation.errorMessage}</div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="text-[11px] text-red-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleCreateAccount}
            disabled={!isGreenBox || isSubmitting}
            className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isGreenBox
                ? 'bg-[#39ff14] hover:bg-[#39ff14]/90 text-[#020b05] shadow-[0_0_12px_#39ff14]/30'
                : 'bg-[#202c33] text-[#8696a0] border border-red-500/40 cursor-not-allowed opacity-70'
            }`}
          >
            {isSubmitting ? 'Creando cuenta...' : 'Crear'}
          </button>
        </div>
      )}

      {/* STEP 4: Registered Account Confirmation */}
      {step === 'done' && (
        <div className="space-y-3 bg-[#052413]/70 border border-[#39ff14]/40 rounded-xl p-3.5">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#39ff14] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Cuenta wwsmobile sxcaner Activa</span>
                <Sparkles className="w-3.5 h-3.5 text-[#39ff14]" />
              </div>
              <div className="flex items-center gap-2 bg-[#0c1317] border border-[#39ff14]/30 rounded-lg px-2.5 py-1.5">
                <code className="text-xs font-mono text-[#39ff14] truncate flex-1">
                  {currentHandle}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    if (currentHandle) {
                      navigator.clipboard.writeText(currentHandle);
                      setCopiedHandle(true);
                      setTimeout(() => setCopiedHandle(false), 2000);
                    }
                  }}
                  className="p-1 rounded hover:bg-[#202c33] text-[#8696a0] hover:text-white cursor-pointer"
                  title="Copiar nombre de cuenta"
                >
                  {copiedHandle ? <Check className="w-3.5 h-3.5 text-[#39ff14]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              {currentPhone && (
                <div className="text-[10px] font-mono text-[#a7f3d0]/80">
                  Celular verificado (privado): {currentPhone}
                </div>
              )}
            </div>
          </div>

          <div className="text-[11px] text-[#d1fae5] leading-relaxed bg-[#0c1317]/70 border border-[#00ff66]/20 rounded-lg p-2.5">
            {confirmationMsg ||
              `Mensaje de registro enviado a wwsmobile sxcaner, MSN Correo Digital (https://msn-digital.ai.studio/) y Sistemobile DC: tus amigos ya pueden agregarte buscando tu cuenta ${currentHandle} sin usar tu número de celular.`}
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setStep('phone');
            }}
            className="text-[11px] text-[#8696a0] hover:text-white underline cursor-pointer"
          >
            Registrar otro número o cambiar cuenta
          </button>
        </div>
      )}
    </div>
  );
};
