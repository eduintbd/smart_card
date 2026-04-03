import { Rocket } from "lucide-react";
import { ProjectCard } from "./ProjectCard";
import { PROJECTS } from "@/data/founderBusinesses";

export function ProjectList() {
  if (PROJECTS.length === 0) return null;

  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-2 mb-4">
        <Rocket className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          Active Projects
        </h2>
      </div>
      <div className="space-y-2">
        {PROJECTS.map((project, i) => (
          <ProjectCard key={project.name} project={project} index={i} />
        ))}
      </div>
    </div>
  );
}
