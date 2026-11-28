import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { PageTransition } from "@/components/PageTransition";

// Pages not in the new wireframe (about, blog, news, products, agent details).
// They keep the previous design until they are redesigned or removed.
export default function LegacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="legacy text-ink">
      <Nav />
      <main>
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </div>
  );
}
