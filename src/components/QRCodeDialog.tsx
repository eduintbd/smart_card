import { Employee } from "@/types/employee";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { generateVCard, generateDigitalCardUrl } from "@/utils/vCardGenerator";
import { generateQrReferralUrl } from "@/utils/referralIdGenerator";
import { QrCode, Link2, ExternalLink, Copy, Check, Sparkles } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

interface QRCodeDialogProps {
  employee: Employee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerateReferralId?: (employeeId: string) => Promise<string | null>;
}

export function QRCodeDialog({ employee, open, onOpenChange, onGenerateReferralId }: QRCodeDialogProps) {
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  if (!employee) return null;

  const vCardData = generateVCard(employee);
  const digitalCardUrl = generateDigitalCardUrl(employee.id);
  const referralUrl = employee.referralId ? generateQrReferralUrl(employee.referralId) : null;
  const employeeName = `${employee.firstName} ${employee.lastName}`;

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Copied!", description: "URL copied to clipboard." });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateReferralId = async () => {
    if (!onGenerateReferralId) return;
    setIsGenerating(true);
    await onGenerateReferralId(employee.id);
    setIsGenerating(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-primary" />
            QR Codes for {employeeName}
          </DialogTitle>
          <DialogDescription>
            Scan to save contact, view digital card, or track referrals
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="referral" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="referral">Referral</TabsTrigger>
            <TabsTrigger value="static">vCard</TabsTrigger>
            <TabsTrigger value="dynamic">Dynamic</TabsTrigger>
          </TabsList>

          <TabsContent value="referral" className="mt-4">
            <div className="flex flex-col items-center gap-4">
              {referralUrl ? (
                <>
                  <QRCodeDisplay
                    value={referralUrl}
                    size={180}
                    downloadFilename={`${employee.firstName}-${employee.lastName}-referral-qr`}
                  />
                  <div className="text-center text-sm text-muted-foreground max-w-xs">
                    <p className="font-medium text-foreground mb-1 flex items-center justify-center gap-1.5">
                      <ExternalLink className="w-4 h-4" />
                      Referral QR Code
                    </p>
                    <p>Links to eduintbd.ai/login with referral tracking. Pre-fills referral ID when scanned.</p>
                  </div>
                  <div className="w-full p-2 bg-muted rounded-lg flex items-center gap-2">
                    <p className="text-xs text-muted-foreground break-all flex-1">
                      {referralUrl}
                    </p>
                    <button
                      onClick={() => copyUrl(referralUrl)}
                      className="p-1.5 hover:bg-background rounded transition-colors"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4 text-muted-foreground" />
                      )}
                    </button>
                  </div>
                  <div className="text-xs font-mono bg-primary/10 text-primary px-3 py-1.5 rounded-md">
                    ID: {employee.referralId}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-3">No referral ID assigned yet.</p>
                  {onGenerateReferralId && (
                    <Button
                      onClick={handleGenerateReferralId}
                      disabled={isGenerating}
                      size="sm"
                      className="gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      {isGenerating ? "Generating..." : "Generate Referral ID"}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="static" className="mt-4">
            <div className="flex flex-col items-center gap-4">
              <QRCodeDisplay
                value={vCardData}
                size={180}
                downloadFilename={`${employee.firstName}-${employee.lastName}-vcard-qr`}
              />
              <div className="text-center text-sm text-muted-foreground max-w-xs">
                <p className="font-medium text-foreground mb-1">Static QR Code</p>
                <p>Contains all contact info embedded. Works offline, but data can't be updated once printed.</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="dynamic" className="mt-4">
            <div className="flex flex-col items-center gap-4">
              <QRCodeDisplay
                value={digitalCardUrl}
                size={180}
                downloadFilename={`${employee.firstName}-${employee.lastName}-dynamic-qr`}
              />
              <div className="text-center text-sm text-muted-foreground max-w-xs">
                <p className="font-medium text-foreground mb-1 flex items-center justify-center gap-1.5">
                  <Link2 className="w-4 h-4" />
                  Dynamic QR Code
                </p>
                <p>Links to digital card page. Info stays updated, requires internet connection.</p>
              </div>
              <div className="w-full p-2 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground break-all text-center">
                  {digitalCardUrl}
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
