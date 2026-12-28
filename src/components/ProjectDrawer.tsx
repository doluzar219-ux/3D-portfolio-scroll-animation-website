import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Project } from "@/content";
import { PROJECTS } from "@/content";
import { lockScroll } from "@/lib/scroll";

export default function ProjectDrawer({ project, onClose }: { project: Project; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const index = PROJECTS.findIndex((p) => p.title === project.title);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    gsap.to(panel.current, { xPercent: 105, rotateY: -28, opacity: 0, duration: 0.7, ease: "expo.in" });
    gsap.to(back.current, { opacity: 0, duration: 0.6, onComplete: onClose });
  };

  useEffect(() => {
    lockScroll(true);
    const p = panel.current!;
    gsap.set(p, { transformPerspective: 1500, transformOrigin: "100% 50%" });
    const tl = gsap.timeline();
    tl.fromTo(back.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0);
    tl.fromTo(
      p,
      { xPercent: 105, rotateY: -38, opacity: 0 },
      { xPercent: 0, rotateY: 0, opacity: 1, duration: 1.05, ease: "expo.out" },
      0,
    );
    tl.from(p.querySelectorAll(".dr-in"), { y: 34, opacity: 0, stagger: 0.07, duration: 0.85, ease: "power3.out" }, 0.4);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      lockScroll(false);
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label={`${project.title} project details`}>
      <div ref={back} className="absolute inset-0 bg-dark/75 backdrop-blur-[3px]" onClick={close} data-cursor="CLOSE" />
      <div
        ref={panel}
        data-lenis-prevent
        className="no-scrollbar absolute right-0 top-0 h-full w-full max-w-[600px] overflow-y-auto border-l border-frame bg-dark shadow-[-40px_0_80px_rgba(0,0,0,0.6)]"
      >
        <div className="dotgrid pointer-events-none absolute inset-x-0 top-0 h-[40%] opacity-20" />
        <div className="relative p-6 md:p-10">
          <div className="dr-in flex items-center justify-between">
            <span className="mono-label text-accent">
              {String(index + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
            </span>
            <button
              onClick={close}
              data-cursor="CLOSE"
              className="mono-label rounded-full border border-light/25 px-4 py-2 text-light transition-colors hover:border-accent hover:text-accent"
            >
              Close ✕
            </button>
          </div>

          <div className="dr-in proj-frame mt-6 aspect-[16/10] w-full">
            <img src={project.image} alt={`${project.title} preview`} className="absolute inset-0 h-full w-full object-cover" />
          </div>

          <h2 className="dr-in display mt-8 text-[clamp(52px,9vw,84px)] text-light">{project.title}</h2>
          <p className="dr-in mt-2 text-[17px] leading-snug text-light/80">{project.blurb}</p>

          <dl className="dr-in mt-8 grid grid-cols-3 gap-4 border-y border-light/10 py-5">
            {[
              ["Role", project.role],
              ["Year", project.year],
              ["Type", project.category],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="mono-label !text-[10px] text-light/45">{k}</dt>
                <dd className="mt-1 text-[15px] font-semibold text-light">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="dr-in mt-6 text-[15px] leading-relaxed text-light/70">{project.description}</p>

          <ul className="dr-in mt-6 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <li key={s} className="mono-label rounded-full border border-accent/70 px-3 py-1.5 !text-[10.5px] text-accent">
                {s}
              </li>
            ))}
          </ul>

          <div className="dr-in mt-9 flex flex-wrap gap-3">
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              data-cursor="OPEN"
              className="rounded-[7px] bg-accent px-6 py-4 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-dark transition-colors hover:bg-light"
            >
              View live ↗
            </a>
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer"
              data-cursor="OPEN"
              className="rounded-[7px] border border-light/30 px-6 py-4 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-light transition-colors hover:border-accent hover:text-accent"
            >
              GitHub ↗
            </a>
          </div>
          <p className="dr-in mono-label mt-6 !text-[10px] normal-case tracking-normal text-light/35">
            Links are placeholders. Replace them in src/content.ts.
          </p>
        </div>
      </div>
    </div>
  );
}
