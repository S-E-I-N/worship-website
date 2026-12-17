"use client";

import { ArrowRight, ArrowUpRight, Phone, X } from "lucide-react";
import { useRef, useState } from "react";
import { priceLabel, sampleTimes, services, type Service } from "./preview";
import { closureOn, phoneLink } from "./calendar";
import { TemplePicker, useTemple } from "./temple";

export default function Services() {
  const { temple } = useTemple();
  const offerings = services.filter((service) =>
    service.sites.includes(temple.id),
  );

  return (
    <div className="offerings">
      <h2>Temple services</h2>
      <TemplePicker />
      <p className="preview-note">
        Service details and prices are placeholders.
      </p>
      <div key={temple.id}>
        {offerings.map((service) => {
          const { fee } = service;
          return (
            <details name="service" key={service.id}>
              <summary>
                <span>
                  {service.name}
                  <small data-assumed="">
                    {service.minutes} min · {service.provider}
                  </small>
                </span>
                <strong data-assumed="">{priceLabel(service)}</strong>
              </summary>
              <div className="terms">
                <p>{service.preparation}</p>
                {fee ? (
                  <>
                    <p>
                      {fee.supplies > 0 && (
                        <span data-assumed="">
                          ${fee.base} service + ${fee.supplies} supplies.{" "}
                        </span>
                      )}
                      {fee.base + fee.supplies > 0 && "Pay in person. "}
                      Donations are optional.
                    </p>
                    <p>
                      {service.approval
                        ? "Requires provider approval."
                        : "Instant confirmation."}{" "}
                      Cancel up to 24 hours ahead.
                    </p>
                    <BookingPreview service={service} />
                  </>
                ) : (
                  <p>Call the office for pricing and availability.</p>
                )}
              </div>
            </details>
          );
        })}
      </div>
      <div className="actions">
        <a className="link" href={phoneLink(temple)}>
          <Phone size={17} /> Call the temple
        </a>
        <a
          className="link"
          href="https://hariomhindutemple.org/all-activities-2/"
        >
          All activities <ArrowUpRight />
        </a>
      </div>
    </div>
  );
}

function BookingPreview({ service }: { service: Service }) {
  const { temple, now } = useTemple();
  const block = closureOn(temple, now.plus({ days: 1 }));
  const dialog = useRef<HTMLDialogElement>(null);
  const [time, setTime] = useState("");
  const titleId = "preview-" + service.id;
  if (block?.blockAppointments)
    return (
      <p className="closed-note">No appointments tomorrow · {block.name}</p>
    );

  return (
    <>
      <button
        className="pill"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Preview booking <ArrowRight size={17} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setTime("")}
      >
        <div className="booking-head">
          Booking preview
          <button
            aria-label="Close preview"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <h3 id={titleId}>{service.name}</h3>
        <p>
          {temple.name}
          <br />
          {temple.address}
        </p>
        <div className="booking-total" data-assumed="">
          <span>
            {service.minutes} min · {service.provider}
          </span>
          <strong>{priceLabel(service)}</strong>
        </div>
        <fieldset>
          <legend>Tomorrow · Pacific time</legend>
          <div className="slots">
            {sampleTimes.map((slot) => (
              <label key={slot}>
                <input
                  type="radio"
                  name={titleId}
                  value={slot}
                  checked={slot === time}
                  onChange={() => setTime(slot)}
                />
                {slot}
              </label>
            ))}
          </div>
        </fieldset>
        <p role="status">
          {time &&
            (service.approval
              ? "A " + time + " request would need provider approval. "
              : "The " + time + " visit would confirm instantly. ")}
          These are placeholders. No appointment will be made.
        </p>
        <button className="pill" onClick={() => dialog.current?.close()}>
          Done
        </button>
      </dialog>
    </>
  );
}
