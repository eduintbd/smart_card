import { VCardFields, defaultVCardFields } from "@/utils/vCardGenerator";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QRCodeCustomizerProps {
  fields: VCardFields;
  onFieldsChange: (fields: VCardFields) => void;
  size: number;
  onSizeChange: (size: number) => void;
  fgColor: string;
  onFgColorChange: (color: string) => void;
  bgColor: string;
  onBgColorChange: (color: string) => void;
}

const fieldLabels: Record<keyof VCardFields, string> = {
  name: "Full Name",
  email: "Email Address",
  phone: "Phone Number",
  jobTitle: "Job Title",
  company: "Company",
  department: "Department",
  website: "Website",
  linkedin: "LinkedIn",
  twitter: "Twitter",
};

export function QRCodeCustomizer({
  fields,
  onFieldsChange,
  size,
  onSizeChange,
  fgColor,
  onFgColorChange,
  bgColor,
  onBgColorChange,
}: QRCodeCustomizerProps) {
  const handleFieldToggle = (field: keyof VCardFields) => {
    onFieldsChange({
      ...fields,
      [field]: !fields[field],
    });
  };

  return (
    <div className="space-y-6">
      {/* Field Selection */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Include Fields (Static QR)</Label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(fieldLabels) as Array<keyof VCardFields>).map((field) => (
            <div key={field} className="flex items-center space-x-2">
              <Checkbox
                id={field}
                checked={fields[field]}
                onCheckedChange={() => handleFieldToggle(field)}
              />
              <label
                htmlFor={field}
                className="text-sm text-muted-foreground cursor-pointer"
              >
                {fieldLabels[field]}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Size Selection */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">QR Code Size</Label>
        <Select
          value={size.toString()}
          onValueChange={(val) => onSizeChange(parseInt(val))}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="100">Small (100px)</SelectItem>
            <SelectItem value="150">Medium (150px)</SelectItem>
            <SelectItem value="200">Large (200px)</SelectItem>
            <SelectItem value="256">Extra Large (256px)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Color Selection */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Foreground Color</Label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={fgColor}
              onChange={(e) => onFgColorChange(e.target.value)}
              className="w-12 h-10 p-1 cursor-pointer"
            />
            <Input
              type="text"
              value={fgColor}
              onChange={(e) => onFgColorChange(e.target.value)}
              className="flex-1"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-sm font-medium">Background Color</Label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={bgColor}
              onChange={(e) => onBgColorChange(e.target.value)}
              className="w-12 h-10 p-1 cursor-pointer"
            />
            <Input
              type="text"
              value={bgColor}
              onChange={(e) => onBgColorChange(e.target.value)}
              className="flex-1"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
