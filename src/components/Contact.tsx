import { useRef, useState } from "react";
import gsap from "gsap";
import { Lines, Magnetic, Slot, useReveals } from "./ui";
import { PROFILE } from "@/content";

const TYPES = ["Project", "Freelance", "Internship", "Collab"] as const;

function burst(x: number, y: number) {
  const n = 28;
  for (let i = 0; i < n; i++) {
    const d = document.createElement("span");
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${4 + Math.random() * 5}px;height:${4 + Math.random() * 5}px;border-radius:9999px;background:#ff3b30;z-index:95;pointer-events:none;`;
    document.body.appendChild(d);
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 90 + Math.random() * 130;
    gsap
      .timeline({ onComplete: () => d.remove() })
      .to(d, { x: Math.cos(a) * dist, y: Math.sin(a) * dist, duration: 0.6, ease: "power3.out" })
      .to(d, { x: 0, y: 0, opacity: 0, scale: 0.3, duration: 0.7, ease: "power2.in" });
  }
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [type, setType] = useState<(typeof TYPES)[number]>("Project");
  const [copied, setCopied] = useState(false);
  useReveals(root);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const t = document.createElement("textarea");
      t.value = PROFILE.email;
      document.body.appendChild(t);
      t.select();
      try {
        document.execCommand("copy");
      } catch {
        /* ignore */
      }
      t.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
    const r = btn.current?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height / 2);
  };

  const subject = encodeURIComponent(`${type} inquiry`);

  return (
    <section ref={root} id="contact" className="relative h-[140svh] bg-light text-dark md:h-[165svh]">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 45% at 24% 62%, rgba(255,59,48,0.16), transparent 70%), radial-gradient(rgba(10,10,10,0.13) 1px, transparent 1.3px)",
          backgroundSize: "auto, 28px 28px",
          maskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
        }}
      />
      <div data-stick="1" className="sticky top-0 z-10 flex h-[100svh] flex-col items-center pt-[8svh] md:flex-row md:pt-0">
        <div className="flex w-full items-center justify-center md:h-full md:w-1/2">
          <Slot
            bg="light"
            yaw={13}
            rot={-1}
            glow={0}
            shadow={0.5}
            particles={0.7}
            idle={1}
            className="h-[38svh] md:h-[76svh]"
          />
        </div>
        <div className="w-full px-6 pt-3 md:w-1/2 md:pl-[2vw] md:pr-[6vw] md:pt-0">
          <p data-rv="0" className="mono-label text-accent">
            06 / Contact
          </p>
          <Lines
            className="display mt-3 text-[clamp(30px,8.6vw,56px)] text-dark md:text-[min(4.2vw,8svh)]"
            lines={["Let's build something", "worth scrolling for."]}
          />
          <p data-rv="0.15" className="mt-4 flex items-center gap-3 text-[14px] text-dark/75 md:mt-[3svh]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
            <span className="mono-label !text-[10.5px] text-dark/80">{PROFILE.status}. Replies within a day.</span>
          </p>

          <div data-rv="0.25" className="mt-5 md:mt-[3.4svh]">
            <p className="mono-label !text-[10px] text-dark/50">I am reaching out about</p>
            <div role="tablist" aria-label="Inquiry type" className="mt-2 inline-flex flex-wrap gap-1 rounded-full border border-dark/20 p-1">
              {TYPES.map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={type === t}
                  onClick={() => setType(t)}
                  className={`rounded-full px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 md:px-5 ${
                    type === t ? "bg-dark text-light" : "text-dark/70 hover:text-accent"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div data-rv="0.35" className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-[4svh]">
            <Magnetic strength={0.35}>
              <button
                ref={btn}
                onClick={copy}
                data-cursor="COPY"
                className="rounded-full bg-accent px-8 py-5 text-[13px] font-semibold uppercase tracking-[0.16em] text-dark transition-colors duration-300 hover:bg-dark hover:text-light"
              >
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            </Magnetic>
            <a
              href={`mailto:${PROFILE.email}?subject=${subject}`}
              data-cursor="OPEN"
              className="text-[13px] font-semibold uppercase tracking-[0.16em] text-dark underline decoration-accent decoration-2 underline-offset-[7px] transition-colors hover:text-accent"
            >
              Say hello ↗
            </a>
          </div>
          <p data-rv="0.45" className="mono-label mt-4 !text-[11px] normal-case tracking-[0.06em] text-dark/55">
            {PROFILE.email}
          </p>
        </div>
      </div>
    </section>
  );
}
