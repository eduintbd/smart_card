import {
  Mail,
  Phone,
  PhoneCall,
  Globe,
  Linkedin,
  Twitter,
  MessageCircle,
} from "lucide-react";
import { Employee } from "@/types/employee";

interface ContactSectionProps {
  employee: Employee;
}

export function ContactSection({ employee }: ContactSectionProps) {
  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          Get in Touch
        </h2>
      </div>

      <div className="space-y-2">
        <a
          href={`mailto:${employee.email}`}
          className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/30 hover:border-primary/30 transition-all duration-200"
        >
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Mail className="w-4 h-4 text-primary" />
          </div>
          <span className="text-sm text-foreground truncate">
            {employee.email}
          </span>
        </a>

        <a
          href={`tel:${employee.phone}`}
          className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/30 hover:border-primary/30 transition-all duration-200"
        >
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Phone className="w-4 h-4 text-primary" />
          </div>
          <div className="text-left">
            <span className="text-xs text-muted-foreground">Work</span>
            <p className="text-sm text-foreground">{employee.phone}</p>
          </div>
        </a>

        {employee.homePhone && (
          <a
            href={`tel:${employee.homePhone}`}
            className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/30 hover:border-primary/30 transition-all duration-200"
          >
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
              <PhoneCall className="w-4 h-4 text-primary" />
            </div>
            <div className="text-left">
              <span className="text-xs text-muted-foreground">Home</span>
              <p className="text-sm text-foreground">{employee.homePhone}</p>
            </div>
          </a>
        )}

        {employee.website && (
          <a
            href={employee.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/30 hover:border-primary/30 transition-all duration-200"
          >
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
              <Globe className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-foreground truncate">
              {employee.website.replace(/^https?:\/\//, "")}
            </span>
          </a>
        )}
      </div>

      {/* Social Links */}
      {(employee.linkedin || employee.twitter) && (
        <div className="flex justify-center gap-3 mt-5">
          {employee.linkedin && (
            <a
              href={employee.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-full bg-[#0077B5]/10 hover:bg-[#0077B5]/20 flex items-center justify-center transition-colors"
            >
              <Linkedin className="w-5 h-5 text-[#0077B5]" />
            </a>
          )}
          {employee.twitter && (
            <a
              href={employee.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-full bg-[#1DA1F2]/10 hover:bg-[#1DA1F2]/20 flex items-center justify-center transition-colors"
            >
              <Twitter className="w-5 h-5 text-[#1DA1F2]" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
