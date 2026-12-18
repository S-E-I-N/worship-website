import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/dm-sans";
import "./style.css";
import "./calendar.css";

const title = "Hari Om Hindu Temple | Sacramento & Williams";
const description =
  "Explore the temple design preview. Hours, programs and service details are placeholders.";

export const viewport = { themeColor: "#671d22" };

export const metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary", title, description },
  other: { "page-type": "place", "site-kind": "other", "page-kind": "place" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-type="place">
      <body>{children}</body>
    </html>
  );
}
