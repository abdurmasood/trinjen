const BOOKING_HREF =
  "mailto:commission@trinjen.com?subject=Consultation%20request";

export function Consultation() {
  return (
    <section className="consultation" id="consultation">
      <h2>
        <a href={BOOKING_HREF} className="consultation-link">
          <span className="consultation-part">Book a Consultation</span>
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
      <p className="consultation-places micro-caps">
        Lahore, Karachi and Islamabad · London by appointment
      </p>
    </section>
  );
}
