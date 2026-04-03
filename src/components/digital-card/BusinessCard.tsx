import { ExternalLink } from "lucide-react";
import { BusinessItem } from "@/data/founderBusinesses";

interface BusinessCardProps {
  business: BusinessItem;
  index: number;
}

export function BusinessCard({ business, index }: BusinessCardProps) {
  const Icon = business.icon;

  return (
    <a
      href={business.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm p-4 transition-all duration-300 hover:border-primary/40 hover:shadow-lg hover:-translate-y-0.5 animate-fade-in"
      style={{ animationDelay: `${index * 80}ms`, animationFillMode: "both" }}
    >
      <div className="flex items-start gap-3">
        {/* Logo or Icon */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden"
          style={{ backgroundColor: business.logo ? "transparent" : `${business.color}15` }}
        >
          {business.logo ? (
            <img
              src={business.logo}
              alt={business.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <Icon className="w-5 h-5" style={{ color: business.color }} />
          )}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground text-sm truncate">
              {business.name}
            </h3>
            <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
          </div>
          <p className="text-muted-foreground text-xs mt-0.5">
            {business.description}
          </p>
        </div>
      </div>
    </a>
  );
}
