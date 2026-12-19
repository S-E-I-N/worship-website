import Image from "next/image";
import { ArrowRight, ArrowUp, ArrowUpRight, Heart, MapPin } from "lucide-react";
import { readEdition } from "./store";
import Footer from "./footer";
import Navigation from "./nav";
import { Programs, VisitSummary } from "./programs";
import Services from "./services";
import { Locations, TempleProvider } from "./temple";

function Lotus() {
  return (
    <div className="ornament" aria-hidden="true">
      <svg
        viewBox="0 0 80 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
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

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ temple?: string }>;
}) {
  const { temple } = await searchParams;
  const { published } = readEdition();
  return (
    <div id="home">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <TempleProvider
        sites={published}
        initialId={temple}
        timestamp={Date.now()}
      >
        <Navigation />
        <main id="main">
          <div className="hero-patterns" aria-hidden="true" />
          <section className="hero wrap glass" data-enter="">
            <div className="intro">
              <Lotus />
              <h1>
                Hari Om
                <br />
                Hindu Temple
              </h1>
              <p className="nonprofit">A tax-exempt 501(c)(3) nonprofit</p>
              <p>
                Join us for daily arti, weekly gatherings and Hindu ceremonies
                in Sacramento and Williams, California.
              </p>
              <div className="actions">
                <a className="pill" href="#services">
                  Book a service <ArrowRight size={18} />
                </a>
                <a className="pill outline" href="#visit">
                  <MapPin size={18} /> Plan a visit
                </a>
              </div>
              <VisitSummary />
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
              <Services />
            </div>
          </section>
          <Programs />
          <section id="about" className="wrap split glass">
            <div>
              <h2>About the temple</h2>
              <p>
                At Hari Om, we gather for morning and evening arti, sing bhajans
                and serve our neighbors in Sacramento and Williams.
              </p>
              <a className="link" href="https://hariomhindutemple.org/about-3/">
                More about Hari Om <ArrowUpRight />
              </a>
            </div>
            <blockquote cite="https://hariomhindutemple.org/about-3/">
              “Dream all you can that you will live forever, but live as if you
              will die today.”
            </blockquote>
          </section>
          <Locations />
          <section
            id="giving"
            className="giving"
            aria-label="Support the temple"
          >
            <div className="wrap glass">
              <Lotus />
              <blockquote cite="https://hariomhindutemple.org/">
                “We make a living of what we get, but we make a life by what we
                give.”
              </blockquote>
              <p>
                Hari Om Hindu Temple is{" "}
                <span>a tax-exempt 501(c)(3) nonprofit.</span>
              </p>
              <a
                className="pill"
                href="https://hariomhindutemple.org/donation/"
              >
                <Heart size={17} /> Donate to the temple
              </a>
            </div>
          </section>
        </main>
      </TempleProvider>
      <Footer>
        <div className="wrap">
          <a className="brand" href="#home">
            <span aria-hidden>ॐ</span> Hari Om Hindu Temple
          </a>
          <a href="https://hariomhindutemple.org/contact/">Contact</a>
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        </div>
      </Footer>
    </div>
  );
}
