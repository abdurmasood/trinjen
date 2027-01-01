import { TrackedLink } from "@/app/_components/tracked-link";
import { whatsappLink } from "@/app/_components/whatsapp-link";

export function Consultation() {
  return (
    <section className="consultation" id="consultation">
      <h2>
        <TrackedLink
          event="appointment_booking_clicked"
          properties={{ placement: "consultation" }}
          href={whatsappLink()}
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
        </TrackedLink>
      </h2>
    </section>
  );
}
