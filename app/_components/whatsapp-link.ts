/**
 * The business number with its country code, digits only.
 * TODO: add before launch. Without it, WhatsApp asks the visitor who to message.
 */
const WHATSAPP_NUMBER = "";

const OPENING_MESSAGE = "Hello Trinjen, I would like to talk about a commission.";

export function whatsappLink(message = OPENING_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
