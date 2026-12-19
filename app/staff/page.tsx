"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Eye, LockKeyhole, Save } from "lucide-react";
import { Programs } from "../programs";
import { TempleProvider } from "../temple";
import { SiteInfo } from "../site-info";
import type { Edition, Temple } from "../schema";
import { Editor } from "./editor";
import "./staff.css";

type Action = "login" | "save" | "publish" | "discard";

export default function Staff() {
  const [key, setKey] = useState("");
  const [edition, setEdition] = useState<Edition | null>(null);
  const [sites, setSites] = useState<Temple[]>([]);
  const [index, setIndex] = useState(0);
  const [changed, setChanged] = useState(false);
  const [preview, setPreview] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const update = () => setTick(Date.now());
    update();
    const timer = window.setInterval(update, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  async function request(action: Action) {
    if (busy) return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch("/api/staff", {
        method: action === "login" ? "GET" : "POST",
        headers: {
          Authorization: "Bearer " + key.trim(),
          "Content-Type": "application/json",
        },
        body:
          action === "login"
            ? undefined
            : JSON.stringify({
                action,
                revision: edition?.revision,
                sites: action === "save" ? sites : undefined,
              }),
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      setEdition(data);
      setSites(data.draft || data.published);
      setChanged(false);
      setPreview(false);
      setMessage(
        {
          login: "",
          save: "Draft saved. Preview your changes before publishing.",
          publish: "Published to the local demo.",
          discard: "Draft discarded.",
        }[action],
      );
    } catch {
      setError("Could not reach the local calendar. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    request(edition ? "save" : "login");
  }

  const site = sites[index];
  const saved = edition?.draft;
  return (
    <main className="staff">
      <div className="wrap site-links">
        <a className="link" href="/">
          <ArrowLeft size={18} /> Visitor site
        </a>
        {edition && (
          <button
            className="link"
            onClick={() => {
              if (
                changed &&
                !window.confirm("Leave without saving your changes?")
              )
                return;
              setKey("");
              setEdition(null);
              setSites([]);
              setPreview(false);
              setChanged(false);
              setError("");
              setMessage("");
              setIndex(0);
            }}
          >
            Sign out
          </button>
        )}
      </div>
      <div className="editor-banner">
        <div className="wrap glass">
          <span>Hari Om Hindu Temple · Staff</span>
          <h1>{preview ? "Draft preview" : "Temple calendar"}</h1>
          <p>
            Local design preview · All details are placeholders. Times are
            Pacific.
          </p>
        </div>
      </div>
      {!edition ? (
        <form className="signin wrap glass" onSubmit={submit}>
          <h2>Staff access</h2>
          <label>
            Local staff key
            <input
              required
              type="password"
              autoComplete="off"
              value={key}
              onChange={(event) => setKey(event.target.value)}
            />
          </label>
          <button className="pill" disabled={busy}>
            <LockKeyhole size={17} /> Open calendar
          </button>
          {error && <p role="alert">{error}</p>}
        </form>
      ) : (
        <>
          <div className="wrap toolbar">
            <label>
              Location
              <select
                value={index}
                disabled={busy}
                onChange={(event) => setIndex(Number(event.target.value))}
              >
                {sites.map((s, i) => (
                  <option key={s.id} value={i}>
                    {s.area}
                  </option>
                ))}
              </select>
            </label>
            <div className="actions">
              {preview ? (
                <>
                  <button
                    className="pill outline"
                    disabled={busy}
                    onClick={() => setPreview(false)}
                  >
                    Back to editing
                  </button>
                  <button
                    className="pill"
                    disabled={busy}
                    onClick={() => request("publish")}
                  >
                    Publish to demo
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="pill outline"
                    disabled={busy || changed || !saved}
                    onClick={() => {
                      setPreview(true);
                      setMessage("");
                    }}
                  >
                    <Eye size={17} /> Preview draft
                  </button>
                  <button
                    form="edit-calendar"
                    className="pill"
                    disabled={busy || !changed}
                  >
                    <Save size={17} /> Save draft
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="wrap edit-state">
            <span role="status">
              {message ||
                (preview
                  ? "Publishing updates all three demo locations."
                  : changed
                    ? "Unsaved changes"
                    : saved
                      ? "Draft saved"
                      : "Viewing the published demo")}
            </span>
            {!preview && saved && (
              <button
                className="link"
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      "Discard the shared draft and restore the published demo for all locations?",
                    )
                  )
                    request("discard");
                }}
              >
                Discard draft
              </button>
            )}
          </div>
          {error && (
            <p className="wrap" role="alert">
              {error}
            </p>
          )}
          {preview ? (
            <TempleProvider key={site.id} sites={[site]} timestamp={tick}>
              <SiteInfo site={site} />
              <Programs single />
            </TempleProvider>
          ) : (
            <form id="edit-calendar" className="wrap glass" onSubmit={submit}>
              <fieldset disabled={busy}>
                <Editor
                  site={site}
                  tick={tick}
                  update={(updated) => {
                    setSites(sites.map((s, i) => (i === index ? updated : s)));
                    setChanged(true);
                    setError("");
                    setMessage("");
                  }}
                />
              </fieldset>
            </form>
          )}
        </>
      )}
    </main>
  );
}
