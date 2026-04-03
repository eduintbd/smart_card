import { Building2 } from "lucide-react";
import { BusinessCard } from "./BusinessCard";
import { BUSINESSES } from "@/data/founderBusinesses";

export function BusinessGrid() {
  if (BUSINESSES.length === 0) return null;

  return (
    <div className="px-4 py-6">
      <div className="flex items-center gap-2 mb-4">
        <Building2 className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          My Businesses
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {BUSINESSES.map((business, i) => (
          <BusinessCard key={business.name} business={business} index={i} />
        ))}
      </div>
    </div>
  );
}
