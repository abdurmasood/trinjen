import { expect, test } from "bun:test";
import { whatsappLink } from "./whatsapp-link";

test("the WhatsApp link carries the message", () => {
  const link = new URL(whatsappLink("Hello & welcome"));
  expect(link.origin).toBe("https://wa.me");
  expect(link.searchParams.get("text")).toBe("Hello & welcome");
});

test("the WhatsApp link names who to message, digits only", () => {
  expect(new URL(whatsappLink()).pathname).toMatch(/^\/[1-9]\d{7,14}$/);
});

test("the WhatsApp link opens an empty chat when no message is given", () => {
  expect(new URL(whatsappLink()).search).toBe("");
});
