/** The business number with its country code, digits only, as wa.me requires. */
const WHATSAPP_NUMBER = "923354445551";

/** Without a message, the chat opens empty for the client to start. */
export function whatsappLink(message?: string) {
  const link = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${link}?text=${encodeURIComponent(message)}` : link;
}
