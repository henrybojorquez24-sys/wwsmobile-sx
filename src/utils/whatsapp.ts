/**
 * Opens WhatsApp with a prefilled message.
 * @param telefono The phone number in international format (e.g., 521XXXXXXXXXX)
 * @param mensaje The message to prefill.
 */
export function abrirWhatsApp(telefono: string = "521XXXXXXXXXX", mensaje: string = "¡Hola! Me interesa su servicio.") {
    const encodedMensaje = encodeURIComponent(mensaje);
    window.location.href = `https://wa.me/${telefono}?text=${encodedMensaje}`;
}
