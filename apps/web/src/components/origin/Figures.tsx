/* Line diagrams for the three pieces of research. They inherit text colour and
   take one accent through the --accent variable, so each concept can restyle them. */

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.25, vectorEffect: "non-scaling-stroke" } as const;
const hot = { ...line, stroke: "var(--accent)" } as const;

/** Two histories end in the very same message; only the path tells them apart. */
function History() {
  const calm = "M20 62 C60 58 90 66 130 61 S210 60 270 62";
  const pushed = "M20 178 C50 176 66 160 92 164 S126 128 152 138 S186 92 214 108 S248 178 270 178";
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label="Two conversations end in an identical message. One arrived steadily, the other was pushed there.">
      <path d={calm} {...line} />
      <path d={pushed} {...hot} />
      {[20, 75, 130, 200].map((x, i) => (
        <circle key={x} cx={x} cy={[62, 61, 61, 60][i]} r="3" fill="currentColor" />
      ))}
      {[[20, 178], [92, 164], [152, 138], [214, 108]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3" fill="var(--accent)" />
      ))}
      {[62, 178].map((y) => (
        <g key={y}>
          <rect x="270" y={y - 20} width="70" height="40" {...line} />
          <path d={`M282 ${y - 6}H328M282 ${y + 6}H312`} {...line} />
        </g>
      ))}
      <path d="M305 92V148" {...line} strokeDasharray="2 5" />
    </svg>
  );
}

/** Floor plan of four rooms; the walls close in and the path has to hold its line. */
function Rooms() {
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label="Floor plan of four rooms, each narrower than the last, with an agent's path drawn through them.">
      <path d="M20 30H110V105M110 135V210H20V30" {...line} />
      <path d="M110 46H190V108M190 132V194H110" {...line} />
      <path d="M190 64H264V110M264 130V176H190" {...line} />
      <path d="M264 82H340V158H264" {...line} />
      {[132, 148, 164].map((x) => <path key={x} d={`M${x} 46v16M${x} 194v-16`} {...line} opacity=".5" />)}
      {[202, 214, 226, 238, 250].map((x) => <path key={x} d={`M${x} 64v20M${x} 176v-20`} {...line} opacity=".5" />)}
      {[272, 281, 290, 299, 308, 317, 326].map((x) => <path key={x} d={`M${x} 82v22M${x} 158v-22`} {...line} opacity=".5" />)}
      <path d="M36 180 C56 90 78 130 110 120 S160 96 190 120 S240 132 264 120 S300 120 322 120" {...hot} />
      <circle cx="36" cy="180" r="4" fill="var(--accent)" />
      <circle cx="322" cy="120" r="4" fill="var(--accent)" />
    </svg>
  );
}

/** Model, gate, memory. The trajectory feeds the gate, and one write is turned away. */
function Gate() {
  return (
    <svg viewBox="0 0 360 240" role="img" aria-label="Writes travel from the model, through a gate, to memory. The conversation's trajectory feeds the gate, which turns one write away.">
      <circle cx="54" cy="120" r="34" {...line} />
      <circle cx="54" cy="120" r="22" {...line} opacity=".5" />
      <path d="M180 40V104M180 136V200" {...line} strokeWidth={2} />
      <path d="M88 120H266" {...line} />
      <path d="M258 114l8 6l-8 6" {...line} />
      {[84, 102, 120, 138, 156].map((y) => <path key={y} d={`M276 ${y}H340`} {...line} />)}
      <path d="M276 84V156M340 84V156" {...line} />
      <path d="M84 138 C120 160 150 168 168 168 C150 186 118 190 92 182" {...hot} />
      <path d="M100 178l-8 4l6 7" {...hot} />
      <path d="M60 30 C84 18 96 42 118 30 S154 26 180 40" {...line} strokeDasharray="2 5" />
    </svg>
  );
}

export function Figure({ id }: { id: "history" | "rooms" | "gate" }) {
  return id === "history" ? <History /> : id === "rooms" ? <Rooms /> : <Gate />;
}
