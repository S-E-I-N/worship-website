"use client";

import { ArrowRight, Bell, Clock3, Phone, ScrollText, X } from "lucide-react";
import { useRef } from "react";
import {
  closureOn,
  currentEvents,
  dateLabel,
  localDay,
  nextProgram,
  phoneLink,
  recurrence,
  timeLabel,
  timeRange,
} from "./calendar";
import type { Festival } from "./schema";
import { TemplePicker, useTemple } from "./temple";

export function VisitSummary() {
  const { temple, now } = useTemple();
  const closed = closureOn(temple, now);
  return (
    <div className="visit-summary">
      <div className="daily-hours">
        <strong>
          <Clock3 size={17} />
          {closed ? "Today" : "Daily hours"}
        </strong>
        <span data-assumed="">{closed ? "Closed" : temple.hours}</span>
      </div>
      <a className="next-program" href="#programs">
        <strong>
          <Bell size={17} /> Next program <ArrowRight size={15} />
        </strong>
        <span data-assumed="">{nextProgram(temple, now)}</span>
      </a>
      <p className="preview-note">Hours and programs are placeholders.</p>
    </div>
  );
}

function Flyer({ item }: { item: Festival }) {
  const popup = useRef<HTMLDialogElement>(null);
  const { temple } = useTemple();
  return (
    <>
      <button
        className="link"
        aria-haspopup="dialog"
        onClick={() => popup.current?.showModal()}
      >
        <ScrollText size={18} /> View flyer
      </button>
      <dialog className="flyer" aria-label={item.name + " flyer"} ref={popup}>
        <button
          className="close-flyer"
          aria-label="Close flyer"
          onClick={() => popup.current?.close()}
        >
          <X />
        </button>
        <div className="flyer-om" aria-hidden>
          ॐ
        </div>
        <div className="flyer-temple">{temple.name}</div>
        <h3>{item.name}</h3>
        <strong>
          {dateLabel(item.date)}
          <br />
          {timeRange(item)} PT
        </strong>
        <p>{item.description}</p>
        <div>{temple.address}</div>
        <a className="link" href={phoneLink(temple)}>
          <Phone size={16} /> {temple.phone}
        </a>
        <small>Placeholder event</small>
      </dialog>
    </>
  );
}

export function Programs({ single = false }: { single?: boolean }) {
  const { temple, now } = useTemple();
  const events = currentEvents(temple, now);
  const closures = temple.closures
    .filter((c) => c.date >= now.toISODate()!)
    .sort((a, b) => a.date.localeCompare(b.date));
  const regular = temple.programs;
  const dailyArti = regular.filter(
    (p) => p.name === "Arti" && p.repeat === "daily",
  );
  return (
    <section id="programs" className="wrap split glass">
      <div>
        <h2>Programs &amp; events</h2>
        {!single && <TemplePicker />}
        <p className="preview-note">Placeholder schedule · Pacific time</p>
        {events.map((event, index) => (
          <article className="special" key={index}>
            <time dateTime={event.date}>
              {dateLabel(event.date)} <span>{timeRange(event)}</span>
            </time>
            <h3>{event.name}</h3>
            {event.description && <p>{event.description}</p>}
            {event.flyer && <Flyer item={event} />}
          </article>
        ))}
        {!events.length && (
          <div className="no-events">
            <p>No special events are scheduled. Call the temple for updates.</p>
            <a className="link" href={phoneLink(temple)}>
              <Phone size={16} />
              {temple.phone}
            </a>
          </div>
        )}
      </div>
      <div className="regular">
        <h3>Regular gatherings</h3>
        {closures.map((item) => (
          <p className="closed-note" key={item.date}>
            <b>
              {dateLabel(item.date)} · {item.name}
            </b>
            <br />
            {item.blockAppointments
              ? "Closed for gatherings and appointments."
              : "No public gatherings. Appointments continue."}
          </p>
        ))}
        <ul data-assumed="">
          {dailyArti.length > 0 && (
            <li>
              <b>Daily</b>
              <span>Arti</span>
              <span>
                {dailyArti.map((item) => timeLabel(item.start)).join(" & ")}
              </span>
            </li>
          )}
          {regular
            .filter((p) => !dailyArti.includes(p))
            .map((item, index) => (
              <li key={index}>
                <b>{recurrence(item)}</b>
                <span>{item.name}</span>
                <span>{timeRange(item)}</span>
              </li>
            ))}
        </ul>
        {regular.flatMap((item, index) =>
          item.skip
            .filter((d) => localDay(d).endOf("day") >= now)
            .map((d) => (
              <p key={index + d} className="closed-note">
                {item.name} at {timeLabel(item.start)} is canceled on{" "}
                {dateLabel(d)}.
              </p>
            )),
        )}
        {!regular.length && (
          <p>Call {temple.phone} for regular program times.</p>
        )}
      </div>
    </section>
  );
}
