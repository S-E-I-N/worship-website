import { ArrowUp } from "lucide-react";

export default function Footer({ home = false }: { home?: boolean }) {
  return (
    <footer>
      <div className="wrap">
        {home && (
          <a className="brand" href="#home">
            <span aria-hidden>ॐ</span> Hari Om Hindu Temple
          </a>
        )}
        <p className="template-note">
          This site is a design template only and does not represent Hari Om
          Hindu Temple.
        </p>
        {home && (
          <a href="#home">
            Back to top <ArrowUp size={17} />
          </a>
        )}
      </div>
    </footer>
  );
}
