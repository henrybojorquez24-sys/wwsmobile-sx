export const ACCOUNT_SUFFIX = '_wsx@smobile.ai';

export interface UsernameValidationResult {
  isValidFormat: boolean;
  hasOnlyLowercaseAndDigits: boolean;
  hasMoreThanFiveLetters: boolean;
  hasMaxTwoDigits: boolean;
  hasNoSymbolsOrUppercase: boolean;
  letterCount: number;
  digitCount: number;
  errorMessage?: string;
}

export function validateWsxUsername(raw: string): UsernameValidationResult {
  const hasNoSymbolsOrUppercase = raw.length > 0 && /^[a-z0-9]+$/.test(raw);
  const letterMatches = raw.match(/[a-z]/g) || [];
  const digitMatches = raw.match(/[0-9]/g) || [];
  const letterCount = letterMatches.length;
  const digitCount = digitMatches.length;

  const hasOnlyLowercaseAndDigits = raw.length > 0 && /^[a-z0-9]+$/.test(raw);
  const hasMoreThanFiveLetters = letterCount > 5;
  const hasMaxTwoDigits = digitCount <= 2;

  let errorMessage: string | undefined;
  if (!raw) {
    errorMessage = 'Escribe el nombre de tu cuenta (más de 5 letras minúsculas).';
  } else if (/[A-Z]/.test(raw)) {
    errorMessage = 'El nombre debe escribirse solo en minúsculas.';
  } else if (/[^a-z0-9]/.test(raw)) {
    errorMessage = 'No se permiten símbolos, espacios ni signos.';
  } else if (!hasMoreThanFiveLetters) {
    errorMessage = `Debe tener más de 5 letras minúsculas (actual: ${letterCount}/6 mínimo).`;
  } else if (!hasMaxTwoDigits) {
    errorMessage = `Solo puedes poner hasta 2 números máximo (actual: ${digitCount}).`;
  }

  const isValidFormat =
    hasOnlyLowercaseAndDigits && hasMoreThanFiveLetters && hasMaxTwoDigits;

  return {
    isValidFormat,
    hasOnlyLowercaseAndDigits,
    hasMoreThanFiveLetters,
    hasMaxTwoDigits,
    hasNoSymbolsOrUppercase,
    letterCount,
    digitCount,
    errorMessage,
  };
}

export const COUNTRY_DIAL_CODES = [
  { code: '+52', flag: '🇲🇽', name: 'México' },
  { code: '+34', flag: '🇪🇸', name: 'España' },
  { code: '+1', flag: '🇺🇸', name: 'EE.UU. / Canadá' },
  { code: '+54', flag: '🇦🇷', name: 'Argentina' },
  { code: '+57', flag: '🇨🇴', name: 'Colombia' },
  { code: '+56', flag: '🇨🇱', name: 'Chile' },
  { code: '+51', flag: '🇵🇪', name: 'Perú' },
  { code: '+58', flag: '🇻🇪', name: 'Venezuela' },
  { code: '+593', flag: '🇪🇨', name: 'Ecuador' },
  { code: '+502', flag: '🇬🇹', name: 'Guatemala' },
  { code: '+503', flag: '🇸🇻', name: 'El Salvador' },
  { code: '+504', flag: '🇭🇳', name: 'Honduras' },
  { code: '+505', flag: '🇳🇮', name: 'Nicaragua' },
  { code: '+506', flag: '🇨🇷', name: 'Costa Rica' },
  { code: '+507', flag: '🇵🇦', name: 'Panamá' },
  { code: '+591', flag: '🇧🇴', name: 'Bolivia' },
  { code: '+595', flag: '🇵🇾', name: 'Paraguay' },
  { code: '+598', flag: '🇺🇾', name: 'Uruguay' },
  { code: '+1809', flag: '🇩🇴', name: 'Rep. Dominicana' },
  { code: '+55', flag: '🇧🇷', name: 'Brasil' },
];
