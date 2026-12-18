import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  dateLabel,
  days,
  eventHasEnded,
  occurs,
  localDay,
  pacific,
  recurrence,
  timeRange,
  weeks,
} from "../calendar";
import type { Closure, Festival, Program, Temple } from "../schema";

type LabelProps = {
  label: string;
  value: string;
  type?: "time" | "text" | "tel" | "date";
  onChange: (value: string) => void;
};
function Field({ label, value, type = "text", onChange }: LabelProps) {
  return (
    <label>
      {label}
      <input
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Hours({
  item,
  patch,
}: {
  item: Program | Festival;
  patch: (times: Partial<Pick<Program, "start" | "end">>) => void;
}) {
  return (
    <>
      <Field
        label="Starts"
        type="time"
        value={item.start}
        onChange={(start) => patch({ start })}
      />
      <Field
        label="Ends"
        type="time"
        value={item.end}
        onChange={(end) => patch({ end })}
      />
      {item.end < item.start && (
        <span className="wide">Ends the following day.</span>
      )}
    </>
  );
}

function ProgramFields({
  item,
  patch,
}: {
  item: Program;
  patch: (value: Partial<Program>) => void;
}) {
  const [date, setDate] = useState("");
  const mismatch = date && !occurs(item, localDay(date));
  return (
    <>
      <label>
        Repeats
        <select
          value={item.repeat}
          onChange={(e) =>
            patch({ repeat: e.target.value as Program["repeat"] })
          }
        >
          <option value="daily">Every day</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </label>
      {item.repeat === "monthly" && (
        <label>
          Week of month
          <select
            value={item.week}
            onChange={(e) => patch({ week: Number(e.target.value) })}
          >
            {weeks.map((name, i) => (
              <option value={i + 1} key={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      {item.repeat !== "daily" && (
        <label>
          Weekday
          <select
            value={item.weekday}
            onChange={(e) => patch({ weekday: Number(e.target.value) })}
          >
            {days.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <Hours item={item} patch={patch} />
      <div className="wide exception">
        <label>
          Cancel one occurrence
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="pill outline"
          disabled={!date || !!mismatch || item.skip.includes(date)}
          onClick={() => {
            patch({ skip: [...item.skip, date].sort() });
            setDate("");
          }}
        >
          Skip date
        </button>
      </div>
      {mismatch && (
        <div className="wide">Choose a date that matches this program.</div>
      )}
      {item.skip.map((d) => (
        <div key={d} className="wide cancel-date">
          Canceled · {dateLabel(d)}
          <button
            className="link"
            type="button"
            onClick={() => patch({ skip: item.skip.filter((s) => s !== d) })}
          >
            Restore
          </button>
        </div>
      ))}
    </>
  );
}

const tabs = ["Location", "Programs", "Special events", "Closures"] as const;
type Tab = (typeof tabs)[number];
type Entry = Program | Festival | Closure;

export function Editor({
  site,
  tick,
  update,
}: {
  site: Temple;
  tick: number;
  update: (value: Temple) => void;
}) {
  const [tab, setTab] = useState<Tab>("Location");
  const now = pacific(tick);
  const tomorrow = now.plus({ days: 1 }).toISODate()!;
  const collection =
    tab === "Programs"
      ? "programs"
      : tab === "Special events"
        ? "events"
        : "closures";
  const items: Entry[] = site[collection];
  const label =
    tab === "Programs"
      ? "program"
      : tab === "Special events"
        ? "event"
        : "closure";
  function add() {
    const item: Entry =
      tab === "Programs"
        ? {
            name: "New program",
            repeat: "weekly",
            weekday: 0,
            week: 1,
            start: "10:00",
            end: "11:00",
            skip: [],
          }
        : tab === "Special events"
          ? {
              name: "New event",
              date: tomorrow,
              start: "17:00",
              end: "19:00",
              description: "",
              flyer: true,
            }
          : {
              name: "Temple closure",
              date: tomorrow,
              blockAppointments: false,
            };
    update({ ...site, [collection]: [item, ...items] });
  }
  function archived(item: Entry) {
    if ("repeat" in item) return false;
    if ("flyer" in item) return eventHasEnded(item, now);
    return item.date < now.toISODate()!;
  }

  function render(item: Entry, i: number) {
    const patch = (changes: Partial<Entry>) => {
      update({
        ...site,
        [collection]: items.map((current, j) =>
          i === j ? { ...current, ...changes } : current,
        ),
      });
    };
    return (
      <details key={i}>
        <summary>
          <span>
            {item.name || "Untitled"}
            <small>
              {"repeat" in item ? recurrence(item) : dateLabel(item.date)}
              {"start" in item && " · " + timeRange(item)}
              {"blockAppointments" in item &&
                (item.blockAppointments
                  ? " · Appointments blocked"
                  : " · Gatherings only")}
            </small>
          </span>
        </summary>
        <div className="fields">
          <Field
            label="Name"
            value={item.name}
            onChange={(name) => patch({ name })}
          />
          {"date" in item && (
            <Field
              type="date"
              label="Date"
              value={item.date}
              onChange={(date) => patch({ date })}
            />
          )}
          {"repeat" in item && <ProgramFields item={item} patch={patch} />}
          {"flyer" in item && (
            <>
              <Hours item={item} patch={patch} />
              <label className="wide">
                Description
                <textarea
                  maxLength={500}
                  rows={3}
                  value={item.description}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </label>
              <label className="wide check">
                <input
                  type="checkbox"
                  checked={item.flyer}
                  onChange={(e) => patch({ flyer: e.target.checked })}
                />
                Show a flyer until this event ends
              </label>
              {site.closures.some((c) => c.date === item.date) && (
                <span className="wide">
                  A closure hides this event on the visitor site.
                </span>
              )}
            </>
          )}
          {"blockAppointments" in item && (
            <label className="wide check">
              <input
                type="checkbox"
                checked={item.blockAppointments}
                onChange={(e) => patch({ blockAppointments: e.target.checked })}
              />
              Also block private appointments
            </label>
          )}
          <button
            type="button"
            className="link remove"
            onClick={() =>
              update({ ...site, [collection]: items.filter((_, j) => i !== j) })
            }
          >
            <Trash2 size={16} />
            Remove {label}
          </button>
        </div>
      </details>
    );
  }

  return (
    <>
      <div className="editor-tabs">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Location" ? (
        <div className="fields">
          <Field
            label="Temple name"
            value={site.name}
            onChange={(name) => update({ ...site, name })}
          />
          <Field
            label="Location label"
            value={site.area}
            onChange={(area) => update({ ...site, area })}
          />
          <Field
            label="Street address, city and ZIP"
            value={site.address}
            onChange={(address) => update({ ...site, address })}
          />
          <Field
            label="Public phone"
            type="tel"
            value={site.phone}
            onChange={(phone) => update({ ...site, phone })}
          />
          <Field
            label="Daily hours"
            value={site.hours}
            onChange={(hours) => update({ ...site, hours })}
          />
        </div>
      ) : (
        <div key={site.id + tab} className="entries">
          <div className="site-links">
            <h2>{tab}</h2>
            <button type="button" className="link" onClick={add}>
              <Plus size={18} />
              Add {label}
            </button>
          </div>
          {tab === "Closures" && (
            <p>
              Closures cancel public gatherings for the whole day. Choose
              whether appointments should also stop.
            </p>
          )}
          {!items.some((item) => !archived(item)) && (
            <p>No current {tab.toLowerCase()} at this location.</p>
          )}
          {items.map((item, i) => !archived(item) && render(item, i))}
          {items.some(archived) && (
            <>
              <h3 className="archive-title">Archive</h3>
              {items.map((item, i) => archived(item) && render(item, i))}
            </>
          )}
        </div>
      )}
    </>
  );
}
