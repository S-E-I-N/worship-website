import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { readEdition } from "../../store";
import Footer from "../../footer";
import { Programs } from "../../programs";
import { TempleProvider } from "../../temple";
import { SiteInfo } from "../../site-info";

export default async function Location({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = readEdition().published.find((t) => t.id === slug);
  if (!site) notFound();
  const home = "/?temple=" + site.id;
  return (
    <>
      <main>
        <div className="wrap site-links">
          <a className="link" href={home}>
            <ArrowLeft size={18} /> Home
          </a>
          <a className="link" href={home + "#services"}>
            Private services <ArrowRight size={18} />
          </a>
        </div>
        <TempleProvider sites={[site]} timestamp={Date.now()}>
          <SiteInfo site={site} />
          <Programs single />
        </TempleProvider>
      </main>
      <Footer />
    </>
  );
}
