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
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Nfc, 
  CreditCard, 
  Check, 
  X, 
  Loader2, 
  Smartphone, 
  Pencil, 
  ExternalLink, 
  Link2,
  Scan,
  Zap,
  Shield,
  HardDrive,
  Activity,
  Layers
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { nfcService, NfcScanResult } from "@/services/nfcService";
import { generateNfcReferralUrl } from "@/utils/referralIdGenerator";
import { compareTags } from "@/utils/tagAnalyzer";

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
  const [isContinuousScanning, setIsContinuousScanning] = useState(false);
  const [nfcSupported, setNfcSupported] = useState(false);
  const [activeTab, setActiveTab] = useState<"manage" | "write" | "compare">("manage");
  const [writeMode, setWriteMode] = useState<"digital" | "referral">("referral");
  const [lastScanResult, setLastScanResult] = useState<NfcScanResult | null>(null);
  const [compareTag1, setCompareTag1] = useState<NfcScanResult | null>(null);
  const [compareTag2, setCompareTag2] = useState<NfcScanResult | null>(null);
  const [bulkProgress, setBulkProgress] = useState<{ completed: number; total: number } | null>(null);
  const [scannedCards, setScannedCards] = useState<NfcScanResult[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setNfcSupported(nfcService.isSupported());
  }, []);

  useEffect(() => {
    if (!open) {
      setNfcCardId("");
      setIsScanning(false);
      setIsWriting(false);
      setIsContinuousScanning(false);
      setActiveTab("manage");
      setWriteMode("referral");
      setLastScanResult(null);
      setCompareTag1(null);
      setCompareTag2(null);
      setBulkProgress(null);
      setScannedCards([]);
      nfcService.stopContinuousScan();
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
      setLastScanResult(result);
      toast({
        title: "Card Detected",
        description: `${result.tagSpecs.technology} - ${result.tagSpecs.capacityFormatted}`,
      });
    } catch (error: unknown) {
      toast({
        title: "Scan Error",
        description: error instanceof Error ? error.message : "Could not scan the NFC card.",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  };

  const startContinuousScan = async () => {
    if (!nfcService.isSupported()) return;

    setIsContinuousScanning(true);
    setScannedCards([]);
    
    toast({
      title: "Continuous Scan Mode",
      description: "Scanning for multiple cards. Hold each card briefly.",
    });

    await nfcService.startContinuousScan({
      onCardScanned: (result) => {
        setScannedCards(prev => {
          // Avoid duplicates
          if (prev.some(c => c.cardId === result.cardId)) return prev;
          return [...prev, result];
        });
        toast({
          title: `Card ${scannedCards.length + 1} Scanned`,
          description: `ID: ${result.cardId}`,
        });
      },
      onError: (error) => {
        toast({
          title: "Scan Error",
          description: error.message,
          variant: "destructive",
        });
      },
      onComplete: () => {
        setIsContinuousScanning(false);
      },
    });
  };

  const stopContinuousScan = () => {
    nfcService.stopContinuousScan();
    setIsContinuousScanning(false);
  };

  const scanForCompare = async (slot: 1 | 2) => {
    if (!nfcService.isSupported()) return;

    setIsScanning(true);
    try {
      const result = await nfcService.scanCard();
      if (slot === 1) {
        setCompareTag1(result);
      } else {
        setCompareTag2(result);
      }
      toast({
        title: `Tag ${slot} Scanned`,
        description: result.tagSpecs.technology,
      });
    } catch (error: unknown) {
      toast({
        title: "Scan Error",
        description: error instanceof Error ? error.message : "Could not scan.",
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
      const result = await nfcService.writeUrl(cardUrl);
      toast({
        title: "Success!",
        description: `${successMessage} (${result.durationMs}ms)`,
      });
    } catch (error: unknown) {
      toast({
        title: "Write Error",
        description: error instanceof Error ? error.message : "Could not write to the NFC card.",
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

  const comparisonResult = compareTag1 && compareTag2 
    ? compareTags(compareTag1.tagSpecs, compareTag2.tagSpecs)
    : null;

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getSecurityBadge = (level: string) => {
    switch (level) {
      case 'high': return <Badge variant="default" className="bg-green-500">High</Badge>;
      case 'medium': return <Badge variant="default" className="bg-yellow-500">Medium</Badge>;
      case 'low': return <Badge variant="secondary">Low</Badge>;
      default: return <Badge variant="outline">None</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Nfc className="w-5 h-5 text-primary" />
            NFC Card Management
          </DialogTitle>
          <DialogDescription>
            Manage NFC card for {employee?.firstName} {employee?.lastName}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "manage" | "write" | "compare")} className="mt-2">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="manage">
              <CreditCard className="w-4 h-4 mr-2" />
              {hasExistingCard ? "Manage" : "Tag"}
            </TabsTrigger>
            <TabsTrigger value="write">
              <Pencil className="w-4 h-4 mr-2" />
              Write
            </TabsTrigger>
            <TabsTrigger value="compare">
              <Layers className="w-4 h-4 mr-2" />
              Compare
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
                {/* Manual Entry */}
                <div className="space-y-2">
                  <Label htmlFor="nfc-card-id">NFC Card ID</Label>
                  <Input
                    id="nfc-card-id"
                    placeholder="e.g. 04A3B2C1D0E9F8"
                    value={nfcCardId}
                    onChange={(e) => setNfcCardId(e.target.value.toUpperCase())}
                    className="font-mono"
                  />
                </div>

                {/* Tag Specifications Display */}
                {lastScanResult && (
                  <div className="p-3 bg-secondary/50 rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Tag Specifications</span>
                      <span className={`text-sm font-bold ${getQualityColor(lastScanResult.qualityMetrics.qualityScore)}`}>
                        Quality: {lastScanResult.qualityMetrics.qualityScore}%
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Zap className="w-3 h-3 text-muted-foreground" />
                        <span>{lastScanResult.tagSpecs.technology}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <HardDrive className="w-3 h-3 text-muted-foreground" />
                        <span>{lastScanResult.tagSpecs.capacityFormatted}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Shield className="w-3 h-3 text-muted-foreground" />
                        <span>Security: {lastScanResult.tagSpecs.securityLevel}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity className="w-3 h-3 text-muted-foreground" />
                        <span>{lastScanResult.qualityMetrics.durationMs}ms</span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground">
                      {lastScanResult.tagSpecs.compatibilityNotes}
                    </p>
                  </div>
                )}

                {/* NFC Scan Buttons */}
                {nfcSupported && (
                  <>
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">or scan</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        className="h-14 flex-col gap-1 border-dashed"
                        onClick={startNfcScan}
                        disabled={isScanning || isContinuousScanning}
                      >
                        {isScanning ? (
                          <Loader2 className="w-5 h-5 animate-spin text-primary" />
                        ) : (
                          <Smartphone className="w-5 h-5 text-primary" />
                        )}
                        <span className="text-xs">Single Scan</span>
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="h-14 flex-col gap-1 border-dashed"
                        onClick={isContinuousScanning ? stopContinuousScan : startContinuousScan}
                        disabled={isScanning}
                      >
                        {isContinuousScanning ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                            <span className="text-xs">Stop ({scannedCards.length})</span>
                          </>
                        ) : (
                          <>
                            <Scan className="w-5 h-5 text-orange-500" />
                            <span className="text-xs">Multi Scan</span>
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Continuous Scan Results */}
                    {scannedCards.length > 0 && (
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {scannedCards.map((card, idx) => (
                          <div key={card.cardId} className="flex items-center justify-between p-2 bg-secondary/30 rounded text-xs">
                            <span className="font-mono">{card.cardId}</span>
                            <Badge variant="outline">{card.tagSpecs.technology}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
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
                      {referralUrl ? "Links to login with referral tracking" : "No referral ID"}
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

            {/* Bulk Progress */}
            {bulkProgress && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{bulkProgress.completed}/{bulkProgress.total}</span>
                </div>
                <Progress value={(bulkProgress.completed / bulkProgress.total) * 100} />
              </div>
            )}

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
                  Write {writeMode === "referral" ? "Referral Link" : "Digital Card"}
                </>
              )}
            </Button>

            {!nfcSupported && (
              <p className="text-xs text-muted-foreground text-center bg-secondary/50 p-2 rounded">
                💡 Writing requires Chrome on Android or native app.
              </p>
            )}
          </TabsContent>

          {/* Compare Tab */}
          <TabsContent value="compare" className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Scan two tags to compare their specifications.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {/* Tag 1 */}
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full h-20 flex-col gap-1"
                  onClick={() => scanForCompare(1)}
                  disabled={isScanning}
                >
                  {compareTag1 ? (
                    <>
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-xs font-mono">{compareTag1.cardId.slice(0, 8)}...</span>
                    </>
                  ) : (
                    <>
                      <Nfc className="w-5 h-5 text-primary" />
                      <span className="text-xs">Scan Tag 1</span>
                    </>
                  )}
                </Button>
                
                {compareTag1 && (
                  <div className="p-2 bg-secondary/30 rounded text-xs space-y-1">
                    <p><strong>{compareTag1.tagSpecs.technology}</strong></p>
                    <p>{compareTag1.tagSpecs.capacityFormatted}</p>
                    <div className="flex items-center gap-1">
                      <span>Security:</span>
                      {getSecurityBadge(compareTag1.tagSpecs.securityLevel)}
                    </div>
                  </div>
                )}
              </div>

              {/* Tag 2 */}
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full h-20 flex-col gap-1"
                  onClick={() => scanForCompare(2)}
                  disabled={isScanning}
                >
                  {compareTag2 ? (
                    <>
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-xs font-mono">{compareTag2.cardId.slice(0, 8)}...</span>
                    </>
                  ) : (
                    <>
                      <Nfc className="w-5 h-5 text-primary" />
                      <span className="text-xs">Scan Tag 2</span>
                    </>
                  )}
                </Button>
                
                {compareTag2 && (
                  <div className="p-2 bg-secondary/30 rounded text-xs space-y-1">
                    <p><strong>{compareTag2.tagSpecs.technology}</strong></p>
                    <p>{compareTag2.tagSpecs.capacityFormatted}</p>
                    <div className="flex items-center gap-1">
                      <span>Security:</span>
                      {getSecurityBadge(compareTag2.tagSpecs.securityLevel)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Comparison Result */}
            {comparisonResult && (
              <div className={`p-3 rounded-lg border ${comparisonResult.isSameType ? 'bg-green-500/10 border-green-500/30' : 'bg-yellow-500/10 border-yellow-500/30'}`}>
                <p className="text-sm font-medium mb-2">
                  {comparisonResult.isSameType ? '✅ Tags Match' : '⚠️ Tags Differ'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {comparisonResult.recommendation}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
