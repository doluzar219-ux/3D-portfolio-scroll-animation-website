import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { FitWord, Lines, Magnetic, Slot } from "./ui";
import { NAV, PROFILE, STATS } from "@/content";
import { reducedMotion, scrollToId, scrollToTop } from "@/lib/scroll";
import { stageRef } from "@/lib/stage";

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const dragZone = useRef<HTMLDivElement>(null);

  // initial hidden state for the entrance
  useLayoutEffect(() => {
    const r = root.current!;
    if (reducedMotion) return;
    gsap.set(r.querySelectorAll(".fw-letter"), { rotateX: -105, yPercent: 45, opacity: 0, transformPerspective: 900 });
    gsap.set(r.querySelectorAll(".line-in"), { yPercent: 118, rotate: 4, transformOrigin: "0% 100%" });
    gsap.set(r.querySelectorAll("[data-in]"), { opacity: 0, y: 30 });
  }, []);

  // drag to swing the 3D portrait
  useEffect(() => {
    let unbind: (() => void) | undefined;
    const id = window.setInterval(() => {
      if (stageRef.current && dragZone.current) {
        unbind = stageRef.current.bindDrag(dragZone.current);
        clearInterval(id);
      }
    }, 100);
    return () => {
      clearInterval(id);
      unbind?.();
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const r = root.current!;
    const stage = stageRef.current;
    if (reducedMotion) {
      if (stage) stage.intro.v = 1;
      return;
    }
    const tl = gsap.timeline();
    tl.to(r.querySelectorAll(".fw-letter"), {
      rotateX: 0,
      yPercent: 0,
      opacity: 1,
      duration: 1.5,
      ease: "expo.out",
      stagger: 0.06,
    });
    if (stage) tl.to(stage.intro, { v: 1, duration: 2.1, ease: "power3.out" }, 0.25);
    tl.to(r.querySelectorAll(".line-in"), { yPercent: 0, rotate: 0, duration: 1.2, ease: "power4.out", stagger: 0.08 }, 0.5);
    tl.to(r.querySelectorAll("[data-in]"), { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.09 }, 0.7);
    return () => {
      tl.kill();
    };
  }, [ready]);

  return (
    <section ref={root} id="top" className="relative min-h-[100svh] overflow-hidden bg-dark md:h-[100svh]">
      {/* back layer: studio ground, crimson glow behind the left shoulder, dots */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="glow-pulse absolute left-[40%] top-[56%] h-[78svh] w-[78svh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,59,48,0.36),rgba(255,59,48,0.09)_58%,transparent)]" />
        <div className="dotgrid absolute inset-0 opacity-[0.28] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[26svh] bg-gradient-to-t from-dark via-dark/80 to-transparent" />
      </div>

      {/* nav lives inside the hero only */}
      <nav className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 pt-6 md:px-[4vw] md:pt-8">
        <button
          onClick={scrollToTop}
          data-cursor="TOP"
          className="display flex items-center gap-1 text-[26px] leading-none text-light"
          aria-label="Back to top"
        >
          {PROFILE.initials}
          <span className="mb-[2px] inline-block h-[7px] w-[7px] bg-accent" />
        </button>
        <ul className="hidden items-center gap-10 md:flex">
          {NAV.map((n) => (
            <li key={n.id}>
              <button
                onClick={() => scrollToId(n.id)}
                className="mono-label text-light/70 transition-colors hover:text-accent"
              >
                {n.label}
              </button>
            </li>
          ))}
        </ul>
        <a
          href={`mailto:${PROFILE.email}`}
          data-cursor="OPEN"
          className="mono-label rounded-full border border-light/25 px-4 py-2 text-light transition-colors hover:border-accent hover:text-accent"
        >
          Say hello
        </a>
      </nav>

      {/* mid-back layer: giant metallic word on ONE line */}
      <div className="pointer-events-none absolute inset-x-0 top-[34svh] z-[1] flex justify-center md:top-[46svh] md:-translate-y-1/2">
        <FitWord word={PROFILE.heroWord} frac={0.94} />
      </div>

      {/* foreground: the portrait slot */}
      <div className="relative z-[2] mx-auto mt-[11svh] flex h-[46svh] items-center justify-center md:absolute md:inset-0 md:mt-0 md:h-auto">
        <Slot
          land="auto"
          yaw={0}
          glow={0.7}
          gx={-0.12}
          particles={0.9}
          idle={0.5}
          className="h-[46svh] md:h-[82svh]"
        />
      </div>
      <div
        ref={dragZone}
        data-cursor="DRAG"
        className="absolute left-0 right-0 top-[8svh] z-[8] h-[52svh] touch-pan-y md:inset-y-0 md:left-[30vw] md:right-[30vw] md:top-0 md:h-auto"
      />

      {/* left column */}
      <div className="relative z-10 px-6 pb-6 pt-3 md:absolute md:bottom-[7svh] md:left-[4vw] md:w-[28vw] md:p-0">
        <p data-in className="font-hand text-[30px] italic leading-none text-light md:text-[clamp(28px,2.6vw,44px)]">
          {PROFILE.intro}
        </p>
        <Lines
          as="h1"
          className="display mt-2 text-[clamp(54px,17vw,120px)] text-light md:text-[min(8.2vw,15svh)]"
          lines={[
            PROFILE.nameLines[0],
            <span key="n">
              {PROFILE.nameLines[1]}
              <span className="ml-[0.05em] inline-block h-[0.115em] w-[0.115em] bg-accent" />
            </span>,
          ]}
        />
        <p
          data-in
          className="display mt-3 text-[clamp(22px,6.2vw,34px)] leading-[1.04] text-accent md:text-[min(2.5vw,4.6svh)]"
        >
          {PROFILE.roleLines[0]}
          <br />
          {PROFILE.roleLines[1]}
        </p>
        <p data-in className="mt-4 max-w-[34ch] text-[14.5px] leading-[1.55] text-light/70">
          {PROFILE.bio.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </p>
        <div data-in className="mt-5">
          <Magnetic strength={0.3}>
            <button
              data-cursor="VIEW"
              onClick={() => scrollToId("work")}
              className="rounded-[7px] bg-accent px-7 py-4 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-dark transition-colors duration-300 hover:bg-light"
            >
              View work ↗
            </button>
          </Magnetic>
        </div>
        <p data-in className="mono-label mt-4 !text-[10px] !tracking-[0.14em] text-light/45">
          {PROFILE.location} · {PROFILE.status}
        </p>
      </div>

      {/* right column: stats */}
      <div className="relative z-10 grid grid-cols-3 gap-2 px-6 pb-12 md:absolute md:right-[4vw] md:top-1/2 md:flex md:-translate-y-1/2 md:flex-col md:gap-[2.4svh] md:p-0">
        {STATS.map((s) => (
          <div key={s.label} data-in className="text-center md:text-right">
            <div
              className="display text-[clamp(46px,13vw,84px)] text-accent [paint-order:stroke_fill] [-webkit-text-stroke:10px_#0a0a0a] md:text-[min(7.4vw,13svh)]"
              style={{ textShadow: "0 8px 30px rgba(10,10,10,0.55)" }}
            >
              {s.value}
            </div>
            <div
              className="mono-label mt-1 !text-[9.5px] !tracking-[0.14em] text-light/80 md:!text-[10.5px]"
              style={{ textShadow: "0 1px 8px rgba(10,10,10,0.95), 0 0 2px rgba(10,10,10,0.9)" }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
