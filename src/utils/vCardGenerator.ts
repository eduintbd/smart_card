import { Employee } from "@/types/employee";

export interface VCardFields {
  name: boolean;
  email: boolean;
  phone: boolean;
  jobTitle: boolean;
  company: boolean;
  department: boolean;
  website: boolean;
  linkedin: boolean;
  twitter: boolean;
}

export const defaultVCardFields: VCardFields = {
  name: true,
  email: true,
  phone: true,
  jobTitle: true,
  company: true,
  department: true,
  website: true,
  linkedin: true,
  twitter: true,
};

export function generateVCard(employee: Employee, fields: VCardFields = defaultVCardFields): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
  ];

  if (fields.name) {
    lines.push(`N:${employee.lastName};${employee.firstName};;;`);
    lines.push(`FN:${employee.firstName} ${employee.lastName}`);
  }

  if (fields.company) {
    lines.push(`ORG:${employee.company}${fields.department ? `;${employee.department}` : ""}`);
  }

  if (fields.jobTitle) {
    lines.push(`TITLE:${employee.jobTitle}`);
  }

  if (fields.email) {
    lines.push(`EMAIL;TYPE=WORK:${employee.email}`);
  }

  if (fields.phone) {
    lines.push(`TEL;TYPE=WORK,VOICE:${employee.phone}`);
  }

  if (fields.website && employee.website) {
    lines.push(`URL:${employee.website}`);
  }

  if (fields.linkedin && employee.linkedin) {
    lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${employee.linkedin}`);
  }

  if (fields.twitter && employee.twitter) {
    lines.push(`X-SOCIALPROFILE;TYPE=twitter:${employee.twitter}`);
  }

  lines.push("END:VCARD");

  return lines.join("\n");
}

const PRODUCTION_URL = "https://nfc-handshake.lovable.app";

export function generateDigitalCardUrl(employeeId: string, baseUrl?: string): string {
  // Always use production URL for QR codes to ensure public accessibility
  const base = baseUrl || PRODUCTION_URL;
  return `${base}/card/${employeeId}`;
}

export function downloadQRCode(
  canvasElement: HTMLCanvasElement | null,
  filename: string,
  format: "png" | "svg" = "png"
): void {
  if (!canvasElement) return;

  const link = document.createElement("a");
  link.download = `${filename}.${format}`;
  link.href = canvasElement.toDataURL(`image/${format}`);
  link.click();
}
