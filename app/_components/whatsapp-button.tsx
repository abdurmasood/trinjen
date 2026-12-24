import { whatsappLink } from "./whatsapp-link";
import "./whatsapp-button.css";

/** The hero's one call to action; opens a WhatsApp chat in a new tab. */
export function WhatsappButton() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-button"
      aria-label="Chat with us on WhatsApp"
    >
      <span>Chat with us</span>
      <span className="arrow">
        <svg width="17" height="17" viewBox="0 0 17 17" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
          <path d="M3 14 14 3M5 3h9v9" />
        </svg>
      </span>
    </a>
  );
}
