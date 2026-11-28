import { InnerPage } from "@/components/site/InnerPage";
import { ContactForm, CONTACT_EMAIL } from "@/components/site/ContactForm";
import { c, eyebrow, serif } from "@/components/site/theme";

export const metadata = {
  title: "Join us — Singuron",
  description: "Climb with us. Research collaboration, agent evaluations, Vertex agents, investing, or joining the lab.",
};

export default function ContactPage() {
  return (
    <InnerPage active="contact">
      <section
        style={{
          maxWidth: 1240,
          margin: "0 auto",
          padding: "72px 24px 72px",
          display: "flex",
          flexWrap: "wrap",
          gap: 56,
        }}
      >
        <div style={{ flex: "1 1 380px" }}>
          <p style={eyebrow}>CONTACT</p>
          <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: "clamp(48px, 6vw, 84px)", lineHeight: 1 }}>
            Climb with us.
          </h1>
          <p style={{ margin: "24px 0 0", fontSize: 20, color: c.soft, maxWidth: 460 }}>
            We read everything. Tell us who you are and which step you care about.
          </p>
          <p style={{ margin: "32px 0 0", color: c.muted }}>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </div>
        <ContactForm />
      </section>
    </InnerPage>
  );
}
