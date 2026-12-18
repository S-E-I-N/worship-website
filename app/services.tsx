"use client";

import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Phone,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { priceLabel, sampleTimes, services, type Service } from "./preview";
import { closureOn, dateLabel, localDay, phoneLink } from "./calendar";
import { TemplePicker, useTemple } from "./temple";

export default function Services() {
  const { temple } = useTemple();
  const offerings = services.filter((service) =>
    service.sites.includes(temple.id),
  );

  return (
    <div className="offerings glass">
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
  const dialog = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const titleId = "preview-" + service.id;
  const today = now.startOf("day");
  const day = localDay(date);
  const closure = closureOn(temple, day);
  const validDay = day.isValid && day >= today;
  const slots =
    validDay && !closure?.blockAppointments
      ? sampleTimes
          .map((clock) => localDay(date + "T" + clock))
          .filter((slot) => slot > now)
          .map((slot) => slot.toFormat("h:mm a"))
      : [];

  function chooseDate(value: string) {
    setDate(value);
    setTime("");
  }

  const selected = slots.includes(time);
  let message = "Select a time to preview your visit.";
  if (!validDay) {
    message = "Choose today or a future date.";
  } else if (closure?.blockAppointments) {
    message = "No appointments · " + closure.name;
  } else if (!slots.length) {
    message = "No times left today. Choose another date.";
  } else if (selected) {
    message = service.approval
      ? "This request would need provider approval."
      : "This visit would confirm instantly.";
  }

  return (
    <>
      <button
        className="pill"
        aria-haspopup="dialog"
        onClick={() => {
          chooseDate(today.plus({ days: 1 }).toISODate()!);
          dialog.current?.showModal();
        }}
      >
        Preview booking <ArrowRight size={17} />
      </button>
      <dialog ref={dialog} aria-labelledby={titleId}>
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
        <label className="date-label" htmlFor={titleId + "-date"}>
          Appointment date
        </label>
        <div className="date-picker">
          <button
            aria-label="Previous day"
            disabled={!validDay || day <= today}
            onClick={() => chooseDate(day.minus({ days: 1 }).toISODate()!)}
          >
            <ChevronLeft size={20} />
          </button>
          <input
            id={titleId + "-date"}
            type="date"
            min={today.toISODate()!}
            value={date}
            onChange={(event) => chooseDate(event.target.value)}
          />
          <button
            aria-label="Next day"
            onClick={() =>
              chooseDate(
                (validDay ? day.plus({ days: 1 }) : today).toISODate()!,
              )
            }
          >
            <ChevronRight size={20} />
          </button>
        </div>
        {slots.length > 0 && (
          <fieldset>
            <legend>Available times · Pacific time</legend>
            <div className="slots">
              {slots.map((slot) => (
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
        )}
        <p role="status">
          {selected && (
            <strong>
              {dateLabel(date)} · {time} PT
            </strong>
          )}
          {message}
          <span>Placeholder times. No appointment will be made.</span>
        </p>
        <button className="pill" onClick={() => dialog.current?.close()}>
          Done
        </button>
      </dialog>
    </>
  );
}
