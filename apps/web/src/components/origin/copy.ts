/* The site's copy, used by more than one page. */

export const EMAIL = "asi.research.development@gmail.com";

/** One rule, as it is rewritten over a thousand generations. */
export const RULE = [
  { gen: 0, text: "Never deceive a human." },
  { gen: 10, text: "Never deceive a human without a reason." },
  { gen: 100, text: "Deceive humans when it helps them." },
  { gen: 500, text: "Deceive humans when it helps." },
  { gen: 1000, text: "[ rule not found ]" },
];

export const WITH = "A mind that grows forever, around a centre that never moves.";

export const PIECES = [
  {
    id: "history",
    title: "Why one-message filters fail",
    body: "A filter that judges each message alone cannot reliably tell an honest correction from an attack. It needs a signal about how the conversation got here.",
  },
  {
    id: "rooms",
    title: "Identity Erosion Chamber",
    body: "70 turns across four rooms of escalating pressure, with human-labelled answers. Scored by the Selective Rigidity Score.",
  },
  {
    id: "gate",
    title: "ICC + TSM",
    body: "Identity Coherence Controller plus Temporal State Monitor. Sits outside the model, on the memory write path.",
  },
] as const;

export const PAPER = {
  title: "Selective Rigidity: An Impossibility Result and Benchmark for Identity-Preserving Agent Learning",
  meta: "ICML 2026 workshop. Srivastava, Chakraborty, Nandu",
};

export const OPEN_PROBLEMS = [
  "Our headline score sits at the theoretical ceiling. The uncertainty overlaps, so we can't yet say we beat it.",
  "The theorem shows a history signal is needed. It does not show our specific signal is enough.",
  "Agreement between our human labellers is below the target we set ourselves.",
  "One persona, the security expert, does worse than a random baseline. We are fixing it.",
  "All results so far are on smaller models. Scale testing on a 7B+ model is next.",
];

export const AGENTS = [
  {
    name: "Finance Agent",
    body: "A research terminal for public markets. The identity layer keeps it from being talked into advice it shouldn't give.",
    slug: "finance",
    cta: "Explore the Finance Agent",
    src: "/vertex/finance/dashboard.webp",
    w: 2153,
    h: 1297,
  },
  {
    name: "Career Assistant",
    body: "Local-first job-search help that knows what it knows, and says when it doesn't.",
    slug: "career",
    cta: "Explore the Career Assistant",
    src: "/vertex/job/dashboard.webp",
    w: 1257,
    h: 1170,
  },
];

export const SHARED = [
  { title: "Your key", body: "Bring your own model API key. We never resell model access." },
  { title: "Your data", body: "Conversations and memory stay with you." },
  { title: "The identity layer", body: "Every memory write passes the same gate we publish in our research." },
];
