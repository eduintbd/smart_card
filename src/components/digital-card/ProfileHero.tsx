import { User, MapPin } from "lucide-react";
import { Employee } from "@/types/employee";

interface ProfileHeroProps {
  employee: Employee;
}

export function ProfileHero({ employee }: ProfileHeroProps) {
  const fullName = `${employee.firstName} ${employee.lastName}`;

  return (
    <div className="relative overflow-hidden">
      {/* Gradient background */}
      <div
        className="h-48 relative"
        style={{
          background:
            "linear-gradient(135deg, hsl(222 47% 11%) 0%, hsl(174 62% 47% / 0.3) 50%, hsl(222 47% 11%) 100%)",
        }}
      >
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-primary/10 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-primary/5 translate-y-1/2 -translate-x-1/2" />
      </div>

      {/* Profile photo */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" style={{ top: "120px" }}>
        <div className="w-28 h-28 rounded-full border-4 border-background overflow-hidden shadow-lg ring-4 ring-primary/20">
          {employee.photoUrl ? (
            <img
              src={employee.photoUrl}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <User className="w-12 h-12 text-primary" />
            </div>
          )}
        </div>
      </div>

      {/* Name & title */}
      <div className="pt-20 pb-4 text-center px-4">
        <h1 className="text-3xl font-bold text-foreground font-display tracking-tight">
          {fullName}
        </h1>
        <p className="text-primary font-medium mt-1 text-lg">
          {employee.jobTitle}
        </p>
        <p className="text-muted-foreground text-sm mt-1">
          {employee.company}
          {employee.department && ` · ${employee.department}`}
        </p>

        {/* Office addresses */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-start justify-center gap-2 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3 mt-0.5 text-primary shrink-0" />
            <span>New York: 1 Morning Side Drive, NY-10025</span>
          </div>
          <div className="flex items-start justify-center gap-2 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3 mt-0.5 text-primary shrink-0" />
            <span>Dhaka: 264 Elephant Road, Dhaka-1205</span>
          </div>
        </div>
      </div>
    </div>
  );
}
