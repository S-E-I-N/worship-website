"use client";
import { Menu, X, Heart } from "lucide-react";
import { useState, useRef } from "react";
import { TempleBar } from "./temple";

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <TempleBar />
      <div className="wrap bar">
        <a className="brand" href="#home" onClick={() => setOpen(false)}>
          <span aria-hidden>ॐ</span> Hari Om Hindu Temple
        </a>
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-controls="links"
          aria-expanded={open}
          ref={toggle}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="links"
          className={open ? "open" : ""}
          onClick={() => setOpen(false)}
        >
          <a href="#services">Services</a>
          <a href="#programs">Programs &amp; events</a>
          <a href="#visit">Locations</a>
          <a href="https://hariomhindutemple.org/about-3/">About</a>
          <a
            className="pill outline"
            href="https://hariomhindutemple.org/donation/"
          >
            <Heart size={16} /> Donate
          </a>
        </nav>
      </div>
    </header>
  );
}
