import { useEffect, useRef } from "react";
import { Stage, stageRef } from "@/lib/stage";

/** One fixed, transparent WebGL canvas above the section backgrounds, below the UI copy. */
export default function StageCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stage: Stage | null = null;
    try {
      stage = new Stage(ref.current!);
      stageRef.current = stage;
    } catch (err) {
      console.warn("WebGL is unavailable, the portrait stage is disabled.", err);
    }
    return () => {
      stage?.destroy();
      stageRef.current = null;
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] h-full w-full" />;
}
