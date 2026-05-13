import { Nav } from "@/components/sections/nav";
import { Hero } from "@/components/sections/hero";
import { ContactStrip } from "@/components/sections/contact-strip";
import { About } from "@/components/sections/about";
import { AgentDemo } from "@/components/sections/agent-demo";
import { Projects } from "@/components/sections/projects";
import { ArchitectureViz } from "@/components/sections/architecture-viz";
import { Experience } from "@/components/sections/experience";
import { Skills } from "@/components/sections/skills";
import { ClientReach } from "@/components/sections/client-reach";
import { Credentials } from "@/components/sections/credentials";
import { Colophon } from "@/components/sections/colophon";
import { Footer } from "@/components/sections/footer";

export default function HomePage(): React.ReactElement {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <ContactStrip />
        <About />
        <AgentDemo />
        <Projects />
        <ArchitectureViz />
        <Experience />
        <Skills />
        <ClientReach />
        <Credentials />
        <Colophon />
      </main>
      <Footer />
    </>
  );
}
