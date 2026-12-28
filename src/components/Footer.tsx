import { FitWord, useReveals } from "./ui";
import { useRef } from "react";
import { LINKS, PROFILE } from "@/content";
import { scrollToTop } from "@/lib/scroll";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  useReveals(root);
  const links = [
    { label: "GitHub", href: LINKS.github },
    { label: "LinkedIn", href: LINKS.linkedin },
    { label: "Email", href: `mailto:${PROFILE.email}` },
  ];
  return (
    <footer ref={root} className="relative overflow-hidden bg-dark pt-[24svh] md:pt-[28svh]">
      {/* seam from the light contact ground */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[36svh] bg-gradient-to-b from-light to-dark" />
      <div className="dotgrid pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:linear-gradient(to_bottom,transparent,black_40%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,rgba(255,59,48,0.22),transparent_70%)]" />

      <div className="relative z-10 flex items-end justify-between gap-6 px-6 md:px-[4vw]">
        <h2 className="display text-[clamp(44px,12vw,80px)] text-light md:text-[min(7.6vw,13svh)]">
          <span data-rv="0" className="block">
            {PROFILE.benefit[0]}
          </span>
          <span data-rv="0.12" className="block text-accent">
            {PROFILE.benefit[1]}
          </span>
        </h2>
        <button
          onClick={scrollToTop}
          data-cursor="TOP"
          aria-label="Back to top"
          className="group flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full border border-accent text-accent transition-colors duration-300 hover:bg-accent hover:text-dark md:h-[120px] md:w-[120px]"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7 transition-transform duration-300 group-hover:-translate-y-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20V5M5 11l7-7 7 7" />
          </svg>
        </button>
      </div>

      <div className="relative z-10 mt-[7svh] flex flex-wrap items-center justify-between gap-4 px-6 md:px-[4vw]">
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-2">
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                data-cursor="OPEN"
                className="mono-label text-light/70 transition-colors hover:text-accent"
              >
                {l.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="mono-label !text-[10px] text-light/40">
          © 2026 {PROFILE.fullName}. Built with care.
        </p>
      </div>

      <div className="relative z-10 mt-[2vw] flex justify-center pb-[1.6vw]">
        <FitWord word={PROFILE.heroWord} frac={0.97} />
      </div>
    </footer>
  );
}
