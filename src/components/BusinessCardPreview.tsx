import { Employee, EmployeeFormData } from "@/types/employee";
import { Mail, Phone, Globe, Linkedin, Twitter, Building2, Briefcase } from "lucide-react";

interface BusinessCardPreviewProps {
  employee: Partial<EmployeeFormData>;
}

export function BusinessCardPreview({ employee }: BusinessCardPreviewProps) {
  const fullName = [employee.firstName, employee.lastName].filter(Boolean).join(" ") || "Employee Name";
  
  return (
    <div className="relative group">
      {/* Card glow effect */}
      <div className="absolute -inset-1 bg-gradient-primary rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition-opacity duration-500" />
      
      {/* Main card */}
      <div className="relative bg-gradient-dark rounded-2xl p-8 text-primary-foreground overflow-hidden min-h-[320px] flex flex-col">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        {/* NFC indicator */}
        <div className="absolute top-4 right-4 flex items-center gap-2 text-xs text-primary-foreground/60">
          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          <span>NFC Ready</span>
        </div>
        
        {/* Content */}
        <div className="relative z-10 flex-1 flex flex-col">
          {/* Photo and name section */}
          <div className="flex items-start gap-5 mb-6">
            <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center text-2xl font-semibold shrink-0 shadow-glow">
              {employee.firstName?.[0]?.toUpperCase() || "?"}{employee.lastName?.[0]?.toUpperCase() || ""}
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-semibold tracking-tight truncate">{fullName}</h3>
              {employee.jobTitle && (
                <p className="text-primary text-sm font-medium mt-0.5">{employee.jobTitle}</p>
              )}
              {employee.department && (
                <p className="text-primary-foreground/60 text-sm">{employee.department}</p>
              )}
            </div>
          </div>
          
          {/* Company */}
          {employee.company && (
            <div className="flex items-center gap-2 text-primary-foreground/80 mb-4">
              <Building2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">{employee.company}</span>
            </div>
          )}
          
          {/* Contact info */}
          <div className="space-y-2.5 mt-auto">
            {employee.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <span className="text-primary-foreground/80 truncate">{employee.email}</span>
              </div>
            )}
            {employee.phone && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span className="text-primary-foreground/80">{employee.phone}</span>
              </div>
            )}
            {employee.website && (
              <div className="flex items-center gap-3 text-sm">
                <Globe className="w-4 h-4 text-primary shrink-0" />
                <span className="text-primary-foreground/80 truncate">{employee.website}</span>
              </div>
            )}
          </div>
          
          {/* Social links */}
          {(employee.linkedin || employee.twitter) && (
            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-primary-foreground/10">
              {employee.linkedin && (
                <div className="w-8 h-8 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer">
                  <Linkedin className="w-4 h-4" />
                </div>
              )}
              {employee.twitter && (
                <div className="w-8 h-8 rounded-lg bg-primary-foreground/10 flex items-center justify-center hover:bg-primary/20 transition-colors cursor-pointer">
                  <Twitter className="w-4 h-4" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
