"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import posthog from "posthog-js";
import { whatsappLink } from "./whatsapp-link";
import "./chat-bar.css";

/** The homepage has its own chat and booking buttons, and legal pages need none. */
const SEGMENTS_WITH_CHAT = new Set(["manifesto", "pieces"]);

/** Keeps the WhatsApp chat within reach on phones. Hidden on larger screens. */
export function ChatBar() {
  const segment = useSelectedLayoutSegment();
  if (!segment || !SEGMENTS_WITH_CHAT.has(segment)) return null;

  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="chat-bar"
      aria-label="Chat with us on WhatsApp"
      onClick={() => posthog.capture("whatsapp_chat_clicked", { placement: "chat_bar" })}
    >
      Chat with us
    </a>
  );
}
