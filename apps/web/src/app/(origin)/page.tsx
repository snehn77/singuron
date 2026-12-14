import type { Metadata } from "next";
import { Origin } from "@/components/origin/Origin";

export const metadata: Metadata = {
  openGraph: {
    title: "Singuron",
    description: "What happens to a mind that rewrites itself? The first atom of singularity.",
    siteName: "Singuron",
    type: "website",
    url: "./",
    images: "/opengraph-image.png",
  },
};

export default function Page() {
  return <Origin />;
}
