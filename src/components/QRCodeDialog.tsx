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
import { QrCode, Link2 } from "lucide-react";

interface QRCodeDialogProps {
  employee: Employee | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QRCodeDialog({ employee, open, onOpenChange }: QRCodeDialogProps) {
  if (!employee) return null;

  const vCardData = generateVCard(employee);
  const digitalCardUrl = generateDigitalCardUrl(employee.id);
  const employeeName = `${employee.firstName} ${employee.lastName}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-primary" />
            QR Codes for {employeeName}
          </DialogTitle>
          <DialogDescription>
            Scan to save contact or view digital card
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="static" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="static">Static (vCard)</TabsTrigger>
            <TabsTrigger value="dynamic">Dynamic (URL)</TabsTrigger>
          </TabsList>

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
