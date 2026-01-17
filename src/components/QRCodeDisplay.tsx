import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  fgColor?: string;
  bgColor?: string;
  label?: string;
  showDownload?: boolean;
  downloadFilename?: string;
}

export function QRCodeDisplay({
  value,
  size = 128,
  fgColor = "#000000",
  bgColor = "#ffffff",
  label,
  showDownload = true,
  downloadFilename = "qrcode",
}: QRCodeDisplayProps) {
  const qrRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${downloadFilename}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {label && (
        <p className="text-sm font-medium text-foreground">{label}</p>
      )}
      <div
        ref={qrRef}
        className="p-3 bg-white rounded-xl shadow-card border border-border"
      >
        <QRCodeCanvas
          value={value}
          size={size}
          fgColor={fgColor}
          bgColor={bgColor}
          level="M"
          includeMargin={false}
        />
      </div>
      {showDownload && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleDownload}
          className="gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </Button>
      )}
    </div>
  );
}
