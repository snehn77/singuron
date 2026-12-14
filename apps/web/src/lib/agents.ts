/** `shot` is the screenshot that shows the feature; without one it sits beside the main screenshot. */
export type Feature = { title: string; body: string; shot?: string; crop?: string };
export type Shot = { src: string; label: string };

export type Agent = {
  slug: string;
  index: string;
  name: string;
  tagline: string;
  kind: string;
  hero: string;
  heroLabel: string;
  /** Which part of its screenshots to keep when they are cropped. */
  crop: string;
  summary: string;
  features: Feature[];
  gallery: Shot[];
};

export const agents: Agent[] = [
  {
    slug: "finance",
    index: "01",
    name: "Finance Agent",
    tagline: "A research terminal for public markets, powered by your own AI key.",
    kind: "Browser · Hosted",
    hero: "/vertex/finance/dashboard.webp",
    heroLabel: "singuron finance — market dashboard",
    crop: "92% 0",
    summary:
      "Real-time market data, AI-scored stock analysis, and Congress-trade tracking in one place. It runs on your own Anthropic key, so your data and your costs stay yours.",
    features: [
      {
        title: "Real-time market dashboard",
        body: "Live S&P 500, NASDAQ, and Dow Jones with a personal watchlist showing price, change, market cap, and trend at a glance.",
      },
      {
        title: "AI analysis with metacognition",
        shot: "/vertex/finance/analyze.webp",
        body: "Base, bull, and bear targets alongside a self-monitoring confidence breakdown: data completeness, signal agreement, and valuation reliability.",
      },
      {
        title: "Congress trade tracker",
        shot: "/vertex/finance/congress.webp",
        body: "STOCK Act disclosures in a single feed. Filter by politician or ticker and see buy and sell activity as it is filed.",
      },
      {
        title: "AI financial advisor",
        shot: "/vertex/finance/advisor.webp",
        body: "Ask anything: DCF valuations, technical analysis, or the latest Congress trades, answered in one conversational chat.",
      },
    ],
    gallery: [
      { src: "/vertex/finance/analyze.webp", label: "AI stock analysis" },
      { src: "/vertex/finance/congress.webp", label: "Congress tracker" },
      { src: "/vertex/finance/advisor.webp", label: "AI advisor" },
    ],
  },
  {
    slug: "career",
    index: "02",
    name: "Career Assistant",
    tagline: "Local-first AI job-search intelligence that knows what it knows.",
    kind: "Local-first · Bring your own key",
    hero: "/vertex/job/dashboard.webp",
    heroLabel: "openjob — application intelligence",
    crop: "50% 0",
    summary:
      "An end-to-end job-search co-pilot. It discovers roles, scores them honestly with a confidence layer, tailors your CV without fabricating anything, and tracks the whole pipeline, entirely on your machine.",
    features: [
      {
        title: "Smart job discovery",
        shot: "/vertex/job/apply.webp",
        body: "Zero-LLM-cost scanning across 90+ companies via Greenhouse, Ashby, and Lever, deduplicated into a single pipeline.",
      },
      {
        title: "AI evaluation & scoring",
        shot: "/vertex/job/overview.webp",
        body: "Six-block deep analysis of role fit, compensation, growth, and culture, with a confidence badge on every score.",
      },
      {
        title: "Grounding gate",
        shot: "/vertex/job/features.webp",
        crop: "50% 80%",
        body: "An anti-fabrication safety valve: every claim in a generated CV is traced back to your profile, and ungrounded claims are blocked.",
      },
      {
        title: "Tracker & activity heatmap",
        shot: "/vertex/job/tracker.webp",
        body: "A full pipeline view with scores, statuses, and a GitHub-style heatmap of your daily application activity.",
      },
      {
        title: "CV tailoring & auto-fill",
        shot: "/vertex/job/pipeline.webp",
        body: "A custom resume per application plus a Chrome extension that fills Greenhouse, Lever, and Workday forms, but never clicks submit.",
      },
      {
        title: "Local-first & private",
        body: "No cloud and no telemetry. Bring your own Claude, GPT-4, or Gemini key and keep every byte on your machine.",
      },
    ],
    gallery: [
      { src: "/vertex/job/apply.webp", label: "Portal scanner" },
      { src: "/vertex/job/tracker.webp", label: "Application tracker" },
      { src: "/vertex/job/pipeline.webp", label: "The complete pipeline" },
      { src: "/vertex/job/overview.webp", label: "Metacognition layer" },
      { src: "/vertex/job/features.webp", label: "All features" },
    ],
  },
];

export function getAgentBySlug(slug: string): Agent | undefined {
  return agents.find((a) => a.slug === slug);
}
