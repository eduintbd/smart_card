import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Employee } from "@/types/employee";
import { Card, CardContent } from "@/components/ui/card";
import { User, Loader2 } from "lucide-react";
import { ProfileHero } from "@/components/digital-card/ProfileHero";
import { BusinessGrid } from "@/components/digital-card/BusinessGrid";
import { ProjectList } from "@/components/digital-card/ProjectList";
import { ContactSection } from "@/components/digital-card/ContactSection";
import { SaveContactButton } from "@/components/digital-card/SaveContactButton";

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

// Custom redirect overrides: employee ID → external URL
const customRedirects: Record<string, string> = {
  '5ee5dcfd-b753-4bfd-b76c-61bc80a7f232': 'https://nfc-card-maker.vercel.app/',
};

export default function DigitalCard() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id && customRedirects[id]) {
      window.location.replace(customRedirects[id]);
      return;
    }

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

  if (loading) {
    return (
      <div className="dark min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="dark min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-xl font-semibold text-foreground mb-2">
              Card Not Found
            </h1>
            <p className="text-muted-foreground">
              This digital business card doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="dark min-h-screen bg-background">
      <div className="max-w-md mx-auto min-h-screen flex flex-col shadow-2xl">
        {/* Profile Hero */}
        <ProfileHero employee={employee} />

        {/* Divider */}
        <div className="h-px bg-border/30 mx-4" />

        {/* My Businesses */}
        <BusinessGrid />

        {/* Divider */}
        <div className="h-px bg-border/30 mx-4" />

        {/* Active Projects */}
        <ProjectList />

        {/* Divider */}
        <div className="h-px bg-border/30 mx-4" />

        {/* Contact Details */}
        <ContactSection employee={employee} />

        {/* Spacer to push save button content area */}
        <div className="flex-1" />

        {/* Save Contact - sticky bottom */}
        <SaveContactButton employee={employee} />
      </div>
    </div>
  );
}
