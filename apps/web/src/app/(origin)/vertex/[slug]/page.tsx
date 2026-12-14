import { VertexAgent } from "@/components/origin/VertexPages";
import { agents, getAgentBySlug } from "@/lib/agents";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return agents.map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }: Props) {
  const agent = getAgentBySlug(params.slug);
  return agent ? { title: `${agent.name} — Vertex — Singuron`, description: agent.summary } : {};
}

export default function Page({ params }: Props) {
  return <VertexAgent slug={params.slug} />;
}
