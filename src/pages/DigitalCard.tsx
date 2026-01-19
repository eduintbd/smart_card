import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Employee } from "@/types/employee";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Mail, 
  Phone, 
  PhoneCall,
  Globe, 
  Linkedin, 
  Twitter, 
  Building2, 
  Briefcase,
  Download,
  User,
  Loader2
} from "lucide-react";

function mapRowToEmployee(row: any): Employee {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    homePhone: row.home_phone,
    jobTitle: row.job_title,
    department: row.department,
    company: row.company,
    website: row.website,
    linkedin: row.linkedin,
    twitter: row.twitter,
    photoUrl: row.photo_url,
    nfcCardId: row.nfc_card_id,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export default function DigitalCard() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEmployee() {
      if (!id) {
        setError("No employee ID provided");
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("employees")
        .select("*")
        .eq("id", id)
        .single();

      if (fetchError || !data) {
        setError("Employee not found");
        setLoading(false);
        return;
      }

      setEmployee(mapRowToEmployee(data));
      setLoading(false);
    }

    fetchEmployee();
  }, [id]);

  const generateVCard = () => {
    if (!employee) return;

    const vCard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${employee.lastName};${employee.firstName};;;`,
      `FN:${employee.firstName} ${employee.lastName}`,
      `ORG:${employee.company}`,
      `TITLE:${employee.jobTitle}`,
      `TEL;TYPE=WORK,VOICE:${employee.phone}`,
      employee.homePhone ? `TEL;TYPE=HOME,VOICE:${employee.homePhone}` : "",
      `EMAIL;TYPE=WORK:${employee.email}`,
      employee.website ? `URL:${employee.website}` : "",
      employee.linkedin ? `X-SOCIALPROFILE;TYPE=linkedin:${employee.linkedin}` : "",
      employee.twitter ? `X-SOCIALPROFILE;TYPE=twitter:${employee.twitter}` : "",
      "END:VCARD"
    ].filter(Boolean).join("\n");

    const blob = new Blob([vCard], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${employee.firstName}_${employee.lastName}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-xl font-semibold text-foreground mb-2">Card Not Found</h1>
            <p className="text-muted-foreground">
              This digital business card doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center p-4">
      <Card className="max-w-md w-full overflow-hidden shadow-xl">
        {/* Header with gradient */}
        <div 
          className="h-32 relative"
          style={{ background: "var(--gradient-primary)" }}
        >
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div className="w-24 h-24 rounded-full border-4 border-card bg-card overflow-hidden shadow-lg">
              {employee.photoUrl ? (
                <img
                  src={employee.photoUrl}
                  alt={`${employee.firstName} ${employee.lastName}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary" />
                </div>
              )}
            </div>
          </div>
        </div>

        <CardContent className="pt-16 pb-6 text-center">
          {/* Name and Title */}
          <h1 className="text-2xl font-bold text-foreground">
            {employee.firstName} {employee.lastName}
          </h1>
          <p className="text-primary font-medium mt-1">{employee.jobTitle}</p>
          
          <div className="flex items-center justify-center gap-2 mt-2 text-muted-foreground">
            <Building2 className="w-4 h-4" />
            <span className="text-sm">{employee.company}</span>
          </div>
          
          <div className="flex items-center justify-center gap-2 mt-1 text-muted-foreground">
            <Briefcase className="w-4 h-4" />
            <span className="text-sm">{employee.department}</span>
          </div>

          {/* Contact Info */}
          <div className="mt-6 space-y-3">
            <a 
              href={`mailto:${employee.email}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm text-foreground">{employee.email}</span>
            </a>

            <a 
              href={`tel:${employee.phone}`}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Phone className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <span className="text-xs text-muted-foreground">Work</span>
                <p className="text-sm text-foreground">{employee.phone}</p>
              </div>
            </a>

            {employee.homePhone && (
              <a 
                href={`tel:${employee.homePhone}`}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <PhoneCall className="w-5 h-5 text-primary" />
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
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm text-foreground truncate">{employee.website.replace(/^https?:\/\//, '')}</span>
              </a>
            )}
          </div>

          {/* Social Links */}
          {(employee.linkedin || employee.twitter) && (
            <div className="flex justify-center gap-3 mt-6">
              {employee.linkedin && (
                <a
                  href={employee.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-full bg-[#0077B5]/10 hover:bg-[#0077B5]/20 flex items-center justify-center transition-colors"
                >
                  <Linkedin className="w-5 h-5 text-[#0077B5]" />
                </a>
              )}
              {employee.twitter && (
                <a
                  href={employee.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 rounded-full bg-[#1DA1F2]/10 hover:bg-[#1DA1F2]/20 flex items-center justify-center transition-colors"
                >
                  <Twitter className="w-5 h-5 text-[#1DA1F2]" />
                </a>
              )}
            </div>
          )}

          {/* Save Contact Button */}
          <Button 
            onClick={generateVCard}
            className="w-full mt-6"
            size="lg"
          >
            <Download className="w-4 h-4 mr-2" />
            Save to Contacts
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
