import { projects } from "@/lib/content";
import { Section } from "@/components/section";
import { ProjectCard } from "@/components/projects/project-card";

export function Projects(): React.ReactElement {
  return (
    <Section
      id="projects"
      eyebrow="// 04 · Projects"
      title="Five recent engagements, each shipped to production."
      description="Click any project to expand the bullets. Each card is interactive: the viz on the right runs live in the browser."
    >
      <div className="flex flex-col gap-8 sm:gap-10">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  );
}
