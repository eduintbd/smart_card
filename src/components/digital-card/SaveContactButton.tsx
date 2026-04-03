import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Employee } from "@/types/employee";

interface SaveContactButtonProps {
  employee: Employee;
}

export function SaveContactButton({ employee }: SaveContactButtonProps) {
  const handleSave = () => {
    const vCard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${employee.lastName};${employee.firstName};;;`,
      `FN:${employee.firstName} ${employee.lastName}`,
      `ORG:${employee.company}`,
      `TITLE:${employee.jobTitle}`,
      `TEL;TYPE=WORK,VOICE:${employee.phone}`,
      employee.homePhone
        ? `TEL;TYPE=HOME,VOICE:${employee.homePhone}`
        : "",
      `EMAIL;TYPE=WORK:${employee.email}`,
      employee.website ? `URL:${employee.website}` : "",
      employee.linkedin
        ? `X-SOCIALPROFILE;TYPE=linkedin:${employee.linkedin}`
        : "",
      employee.twitter
        ? `X-SOCIALPROFILE;TYPE=twitter:${employee.twitter}`
        : "",
      "END:VCARD",
    ]
      .filter(Boolean)
      .join("\n");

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

  return (
    <div className="sticky bottom-0 px-4 py-4 bg-background/80 backdrop-blur-md border-t border-border/30">
      <Button
        onClick={handleSave}
        className="w-full h-12 text-base font-semibold"
        size="lg"
        style={{
          background:
            "linear-gradient(135deg, hsl(174 62% 47%) 0%, hsl(199 89% 48%) 100%)",
        }}
      >
        <Download className="w-5 h-5 mr-2" />
        Save to Contacts
      </Button>
    </div>
  );
}
