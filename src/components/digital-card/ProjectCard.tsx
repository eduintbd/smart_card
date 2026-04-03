import { ExternalLink } from "lucide-react";
import { ProjectItem } from "@/data/founderBusinesses";

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const Icon = project.icon;

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 p-3 rounded-lg border border-border/30 bg-card/30 transition-all duration-300 hover:bg-card/60 hover:border-primary/30 animate-fade-in"
      style={{
        animationDelay: `${400 + index * 80}ms`,
        animationFillMode: "both",
        borderLeftWidth: "3px",
        borderLeftColor: project.color,
      }}
    >
      <div
        className="w-8 h-8 rounded-md flex items-center justify-center shrink-0 overflow-hidden"
        style={{ backgroundColor: project.logo ? "transparent" : `${project.color}15` }}
      >
        {project.logo ? (
          <img
            src={project.logo}
            alt={project.name}
            className="w-full h-full object-contain"
          />
        ) : (
          <Icon className="w-4 h-4" style={{ color: project.color }} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-medium text-foreground text-sm truncate">
          {project.name}
        </h3>
        <p className="text-muted-foreground text-xs">{project.description}</p>
      </div>

      <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </a>
  );
}
