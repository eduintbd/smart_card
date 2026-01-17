import { useState } from "react";
import { Employee } from "@/types/employee";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit2, Trash2, Nfc, Mail, Phone, CreditCard, QrCode, Link2, Copy, Check } from "lucide-react";
import { QRCodeDialog } from "./QRCodeDialog";
import { generateQrReferralUrl } from "@/utils/referralIdGenerator";
import { useToast } from "@/hooks/use-toast";

interface EmployeeCardProps {
  employee: Employee;
  onEdit: (employee: Employee) => void;
  onDelete: (id: string) => void;
  onTagNfc: (employee: Employee) => void;
  onGenerateReferralId?: (employeeId: string) => Promise<string | null>;
}

export function EmployeeCard({ employee, onEdit, onDelete, onTagNfc, onGenerateReferralId }: EmployeeCardProps) {
  const [qrDialogOpen, setQrDialogOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const initials = `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase();
  const hasNfcCard = !!employee.nfcCardId;
  const hasReferralId = !!employee.referralId;

  const copyReferralLink = async () => {
    if (!employee.referralId) return;
    const url = generateQrReferralUrl(employee.referralId);
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({
      title: "Link copied!",
      description: "Referral link copied to clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-card-hover animate-fade-in">
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-primary" />
      
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-primary-foreground font-semibold shrink-0">
            {initials}
          </div>
          
          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate">
              {employee.firstName} {employee.lastName}
            </h3>
            <p className="text-sm text-primary font-medium">{employee.jobTitle}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{employee.department}</p>
          </div>
          
          {/* QR Code button */}
          <button
            onClick={() => setQrDialogOpen(true)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors bg-primary/10 text-primary hover:bg-primary/20"
            title="View QR Codes"
          >
            <QrCode className="w-4 h-4" />
          </button>
          
          {/* NFC indicator - clickable */}
          <button
            onClick={() => onTagNfc(employee)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              hasNfcCard
                ? "bg-primary/10 text-primary hover:bg-primary/20"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
            title={hasNfcCard ? "NFC Card Tagged - Click to manage" : "Click to tag NFC card"}
          >
            {hasNfcCard ? (
              <Nfc className="w-4 h-4" />
            ) : (
              <CreditCard className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Referral ID Badge */}
        {hasReferralId && (
          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 rounded-md text-xs font-mono text-primary">
              <Link2 className="w-3 h-3" />
              {employee.referralId}
            </div>
            <button
              onClick={copyReferralLink}
              className="p-1 rounded hover:bg-muted transition-colors"
              title="Copy referral link"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </button>
          </div>
        )}
        
        {/* Contact info */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="w-3.5 h-3.5" />
            <span className="truncate">{employee.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="w-3.5 h-3.5" />
            <span>{employee.phone}</span>
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={() => onEdit(employee)}
          >
            <Edit2 className="w-3.5 h-3.5 mr-1.5" />
            Edit
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => onDelete(employee.id)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* QR Code Dialog */}
      <QRCodeDialog
        employee={employee}
        open={qrDialogOpen}
        onOpenChange={setQrDialogOpen}
        onGenerateReferralId={onGenerateReferralId}
      />
    </Card>
  );
}
