import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Outlined ring plus dot. Over [data-cursor] it grows into a crimson disc with a short word. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const r = ring.current!;
    const d = dot.current!;
    document.documentElement.classList.add("has-cursor");
    gsap.set([r, d], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3" });
    const dx = gsap.quickTo(d, "x", { duration: 0.1, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.1, ease: "power3" });
    let shown = false;
    let current = "";

    const move = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.to([r, d], { opacity: 1, duration: 0.3 });
        gsap.set(r, { x: e.clientX, y: e.clientY });
      }
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
      const t = (e.target as HTMLElement | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      const word = t?.dataset.cursor ?? "";
      if (word !== current) {
        current = word;
        if (word) {
          label.current!.textContent = word;
          gsap.to(r, {
            width: 92,
            height: 92,
            backgroundColor: "#ff3b30",
            borderColor: "#ff3b30",
            duration: 0.45,
            ease: "power3.out",
          });
          gsap.to(label.current, { opacity: 1, duration: 0.25 });
          gsap.to(d, { scale: 0, duration: 0.25 });
        } else {
          gsap.to(r, {
            width: 38,
            height: 38,
            backgroundColor: "rgba(255,59,48,0)",
            borderColor: "rgba(255,59,48,0.9)",
            duration: 0.45,
            ease: "power3.out",
          });
          gsap.to(label.current, { opacity: 0, duration: 0.15 });
          gsap.to(d, { scale: 1, duration: 0.25 });
        }
      }
    };
    const leave = () => {
      shown = false;
      gsap.to([r, d], { opacity: 0, duration: 0.25 });
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[120] flex h-[38px] w-[38px] items-center justify-center rounded-full border border-accent/90 opacity-0"
      >
        <span ref={label} className="mono-label !text-[11px] font-medium text-dark opacity-0" />
      </div>
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[121] h-[6px] w-[6px] rounded-full bg-accent opacity-0"
      />
    </>
  );
}
