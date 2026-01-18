import { useRef, useEffect } from "react";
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
  const canvasSize = size + 32; // Add padding for the download

  const handleDownload = () => {
    const originalCanvas = qrRef.current?.querySelector("canvas");
    if (!originalCanvas) return;

    // Create a new canvas with proper background
    const downloadCanvas = document.createElement("canvas");
    const padding = 16;
    downloadCanvas.width = size + padding * 2;
    downloadCanvas.height = size + padding * 2;
    
    const ctx = downloadCanvas.getContext("2d");
    if (!ctx) return;

    // Fill background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, downloadCanvas.width, downloadCanvas.height);

    // Draw the QR code centered
    ctx.drawImage(originalCanvas, padding, padding, size, size);

    // Download
    const link = document.createElement("a");
    link.download = `${downloadFilename}.png`;
    link.href = downloadCanvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {label && (
        <p className="text-sm font-medium text-foreground">{label}</p>
      )}
      <div
        ref={qrRef}
        className="p-4 rounded-xl shadow-card border border-border"
        style={{ backgroundColor: bgColor }}
      >
        <QRCodeCanvas
          value={value}
          size={size}
          fgColor={fgColor}
          bgColor={bgColor}
          level="H"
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
