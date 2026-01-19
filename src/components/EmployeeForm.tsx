import { useState } from "react";
import { EmployeeFormData } from "@/types/employee";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { User, Mail, Phone, PhoneCall, Briefcase, Building2, Globe, Linkedin, Twitter, Save } from "lucide-react";

interface EmployeeFormProps {
  initialData?: Partial<EmployeeFormData>;
  onSubmit: (data: EmployeeFormData) => void;
  onChange?: (data: Partial<EmployeeFormData>) => void;
  isLoading?: boolean;
}

export function EmployeeForm({ initialData, onSubmit, onChange, isLoading }: EmployeeFormProps) {
  const [formData, setFormData] = useState<Partial<EmployeeFormData>>(initialData || {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    homePhone: "",
    jobTitle: "",
    department: "",
    company: "",
    website: "",
    linkedin: "",
    twitter: "",
  });

  const handleChange = (field: keyof EmployeeFormData, value: string) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    onChange?.(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.firstName && formData.lastName && formData.email && formData.phone && formData.jobTitle && formData.company) {
      onSubmit(formData as EmployeeFormData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Personal Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Personal Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-sm font-medium">First Name *</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="firstName"
                placeholder="John"
                value={formData.firstName || ""}
                onChange={(e) => handleChange("firstName", e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName" className="text-sm font-medium">Last Name *</Label>
            <Input
              id="lastName"
              placeholder="Doe"
              value={formData.lastName || ""}
              onChange={(e) => handleChange("lastName", e.target.value)}
              required
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium">Email *</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="john@company.com"
              value={formData.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium">Phone *</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={formData.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="homePhone" className="text-sm font-medium">Home Phone</Label>
            <div className="relative">
              <PhoneCall className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="homePhone"
                type="tel"
                placeholder="+1 (555) 987-6543"
                value={formData.homePhone || ""}
                onChange={(e) => handleChange("homePhone", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Work Information */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Work Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="jobTitle" className="text-sm font-medium">Job Title *</Label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="jobTitle"
                placeholder="Software Engineer"
                value={formData.jobTitle || ""}
                onChange={(e) => handleChange("jobTitle", e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="department" className="text-sm font-medium">Department</Label>
            <Input
              id="department"
              placeholder="Engineering"
              value={formData.department || ""}
              onChange={(e) => handleChange("department", e.target.value)}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="company" className="text-sm font-medium">Company *</Label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="company"
              placeholder="Acme Inc."
              value={formData.company || ""}
              onChange={(e) => handleChange("company", e.target.value)}
              className="pl-10"
              required
            />
          </div>
        </div>
      </div>

      {/* Online Presence */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground/80 uppercase tracking-wider">Online Presence</h3>
        <div className="space-y-2">
          <Label htmlFor="website" className="text-sm font-medium">Website</Label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="website"
              type="url"
              placeholder="https://company.com"
              value={formData.website || ""}
              onChange={(e) => handleChange("website", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="linkedin" className="text-sm font-medium">LinkedIn</Label>
            <div className="relative">
              <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="linkedin"
                placeholder="linkedin.com/in/johndoe"
                value={formData.linkedin || ""}
                onChange={(e) => handleChange("linkedin", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="twitter" className="text-sm font-medium">Twitter</Label>
            <div className="relative">
              <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="twitter"
                placeholder="@johndoe"
                value={formData.twitter || ""}
                onChange={(e) => handleChange("twitter", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
        <Save className="w-4 h-4 mr-2" />
        {isLoading ? "Saving..." : "Save Employee Card"}
      </Button>
    </form>
  );
}
