import Preloader from "@/components/layout/Preloader";
import Nav from "@/components/layout/Nav";
import Hero from "@/components/sections/Hero";
import Work from "@/components/sections/Work";
import Experiments from "@/components/sections/Experiments";
import Skills from "@/components/sections/Skills";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import ProjectPanel from "@/components/sections/ProjectPanel";
import CanvasRootClient from "@/components/canvas/CanvasRootClient";

export default function Home() {
  return (
    <>
      <Preloader />
      <CanvasRootClient />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Work />
        <div className="relative bg-void">
          <Experiments />
          <Skills />
          <About />
          <Contact />
        </div>
      </main>
      <ProjectPanel />
    </>
  );
}
