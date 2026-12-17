import Image from "next/image";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  MapPin,
  Sun,
  Moon,
  Phone,
} from "lucide-react";
import Navigation from "./nav";

const programs = [
  ["Sunday", "Maha Kasht Nivaaran Yagna", "10 AM"],
  ["Monday", "Rudra Abhishekem", "6:30 PM"],
  ["Tuesday", "Hanuman Chalisa & Rama Katha", "6:30 PM"],
  ["Thursday", "Guru Bhajans", "6:30 PM"],
  ["First Friday", "Mata Jagran & Kaal Bhairav Pooja", "6:30 PM"],
  ["Saturday", "Sani Puja", "10 AM"],
];
const temples = [
  ["Hari Om Radha Krishna Temple", "7778 La Mancha Way, Sacramento, CA 95823"],
  ["Atul Bal Ashram Surya Temple", "169 7th Street, Williams, CA 95987"],
  ["Jai Shiv Shakti Temple", "3225 Rio Linda Blvd, Sacramento, CA 95838"],
];

function Lotus() {
  return (
    <div className="ornament" aria-hidden="true">
      <svg viewBox="0 0 80 44" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M40 39Q19 25 40 3Q61 25 40 39ZM40 39Q16 38 14 11Q25 12 31 20M40 39Q64 38 66 11Q55 12 49 20M40 39Q16 46 2 24L18 26M40 39Q64 46 78 24L62 26" />
      </svg>
    </div>
  );
}

function ArchTrim() {
  const petals = 32;
  return (
    <svg
      className="arch-trim"
      viewBox="-580 -580 1160 580"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <defs>
        <g id="petal">
          <path d="M-25 -517 Q-24 -542 0 -561 Q24 -542 25 -517" />
          <path d="M-11 -518 Q-11 -529 0 -540 Q11 -529 11 -518" />
          <circle cy="-571" r="2.5" fill="currentColor" />
        </g>
      </defs>
      {Array.from({ length: petals }, (_, index) => (
        <use
          key={index}
          href="#petal"
          transform={`rotate(${((index + 0.5) * 180) / petals - 90})`}
        />
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <div id="home">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main">
        <section className="hero wrap" data-enter="">
          <div className="intro">
            <Lotus />
            <h1>
              Hari Om
              <br />
              Hindu Temple
            </h1>
            <p>
              Join us for daily arti, weekly gatherings and Hindu ceremonies in
              Sacramento and Williams, California.
            </p>
            <div className="actions">
              <a className="pill" href="#services">
                Explore services <ArrowRight size={18} />
              </a>
              <a className="pill outline" href="#visit">
                <MapPin size={18} /> Plan a visit
              </a>
            </div>
            <div className="times">
              <strong>Daily arti</strong>
              <span>
                <Sun />
                8:30 AM
              </span>
              <span>
                <Moon />
                6:30 PM
              </span>
            </div>
          </div>
          <div className="arch">
            <ArchTrim />
            <Image
              src="/radha-krishna.jpg"
              alt="Temple painting of Radha and Krishna with a flute beneath a garland"
              width={768}
              height={1024}
              sizes="(max-width: 850px) min(80vw, 410px), min(38vw, 520px)"
              preload
            />
          </div>
        </section>
        <section id="services">
          <div className="wrap split">
            <Image
              src="/ganesha.jpg"
              width={768}
              height={1024}
              sizes="(max-width: 850px) min(90vw, 400px), min(38vw, 480px)"
              alt="Ganesha adorned with flowers and blue silk at the temple"
            />
            <div>
              <h2>Temple services</h2>
              <p>
                Call the temple to arrange a puja or ask about a service. Please
                confirm the location, fee and availability before visiting.
              </p>
              {[
                [
                  "Rituals & ceremonies",
                  "Ask about pujas, yagnas and wedding ceremonies.",
                ],
                [
                  "Spiritual guidance",
                  "Speak with the office about spiritual counseling or astrology.",
                ],
                [
                  "Classes & community",
                  "Find out about yoga, meditation and Sanskrit classes.",
                ],
              ].map(([name, info]) => (
                <details key={name}>
                  <summary>{name}</summary>
                  <p>{info}</p>
                </details>
              ))}
              <div className="actions">
                <a className="pill" href="tel:+19166895000">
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
          </div>
        </section>
        <section id="programs" className="wrap split">
          <div>
            <Lotus />
            <h2>Weekly programs</h2>
            <p>
              Daily arti begins at 8:30 AM and 6:30 PM. For location details and
              holiday changes, call{" "}
              <a href="tel:+19166895000">(916) 689-5000</a>.
            </p>
          </div>
          <ul>
            {programs.map(([day, title, time]) => (
              <li key={day}>
                <b>{day}</b>
                <span>{title}</span>
                <span>{time}</span>
              </li>
            ))}
          </ul>
        </section>
        <section id="visit">
          <div className="wrap">
            <h2>Plan a visit</h2>
            <p>
              Call <a href="tel:+19166895000">(916) 689-5000</a> to confirm
              visiting hours.
            </p>
            {temples.map(([name, address]) => (
              <a
                key={name}
                className="location"
                href={
                  "https://www.google.com/maps/dir/?api=1&destination=" +
                  encodeURIComponent(address)
                }
              >
                <h3>{name}</h3>
                <span>{address}</span>
                <span className="directions">
                  Directions <ArrowUpRight size={20} />
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <a className="brand" href="#home">
            <span aria-hidden>ॐ</span> Hari Om Hindu Temple
          </a>
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </footer>
    </div>
  );
}
