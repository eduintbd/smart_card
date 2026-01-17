import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, QrCode, Download, Settings2, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useEmployees } from "@/hooks/useEmployees";
import { QRCodeDisplay } from "@/components/QRCodeDisplay";
import { QRCodeCustomizer } from "@/components/QRCodeCustomizer";
import {
  VCardFields,
  defaultVCardFields,
  generateVCard,
  generateDigitalCardUrl,
} from "@/utils/vCardGenerator";
import { generateQrReferralUrl } from "@/utils/referralIdGenerator";
import { QRCodeCanvas } from "qrcode.react";

export default function QRCodeGenerator() {
  const { employees, isLoading } = useEmployees();
  const [fields, setFields] = useState<VCardFields>(defaultVCardFields);
  const [size, setSize] = useState(150);
  const [fgColor, setFgColor] = useState("#0d9488");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const bulkDownloadRef = useRef<HTMLDivElement>(null);

  const handleBulkDownload = async (type: "static" | "dynamic" | "referral") => {
    if (!employees.length) return;

    // Create a temporary container for rendering QR codes
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.left = "-9999px";
    document.body.appendChild(container);

    for (const employee of employees) {
      let value: string;
      if (type === "static") {
        value = generateVCard(employee, fields);
      } else if (type === "referral" && employee.referralId) {
        value = generateQrReferralUrl(employee.referralId);
      } else {
        value = generateDigitalCardUrl(employee.id);
      }
      const filename = `${employee.firstName}-${employee.lastName}-${type}-qr`;

      // Create canvas element
      const canvas = document.createElement("canvas");
      const tempDiv = document.createElement("div");
      container.appendChild(tempDiv);

      // Render QR code
      const { createRoot } = await import("react-dom/client");
      const root = createRoot(tempDiv);
      
      await new Promise<void>((resolve) => {
        root.render(
          <QRCodeCanvas
            value={value}
            size={size}
            fgColor={fgColor}
            bgColor={bgColor}
            level="M"
          />
        );
        setTimeout(() => {
          const qrCanvas = tempDiv.querySelector("canvas");
          if (qrCanvas) {
            const link = document.createElement("a");
            link.download = `${filename}.png`;
            link.href = qrCanvas.toDataURL("image/png");
            link.click();
          }
          root.unmount();
          resolve();
        }, 100);
      });

      // Small delay between downloads
      await new Promise((r) => setTimeout(r, 200));
    }

    document.body.removeChild(container);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" asChild>
                <Link to="/">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                  <QrCode className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-display text-xl font-semibold text-foreground">
                    QR Code Generator
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Generate QR codes for all employees
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="default"
                onClick={() => handleBulkDownload("referral")}
                disabled={!employees.length}
              >
                <Download className="w-4 h-4 mr-2" />
                Download All Referral
              </Button>
              <Button
                variant="outline"
                onClick={() => handleBulkDownload("static")}
                disabled={!employees.length}
              >
                <Download className="w-4 h-4 mr-2" />
                All vCards
              </Button>
              <Button
                variant="outline"
                onClick={() => handleBulkDownload("dynamic")}
                disabled={!employees.length}
              >
                <Download className="w-4 h-4 mr-2" />
                All Dynamic
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Customizer */}
        <Card className="mb-8 p-4">
          <Collapsible open={isCustomizerOpen} onOpenChange={setIsCustomizerOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full justify-between">
                <span className="flex items-center gap-2">
                  <Settings2 className="w-4 h-4" />
                  Customize QR Codes
                </span>
                <span className="text-muted-foreground text-sm">
                  {isCustomizerOpen ? "Hide" : "Show"} options
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4">
              <QRCodeCustomizer
                fields={fields}
                onFieldsChange={setFields}
                size={size}
                onSizeChange={setSize}
                fgColor={fgColor}
                onFgColorChange={setFgColor}
                bgColor={bgColor}
                onBgColorChange={setBgColor}
              />
            </CollapsibleContent>
          </Collapsible>
        </Card>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-primary/10 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold text-primary">{employees.length}</span>
            <span className="text-sm text-muted-foreground ml-2">Employees</span>
          </div>
          <div className="bg-primary/10 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold text-primary">{employees.filter(e => e.referralId).length}</span>
            <span className="text-sm text-muted-foreground ml-2">Referral IDs</span>
          </div>
          <div className="bg-primary/10 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold text-primary">{employees.length * 3}</span>
            <span className="text-sm text-muted-foreground ml-2">Total QR Codes</span>
          </div>
        </div>

        {/* Employee QR Cards */}
        {employees.length === 0 ? (
          <Card className="p-12 text-center">
            <QrCode className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Employees Yet</h3>
            <p className="text-muted-foreground mb-4">
              Add employees to generate their QR codes.
            </p>
            <Button asChild>
              <Link to="/">Go to Dashboard</Link>
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6" ref={bulkDownloadRef}>
            {employees.map((employee) => {
              const vCardData = generateVCard(employee, fields);
              const digitalCardUrl = generateDigitalCardUrl(employee.id);
              const referralUrl = employee.referralId ? generateQrReferralUrl(employee.referralId) : null;
              const initials = `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase();

              return (
                <Card key={employee.id} className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center text-primary-foreground font-semibold shrink-0">
                        {initials}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-foreground">
                          {employee.firstName} {employee.lastName}
                        </h3>
                        <p className="text-sm text-primary">{employee.jobTitle}</p>
                        <p className="text-xs text-muted-foreground">
                          {employee.department} • {employee.company}
                        </p>
                      </div>
                      {employee.referralId && (
                        <div className="flex items-center gap-1.5 px-2 py-1 bg-primary/10 rounded-md text-xs font-mono text-primary">
                          <Link2 className="w-3 h-3" />
                          {employee.referralId}
                        </div>
                      )}
                    </div>

                    <Tabs defaultValue="referral" className="w-full">
                      <TabsList className="grid w-full grid-cols-3 mb-4">
                        <TabsTrigger value="referral">Referral</TabsTrigger>
                        <TabsTrigger value="static">vCard</TabsTrigger>
                        <TabsTrigger value="dynamic">Dynamic</TabsTrigger>
                      </TabsList>

                      <TabsContent value="referral">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                          {referralUrl ? (
                            <>
                              <QRCodeDisplay
                                value={referralUrl}
                                size={size}
                                fgColor={fgColor}
                                bgColor={bgColor}
                                downloadFilename={`${employee.firstName}-${employee.lastName}-referral-qr`}
                              />
                              <div className="flex-1 text-sm text-muted-foreground">
                                <p className="font-medium text-foreground mb-2">
                                  Referral QR Code
                                </p>
                                <p className="mb-2">
                                  Links to eduintbd.ai/login with referral tracking.
                                  Pre-fills the referral ID when scanned.
                                </p>
                                <div className="p-2 bg-muted rounded-lg mt-2">
                                  <code className="text-xs break-all">{referralUrl}</code>
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="w-full text-center py-8 text-muted-foreground">
                              <p>No referral ID assigned.</p>
                              <p className="text-xs mt-1">Re-save the employee to generate one.</p>
                            </div>
                          )}
                        </div>
                      </TabsContent>

                      <TabsContent value="static">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                          <QRCodeDisplay
                            value={vCardData}
                            size={size}
                            fgColor={fgColor}
                            bgColor={bgColor}
                            downloadFilename={`${employee.firstName}-${employee.lastName}-vcard-qr`}
                          />
                          <div className="flex-1 text-sm text-muted-foreground">
                            <p className="font-medium text-foreground mb-2">
                              Static QR Code (vCard)
                            </p>
                            <p className="mb-2">
                              This QR code contains the contact information embedded
                              directly. When scanned, it will prompt to save the contact
                              without needing internet.
                            </p>
                            <p className="text-xs">
                              ⚠️ Once printed, the data cannot be updated.
                            </p>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="dynamic">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                          <QRCodeDisplay
                            value={digitalCardUrl}
                            size={size}
                            fgColor={fgColor}
                            bgColor={bgColor}
                            downloadFilename={`${employee.firstName}-${employee.lastName}-dynamic-qr`}
                          />
                          <div className="flex-1 text-sm text-muted-foreground">
                            <p className="font-medium text-foreground mb-2">
                              Dynamic QR Code (URL)
                            </p>
                            <p className="mb-2">
                              This QR code links to the digital card page. Any updates
                              to the employee's information will be reflected immediately.
                            </p>
                            <div className="p-2 bg-muted rounded-lg mt-2">
                              <code className="text-xs break-all">{digitalCardUrl}</code>
                            </div>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
