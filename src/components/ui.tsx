import {
  createElement,
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import gsap from "gsap";
import { cn } from "@/utils/cn";
import { reducedMotion } from "@/lib/scroll";

/* ------------------------------------------------------------------ Slot */
interface SlotProps {
  className?: string;
  style?: CSSProperties;
  yaw?: number;
  pitch?: number;
  rot?: number;
  glow?: number;
  shadow?: number;
  particles?: number;
  bg?: "dark" | "accent" | "light";
  dust?: boolean;
  idle?: number;
  calm?: boolean;
  gx?: number;
  land?: number | "auto";
  landM?: number;
  visible?: number;
  scale?: number;
  ref?: Ref<HTMLDivElement>;
}

/** Invisible anchor the travelling 3D portrait lands in. */
export function Slot(p: SlotProps) {
  return (
    <div
      ref={p.ref}
      data-slot="1"
      data-yaw={p.yaw ?? 0}
      data-pitch={p.pitch ?? 0}
      data-rot={p.rot ?? 0}
      data-glow={p.glow ?? 0.6}
      data-shadow={p.shadow ?? 0}
      data-particles={p.particles ?? 0.7}
      data-bg={p.bg ?? "dark"}
      data-dark={p.dust ? "dust" : "ember"}
      data-idle={p.idle ?? 0}
      data-calm={p.calm ? 1 : 0}
      data-gx={p.gx ?? 0}
      data-land={p.land ?? "stick"}
      data-land-m={p.landM}
      data-visible={p.visible ?? 1}
      data-scale={p.scale ?? 1}
      aria-hidden="true"
      className={cn("pointer-events-none shrink-0", p.className)}
      style={{ aspectRatio: "1000 / 1200", ...p.style }}
    />
  );
}

/* ----------------------------------------------------------------- Lines */
export function Lines({
  lines,
  className,
  as = "h2",
}: {
  lines: ReactNode[];
  className?: string;
  as?: string;
}) {
  return createElement(
    as,
    { className },
    lines.map((l, i) => (
      <span key={i} className="mask">
        <span className="line-in">{l}</span>
      </span>
    )),
  );
}

/** reveals `.line-in` (masked lines) and `[data-rv]` (stagger items) once visible */
export function useReveals(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reducedMotion) return;
    const masks = Array.from(el.querySelectorAll<HTMLElement>(".mask"));
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-rv]"));
    if (masks.length) {
      gsap.set(
        masks.map((m) => m.firstElementChild),
        { yPercent: 118, rotate: 4, transformOrigin: "0% 100%" },
      );
    }
    if (items.length) gsap.set(items, { opacity: 0, y: 38 });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const t = en.target as HTMLElement;
          io.unobserve(t);
          if (t.classList.contains("mask")) {
            const idx = Array.from(t.parentElement?.children ?? []).indexOf(t);
            gsap.to(t.firstElementChild, {
              yPercent: 0,
              rotate: 0,
              duration: 1.15,
              ease: "power4.out",
              delay: Math.max(0, idx) * 0.09,
            });
          } else {
            gsap.to(t, {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
              delay: parseFloat(t.dataset.rv || "0"),
            });
          }
        });
      },
      { rootMargin: "0px 0px -9% 0px", threshold: 0.01 },
    );
    masks.forEach((m) => io.observe(m));
    items.forEach((i) => io.observe(i));
    return () => {
      io.disconnect();
      gsap.killTweensOf([...masks.map((m) => m.firstElementChild), ...items]);
    };
  }, [root]);
}

/* -------------------------------------------------------------- Magnetic */
export function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.45, ease: "power3.out", overwrite: "auto" });
    };
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 1.2, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return (
    <div ref={ref} className={cn("inline-block", className)}>
      {children}
    </div>
  );
}

/* --------------------------------------------------------------- FitWord */
/** One line display word auto fitted to a fraction of the viewport width. */
export function FitWord({
  word,
  frac = 0.94,
  className,
  innerRef,
}: {
  word: string;
  frac?: number;
  className?: string;
  innerRef?: Ref<HTMLDivElement>;
}) {
  const wrap = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const inner = el.firstElementChild as HTMLElement;
    const fit = () => {
      el.style.fontSize = "100px";
      const w = inner.getBoundingClientRect().width;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      if (w > 0) el.style.fontSize = `${(100 * vw * frac) / w}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    document.fonts?.load("100px Anton").then(fit).catch(() => {});
    window.addEventListener("resize", fit);

    // letters squeeze subtly near the pointer
    const host = el.closest("section") ?? el.parentElement ?? el;
    const letters = Array.from(el.querySelectorAll<HTMLElement>(".fw-letter"));
    const glyphs = Array.from(el.querySelectorAll<HTMLElement>(".fw-glyph"));
    const fine = window.matchMedia("(pointer: fine)").matches && !reducedMotion;
    const onMove = (e: PointerEvent) => {
      const wr = el.getBoundingClientRect();
      const inBand = Math.abs(e.clientY - (wr.top + wr.height / 2)) < wr.height * 1.2;
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        const f = inBand ? Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width / 2)) / (r.width * 1.7)) : 0;
        glyphs[i].style.setProperty("--sx", (1 - 0.22 * f).toFixed(3));
        glyphs[i].style.setProperty("--sy", (1 + 0.06 * f).toFixed(3));
      });
    };
    const onLeave = () =>
      glyphs.forEach((g) => {
        g.style.setProperty("--sx", "1");
        g.style.setProperty("--sy", "1");
      });
    if (fine) {
      host.addEventListener("pointermove", onMove as EventListener);
      host.addEventListener("pointerleave", onLeave);
    }
    return () => {
      window.removeEventListener("resize", fit);
      host.removeEventListener("pointermove", onMove as EventListener);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [frac]);

  return (
    <div ref={wrap} className={cn("display select-none leading-none", className)} aria-label={word}>
      <span className="fw-inner" ref={innerRef as Ref<HTMLSpanElement>} aria-hidden="true">
        {word.split("").map((ch, i) => (
          <span key={i} className="fw-letter">
            <span className="fw-glyph">{ch}</span>
          </span>
        ))}
      </span>
    </div>
  );
}
