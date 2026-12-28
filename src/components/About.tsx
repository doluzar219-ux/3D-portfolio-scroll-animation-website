import { useRef } from "react";
import { Lines, Slot, useReveals } from "./ui";
import { FOCUS } from "@/content";

const ICONS: Record<string, React.ReactNode> = {
  code: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
      <circle cx="12" cy="12" r="2.2" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
      <path d="M8.5 12l2.5 2.5L15.5 10" />
    </svg>
  ),
};

export default function About() {
  const root = useRef<HTMLElement>(null);
  useReveals(root);
  return (
    <section ref={root} id="about" className="relative h-[140svh] bg-dark md:h-[170svh]">
      <div className="dotgrid pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]" />
      <div data-stick="1" className="sticky top-0 z-10 flex h-[100svh] flex-col items-center pt-[9svh] md:flex-row md:pt-0">
        <div className="flex w-full items-center justify-center md:h-full md:w-1/2">
          <Slot
            yaw={14}
            rot={-1.5}
            glow={0.75}
            gx={0.08}
            particles={0.8}
            idle={0.35}
            className="h-[44svh] md:h-[78svh]"
          />
        </div>
        <div className="w-full px-6 pt-4 md:w-1/2 md:pl-[2vw] md:pr-[6vw] md:pt-0">
          <p data-rv="0" className="mono-label text-accent">
            01 / Focus
          </p>
          <Lines
            className="display mt-3 text-[clamp(40px,11vw,64px)] text-light md:text-[min(5.6vw,10svh)]"
            lines={["What I focus", "on right now."]}
          />
          <ul className="mt-6 md:mt-[4svh]">
            {FOCUS.map((f, i) => (
              <li
                key={f.title}
                data-rv={0.1 + i * 0.12}
                className="flex items-center gap-5 border-t border-light/10 py-4 last:border-b md:py-[2.2svh]"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent bg-dark text-accent md:h-14 md:w-14">
                  {ICONS[f.icon]}
                </span>
                <span>
                  <span className="block text-[17px] font-semibold tracking-tight text-light md:text-[19px]">
                    {f.title}
                  </span>
                  <span className="mt-1 block text-[14px] leading-snug text-light/60 md:text-[14.5px]">{f.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
