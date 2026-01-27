import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, X, Check, AlertCircle, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ParsedEmployee {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  homePhone?: string;
  jobTitle: string;
  department: string;
  company: string;
  website?: string;
  isValid: boolean;
  errors: string[];
}

interface MassImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportComplete?: () => void;
}

export function MassImportDialog({ open, onOpenChange, onImportComplete }: MassImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedEmployee[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.xlsx') && !selectedFile.name.endsWith('.xls')) {
      toast({
        title: "Invalid file type",
        description: "Please upload an Excel file (.xlsx or .xls)",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    setIsParsing(true);

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];

      // Find header row and map columns
      const headerRow = jsonData[0] || [];
      const columnMap = mapColumns(headerRow);

      // Parse data rows
      const employees: ParsedEmployee[] = [];
      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        if (!row || row.length === 0 || !row.some(cell => cell)) continue;

        const employee = parseRow(row, columnMap);
        employees.push(employee);
      }

      setParsedData(employees);
    } catch (error) {
      console.error("Error parsing Excel file:", error);
      toast({
        title: "Parse Error",
        description: "Failed to parse the Excel file. Please check the format.",
        variant: "destructive",
      });
    } finally {
      setIsParsing(false);
    }
  };

  const mapColumns = (headerRow: string[]): Record<string, number> => {
    const map: Record<string, number> = {};
    headerRow.forEach((header, index) => {
      const normalizedHeader = (header || "").toString().toLowerCase().trim();
      
      if (normalizedHeader.includes('name') && !normalizedHeader.includes('first') && !normalizedHeader.includes('last')) {
        map.name = index;
      }
      if (normalizedHeader.includes('first') && normalizedHeader.includes('name')) {
        map.firstName = index;
      }
      if (normalizedHeader.includes('last') && normalizedHeader.includes('name')) {
        map.lastName = index;
      }
      if (normalizedHeader.includes('email') || normalizedHeader.includes('emai')) {
        map.email = index;
      }
      if (normalizedHeader.includes('office') && normalizedHeader.includes('sim')) {
        map.phone = index;
      }
      if (normalizedHeader.includes('personal') && normalizedHeader.includes('sim')) {
        map.homePhone = index;
      }
      if (normalizedHeader.includes('phone') && !normalizedHeader.includes('home') && !normalizedHeader.includes('personal')) {
        map.phone = index;
      }
      if (normalizedHeader.includes('home') && normalizedHeader.includes('phone')) {
        map.homePhone = index;
      }
      if (normalizedHeader.includes('designation') || normalizedHeader.includes('title') || normalizedHeader.includes('position')) {
        map.jobTitle = index;
      }
      if (normalizedHeader.includes('department') || normalizedHeader.includes('deapartment') || normalizedHeader.includes('dept')) {
        map.department = index;
      }
      if (normalizedHeader.includes('company') || normalizedHeader.includes('organization')) {
        map.company = index;
      }
      if (normalizedHeader.includes('website') || normalizedHeader.includes('url') || normalizedHeader.includes('address')) {
        map.website = index;
      }
    });
    return map;
  };

  const parseRow = (row: string[], columnMap: Record<string, number>): ParsedEmployee => {
    const errors: string[] = [];
    
    // Handle name - either split from single "Name" column or use firstName/lastName columns
    let firstName = "";
    let lastName = "";
    
    if (columnMap.name !== undefined) {
      const fullName = cleanValue(row[columnMap.name]);
      const nameParts = fullName.split(/\s+/);
      firstName = nameParts[0] || "";
      lastName = nameParts.slice(1).join(" ") || "";
    }
    if (columnMap.firstName !== undefined) {
      firstName = cleanValue(row[columnMap.firstName]);
    }
    if (columnMap.lastName !== undefined) {
      lastName = cleanValue(row[columnMap.lastName]);
    }

    const email = cleanValue(row[columnMap.email]);
    const phone = cleanValue(row[columnMap.phone]);
    const homePhone = columnMap.homePhone !== undefined ? cleanValue(row[columnMap.homePhone]) : undefined;
    const jobTitle = cleanValue(row[columnMap.jobTitle]);
    const department = cleanValue(row[columnMap.department]) || "N/A";
    const company = cleanValue(row[columnMap.company]) || extractCompanyFromWebsite(row, columnMap);
    const website = extractWebsite(row, columnMap);

    // Validation
    if (!firstName) errors.push("Missing first name");
    if (!email) errors.push("Missing email");
    if (!phone && !homePhone) errors.push("Missing phone number");

    return {
      firstName,
      lastName,
      email,
      phone: phone || homePhone || "",
      homePhone: homePhone !== phone ? homePhone : undefined,
      jobTitle: jobTitle || "Team Member",
      department,
      company: company || "Unknown Company",
      website,
      isValid: errors.length === 0,
      errors,
    };
  };

  const cleanValue = (value: any): string => {
    if (value === undefined || value === null) return "";
    return String(value)
      .replace(/\\./g, ".")
      .replace(/<br\/?>/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const extractCompanyFromWebsite = (row: string[], columnMap: Record<string, number>): string => {
    const websiteField = cleanValue(row[columnMap.website]);
    const match = websiteField.match(/www\.([^.\s]+)/i);
    if (match) {
      return match[1].toUpperCase();
    }
    return "";
  };

  const extractWebsite = (row: string[], columnMap: Record<string, number>): string | undefined => {
    const addressField = cleanValue(row[columnMap.website]);
    const match = addressField.match(/(https?:\/\/)?www\.[^\s]+/i);
    if (match) {
      let url = match[0];
      if (!url.startsWith("http")) {
        url = "https://" + url;
      }
      return url;
    }
    return undefined;
  };

  const handleImport = async () => {
    const validEmployees = parsedData.filter(emp => emp.isValid);
    if (validEmployees.length === 0) {
      toast({
        title: "No valid employees",
        description: "Please fix the errors before importing.",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);
    let imported = 0;
    let skipped = 0;

    try {
      for (const emp of validEmployees) {
        // Check for duplicates by email
        const { data: existing } = await supabase
          .from("employees")
          .select("id")
          .eq("email", emp.email)
          .maybeSingle();

        if (existing) {
          skipped++;
          continue;
        }

        const { error } = await supabase.from("employees").insert({
          first_name: emp.firstName,
          last_name: emp.lastName,
          email: emp.email,
          phone: emp.phone,
          home_phone: emp.homePhone || null,
          job_title: emp.jobTitle,
          department: emp.department,
          company: emp.company,
          website: emp.website || null,
        });

        if (!error) {
          imported++;
        }
      }

      toast({
        title: "Import Complete",
        description: `Imported ${imported} employees, skipped ${skipped} duplicates.`,
      });

      onOpenChange(false);
      setFile(null);
      setParsedData([]);
      onImportComplete?.();
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Failed",
        description: "An error occurred during import.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setParsedData([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validCount = parsedData.filter(emp => emp.isValid).length;
  const invalidCount = parsedData.filter(emp => !emp.isValid).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Mass Import Employees
          </DialogTitle>
          <DialogDescription>
            Upload an Excel file (.xlsx) containing employee data
          </DialogDescription>
        </DialogHeader>

        {!file ? (
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
              id="excel-upload"
            />
            <label
              htmlFor="excel-upload"
              className="cursor-pointer flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Click to upload Excel file</p>
                <p className="text-sm text-muted-foreground">Supports .xlsx and .xls formats</p>
              </div>
            </label>
          </div>
        ) : isParsing ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2">Parsing file...</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">{file.name}</span>
                <Button variant="ghost" size="icon" onClick={handleReset} className="h-6 w-6">
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
                  <Check className="w-3 h-3 mr-1" />
                  {validCount} Valid
                </Badge>
                {invalidCount > 0 && (
                  <Badge variant="destructive">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {invalidCount} Invalid
                  </Badge>
                )}
              </div>
            </div>

            <ScrollArea className="h-[400px] border rounded-lg">
              <div className="p-4 space-y-2">
                {parsedData.map((emp, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      emp.isValid ? "bg-card border-border" : "bg-destructive/5 border-destructive/20"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{emp.email}</p>
                        <p className="text-sm text-muted-foreground">
                          {emp.jobTitle} • {emp.department} • {emp.company}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Phone: {emp.phone}
                          {emp.homePhone && ` | Home: ${emp.homePhone}`}
                        </p>
                      </div>
                      {emp.isValid ? (
                        <Check className="w-5 h-5 text-primary" />
                      ) : (
                        <div className="text-right">
                          <AlertCircle className="w-5 h-5 text-destructive" />
                          <p className="text-xs text-destructive mt-1">
                            {emp.errors.join(", ")}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleImport} disabled={isImporting || validCount === 0}>
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Import {validCount} Employees
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
