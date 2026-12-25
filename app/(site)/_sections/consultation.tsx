import { whatsappLink } from "@/app/_components/whatsapp-link";

const BOOKING_MESSAGE = "Hello Trinjen, I would like to book an appointment.";

export function Consultation() {
  return (
    <section className="consultation" id="consultation">
      <h2>
        <a
          href={whatsappLink(BOOKING_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className="consultation-link"
          aria-label="Book an Appointment on WhatsApp"
        >
          <span className="consultation-part">
            <span className="consultation-label">Book an Appointment</span>
          </span>
          <span className="consultation-part arrow" aria-hidden="true">
            <svg viewBox="0 0 16 8" fill="none" stroke="currentColor">
              <path
                d="M0 4h15M11.5 0.5 15 4l-3.5 3.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
        </a>
      </h2>
    </section>
  );
}
