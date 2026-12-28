import { useEffect, useState } from "react";
import StageCanvas from "@/components/StageCanvas";
import Cursor from "@/components/Cursor";
import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Anatomy from "@/components/Anatomy";
import Closeup from "@/components/Closeup";
import Showreel from "@/components/Showreel";
import Gallery from "@/components/Gallery";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import ProjectDrawer from "@/components/ProjectDrawer";
import { initScroll, ScrollTrigger } from "@/lib/scroll";
import type { Project } from "@/content";

export default function App() {
  const [ready, setReady] = useState(false);
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    initScroll();
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(() => window.setTimeout(refresh, 50));
    return () => window.removeEventListener("load", refresh);
  }, []);

  return (
    <>
      <StageCanvas />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Preloader
        onDone={() => {
          setReady(true);
          ScrollTrigger.refresh();
        }}
      />
      <main>
        <Hero ready={ready} />
        <About />
        <Anatomy />
        <Closeup />
        <Showreel />
        <Gallery onOpen={setProject} />
        <Contact />
      </main>
      <Footer />
      {project && <ProjectDrawer key={project.title} project={project} onClose={() => setProject(null)} />}
    </>
  );
}
