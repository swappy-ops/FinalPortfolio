import { useMemo, useState } from "react";
import { Arrow, Eyebrow } from "../components";
import { BRIEF_FIELDS, PROFILES } from "../../data/contact";
import { SERVICES } from "../../data/services";

export default function Contact() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const composed = useMemo(
    () => `Brief for Swapnil\n\n${BRIEF_FIELDS.map((f) => `${f.label}: ${values[f.name] || "—"}`).join("\n")}`,
    [values],
  );

  const ready = BRIEF_FIELDS.filter((f) => f.required).every((f) => (values[f.name] ?? "").trim());

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(composed);
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = composed;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(ok);
      setCopyFailed(!ok);
      if (ok) window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <>
      <section className="page-head wrap">
        <Eyebrow no="Contact">One terminal, not a funnel</Eyebrow>
        <h1 data-reveal>Start a <em>brief.</em></h1>
        <div className="page-head__grid">
          <p>
            Three lines is enough — what it is, who it’s for, and when you need it. Compose the brief
            below and send it through any channel beside it; I’ll reply with a direction, references
            and a plan.
          </p>
          <div className="page-head__side mono">
            <span>
<a href="mailto:swapnil.karki@gmail.com" target="_blank" rel="noreferrer noopener" className="mono">
  swapnil.karki@gmail.com
</a>
</span>
            <span>Use any channel below</span>
          </div>
        </div>
      </section>

      <section className="section section--contact-page">
        <div className="wrap contact-page">
          <div className="contact-page__form">
            {!sent ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (ready) setSent(true);
                }}
              >
                {BRIEF_FIELDS.map((f) => (
                  <div className="field" key={f.name}>
                    <label htmlFor={`f-${f.name}`}>{f.label}</label>
                    {f.type === "textarea" ? (
                      <textarea
                        id={`f-${f.name}`}
                        placeholder={f.placeholder}
                        required={f.required}
                        value={values[f.name] ?? ""}
                        onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                      />
                    ) : f.type === "select" ? (
                      <select
                        id={`f-${f.name}`}
                        required={f.required}
                        value={values[f.name] ?? ""}
                        onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                      >
                        <option value="">Choose one…</option>
                        {f.options?.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`f-${f.name}`}
                        type={f.type}
                        placeholder={f.placeholder}
                        required={f.required}
                        value={values[f.name] ?? ""}
                        onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                      />
                    )}
                  </div>
                ))}
                <div className="formactions">
                  <button className="btn" type="submit" disabled={!ready}>Compose brief <Arrow /></button>
                  <p className="formnote" role="status">
                    {ready
                      ? "Ready to compose — nothing is sent from this page; you’ll copy the brief into your own message."
                      : "Fill the four fields to compose. Nothing is sent from this page."}
                  </p>
                </div>
              </form>
            ) : (
              <>
                <div className="eyebrow">Brief / composed</div>
                <pre className="compose">{composed}</pre>
                <div className="formactions">
                  <button className="btn" type="button" onClick={copy}>{copied ? "Copied ✓" : "Copy brief"}</button>
                  <button className="btn btn--ghost" type="button" onClick={() => setSent(false)}>Edit</button>
                </div>
                {copyFailed && <p className="formnote">Copy was blocked by the browser — select the text above instead.</p>}
              </>
            )}
          </div>

          <aside className="contact-page__aside">
            <div>
              <div className="eyebrow mono">What can be made</div>
              <ul className="service-list">
                {SERVICES.map((s) => (
                  <li key={s.id}>{s.title}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="eyebrow mono">Channels</div>
              <div className="profiles profiles--compact">
                {PROFILES.map((p, i) => (
                  <a key={i} href={p.url} target="_blank" rel="noreferrer noopener">
                    <span>{p.label}</span>
                    <span className="mono">{p.handle}</span>
                    <Arrow />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
