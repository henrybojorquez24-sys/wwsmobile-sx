/**
 * wwsmobile sxcaner - Helper para enlaces directos wa.me
 */

export interface RegisteredContactPhone {
  id: string;
  name: string;
  phone: string;
  cleanPhone: string;
}

export const REGISTERED_CONTACT_PHONES: RegisteredContactPhone[] = [
  { id: 'sofia', name: 'Sofía Valenzuela', phone: '+34 612 345 678', cleanPhone: '34612345678' },
  { id: 'carlos', name: 'Carlos Méndez', phone: '+34 678 901 234', cleanPhone: '34678901234' },
  { id: 'marcos', name: 'Marcos Rivera', phone: '+52 55 1234 5678', cleanPhone: '525512345678' },
  { id: 'lucia', name: 'Lucía Tanaka', phone: '+1 415 890 1234', cleanPhone: '14158901234' },
  { id: 'sistemobile-team', name: 'Comunidad Sistemobile DC · SXcaner', phone: '+1 650 555 0199', cleanPhone: '16505550199' },
  { id: 'service', name: 'Servicio wwsmobile sxcaner', phone: '+52 55 1234 5678', cleanPhone: '525512345678' },
];

/**
 * Resolves and sanitizes a phone number using registered contacts.
 */
export function cleanPhoneNumber(phone?: string, contactIdOrName?: string): string {
  if (phone) {
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length >= 8 && !digitsOnly.includes('X')) {
      return digitsOnly;
    }
  }

  if (contactIdOrName) {
    const key = contactIdOrName.toLowerCase();
    const found = REGISTERED_CONTACT_PHONES.find(
      (c) => key.includes(c.id) || key.includes(c.name.toLowerCase().split(' ')[0])
    );
    if (found) return found.cleanPhone;
  }

  // Default to Marcos Rivera / Servicio directo wwsmobile sxcaner
  return '525512345678';
}

/**
 * Returns a valid wa.me URL for a given contact or phone number.
 */
export function getWaMeUrl(
  phone?: string,
  mensaje?: string,
  contactIdOrName?: string
): string {
  const clean = cleanPhoneNumber(phone, contactIdOrName);
  const textParam = mensaje ? `?text=${encodeURIComponent(mensaje)}` : '';
  return `https://wa.me/${clean}${textParam}`;
}

/**
 * Opens direct wa.me link with a prefilled message using real registered contacts.
 */
export function abrirWhatsApp(
  telefono: string = '525512345678',
  mensaje: string = '¡Hola! Te contacto desde wwsmobile sxcaner.',
  contactIdOrName?: string
) {
  const url = getWaMeUrl(telefono, mensaje, contactIdOrName);
  window.location.href = url;
}
