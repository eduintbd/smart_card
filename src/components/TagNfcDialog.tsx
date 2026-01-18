import { useState, useEffect } from "react";
import { Employee } from "@/types/employee";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Nfc, CreditCard, Check, X, Loader2, Smartphone, Pencil, ExternalLink, Link2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { nfcService } from "@/services/nfcService";
import { generateNfcReferralUrl } from "@/utils/referralIdGenerator";

interface TagNfcDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employee: Employee | null;
  onTagCard: (employeeId: string, nfcCardId: string) => Promise<boolean>;
  onUntagCard: (employeeId: string) => Promise<boolean>;
}

export function TagNfcDialog({
  open,
  onOpenChange,
  employee,
  onTagCard,
  onUntagCard,
}: TagNfcDialogProps) {
  const [nfcCardId, setNfcCardId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [nfcSupported, setNfcSupported] = useState(false);
  const [activeTab, setActiveTab] = useState<"manage" | "write">("manage");
  const [writeMode, setWriteMode] = useState<"digital" | "referral">("referral");
  const { toast } = useToast();

  useEffect(() => {
    setNfcSupported(nfcService.isSupported());
  }, []);

  useEffect(() => {
    if (!open) {
      setNfcCardId("");
      setIsScanning(false);
      setIsWriting(false);
      setActiveTab("manage");
      setWriteMode("referral");
    }
  }, [open]);

  const startNfcScan = async () => {
    if (!nfcService.isSupported()) {
      toast({
        title: "NFC Not Supported",
        description: nfcService.getSupportMessage(),
        variant: "destructive",
      });
      return;
    }

    setIsScanning(true);
    toast({
      title: "Ready to Scan",
      description: "Hold the NFC card near your device...",
    });

    try {
      const result = await nfcService.scanCard();
      setNfcCardId(result.cardId);
      toast({
        title: "Card Detected",
        description: `Card ID: ${result.cardId}`,
      });
    } catch (error: any) {
      toast({
        title: "Scan Error",
        description: error.message || "Could not scan the NFC card.",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const handleWriteToCard = async () => {
    if (!employee) return;

    if (!nfcService.isWriteSupported()) {
      toast({
        title: "NFC Writing Not Supported",
        description: nfcService.getSupportMessage(),
        variant: "destructive",
      });
      return;
    }

    setIsWriting(true);
    
    // Choose URL based on write mode
    let cardUrl: string;
    let successMessage: string;
    
    if (writeMode === "referral" && employee.referralId) {
      cardUrl = generateNfcReferralUrl(employee.referralId);
      successMessage = "Referral link written to NFC card.";
    } else {
      cardUrl = `${window.location.origin}/card/${employee.id}`;
      successMessage = "Digital business card written to NFC card.";
    }

    toast({
      title: "Ready to Write",
      description: "Hold a blank NFC card near your device...",
    });

    try {
      await nfcService.writeUrl(cardUrl);
      toast({
        title: "Success!",
        description: successMessage,
      });
    } catch (error: any) {
      toast({
        title: "Write Error",
        description: error.message || "Could not write to the NFC card.",
        variant: "destructive",
      });
    } finally {
      setIsWriting(false);
    }
  };

  const handleTagCard = async () => {
    if (!employee || !nfcCardId.trim()) return;
    setIsLoading(true);
    const success = await onTagCard(employee.id, nfcCardId.trim());
    setIsLoading(false);
    if (success) {
      setNfcCardId("");
      onOpenChange(false);
    }
  };

  const handleUntagCard = async () => {
    if (!employee) return;
    setIsLoading(true);
    const success = await onUntagCard(employee.id);
    setIsLoading(false);
    if (success) {
      onOpenChange(false);
    }
  };

  const hasExistingCard = employee?.nfcCardId;
  const digitalCardUrl = employee ? `${window.location.origin}/card/${employee.id}` : "";
  const referralUrl = employee?.referralId ? generateNfcReferralUrl(employee.referralId) : null;
  const activeUrl = writeMode === "referral" && referralUrl ? referralUrl : digitalCardUrl;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Nfc className="w-5 h-5 text-primary" />
            NFC Card Management
          </DialogTitle>
          <DialogDescription>
            Manage NFC card for {employee?.firstName} {employee?.lastName}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "manage" | "write")} className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manage">
              <CreditCard className="w-4 h-4 mr-2" />
              {hasExistingCard ? "Manage" : "Tag Card"}
            </TabsTrigger>
            <TabsTrigger value="write">
              <Pencil className="w-4 h-4 mr-2" />
              Write to Card
            </TabsTrigger>
          </TabsList>

          {/* Manage/Tag Card Tab */}
          <TabsContent value="manage" className="space-y-4 mt-4">
            {hasExistingCard ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">Current Card ID</p>
                    <p className="text-sm text-muted-foreground font-mono truncate">
                      {employee?.nfcCardId}
                    </p>
                  </div>
                  <Check className="w-5 h-5 text-primary" />
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onOpenChange(false)}
                  >
                    Close
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={handleUntagCard}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <X className="w-4 h-4 mr-2" />
                    )}
                    Remove Card
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Manual Entry - Primary when NFC not supported */}
                <div className="space-y-2">
                  <Label htmlFor="nfc-card-id">NFC Card ID</Label>
                  <Input
                    id="nfc-card-id"
                    placeholder="e.g. 04A3B2C1D0E9F8"
                    value={nfcCardId}
                    onChange={(e) => setNfcCardId(e.target.value.toUpperCase())}
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the card's unique ID (usually printed on the card or use an NFC reader app)
                  </p>
                </div>

                {/* NFC Scan Button - Only shown when supported */}
                {nfcSupported && (
                  <>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">or scan with NFC</span>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      className="w-full h-16 flex-col gap-1 border-dashed border-2"
                      onClick={startNfcScan}
                      disabled={isScanning}
                    >
                      {isScanning ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin text-primary" />
                          <span className="text-xs">Hold card near device...</span>
                        </>
                      ) : (
                        <>
                          <Smartphone className="w-6 h-6 text-primary" />
                          <span className="text-xs">Tap to Scan NFC Card</span>
                        </>
                      )}
                    </Button>
                  </>
                )}

                {!nfcSupported && (
                  <p className="text-xs text-muted-foreground text-center bg-secondary/50 p-2 rounded">
                    💡 {nfcService.getSupportMessage()}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onOpenChange(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleTagCard}
                    disabled={isLoading || !nfcCardId.trim()}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <CreditCard className="w-4 h-4 mr-2" />
                    )}
                    Tag Card
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Write to Card Tab */}
          <TabsContent value="write" className="space-y-4 mt-4">
            {/* Write Mode Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">What to write:</Label>
              <RadioGroup
                value={writeMode}
                onValueChange={(v) => setWriteMode(v as "digital" | "referral")}
                className="space-y-2"
              >
                <div className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${writeMode === "referral" ? "border-primary bg-primary/5" : "border-border"}`}>
                  <RadioGroupItem value="referral" id="referral" disabled={!referralUrl} />
                  <Label htmlFor="referral" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-primary" />
                      <span className="font-medium">Referral Link</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {referralUrl ? "Links to eduintbd.ai/login with referral tracking" : "No referral ID available"}
                    </p>
                  </Label>
                </div>
                <div className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${writeMode === "digital" ? "border-primary bg-primary/5" : "border-border"}`}>
                  <RadioGroupItem value="digital" id="digital" />
                  <Label htmlFor="digital" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-primary" />
                      <span className="font-medium">Digital Business Card</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Links to contact info page
                    </p>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* URL Preview */}
            <div className="p-3 bg-secondary/50 rounded-lg">
              <p className="text-xs text-muted-foreground mb-2">URL to be written:</p>
              <div className="flex items-center gap-2 p-2 bg-background rounded border text-xs font-mono text-muted-foreground overflow-hidden">
                <span className="truncate flex-1">{activeUrl}</span>
                <a 
                  href={activeUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="shrink-0 text-primary hover:text-primary/80"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <Button
              className="w-full h-16"
              onClick={handleWriteToCard}
              disabled={isWriting || (writeMode === "referral" && !referralUrl)}
            >
              {isWriting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Hold card near device...
                </>
              ) : (
                <>
                  <Pencil className="w-5 h-5 mr-2" />
                  Write {writeMode === "referral" ? "Referral Link" : "Digital Card"} to NFC
                </>
              )}
            </Button>

            {!nfcSupported && (
              <p className="text-xs text-muted-foreground text-center bg-secondary/50 p-2 rounded">
                💡 Writing to NFC cards requires Chrome on Android or the native mobile app.
              </p>
            )}

            <p className="text-xs text-muted-foreground text-center">
              Works with blank NTAG213/215/216 or similar NFC cards
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
