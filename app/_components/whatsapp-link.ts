/** The business number with its country code, digits only, as wa.me requires. */
const WHATSAPP_NUMBER = "923354445551";

const OPENING_MESSAGE = "Hello Trinjen, I would like to talk about a commission.";

export function whatsappLink(message = OPENING_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
