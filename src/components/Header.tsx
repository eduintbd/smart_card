import { useState } from "react";
import { Nfc, Plus, Download, Loader2, ShoppingCart, QrCode, FileSpreadsheet } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { MassImportDialog } from "./MassImportDialog";

interface HeaderProps {
  onAddEmployee: () => void;
  onImportComplete?: () => void;
}

export function Header({ onAddEmployee, onImportComplete }: HeaderProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [isMassImportOpen, setIsMassImportOpen] = useState(false);
  const { toast } = useToast();

  const handleImport = async () => {
    setIsImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('import-team');
      
      if (error) throw error;

      toast({
        title: "Import Complete",
        description: `Imported ${data.imported} employees, skipped ${data.skipped} duplicates.`,
      });

      onImportComplete?.();
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import team data.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                <Nfc className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-display text-xl font-semibold text-foreground">NFC Cards</h1>
                <p className="text-xs text-muted-foreground">Employee Management</p>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                asChild
                className="shadow-card"
              >
                <Link to="/qr-generator">
                  <QrCode className="w-4 h-4 mr-2" />
                  QR Codes
                </Link>
              </Button>
              <Button 
                variant="outline" 
                asChild
                className="shadow-card"
              >
                <Link to="/order">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Order Cards
                </Link>
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setIsMassImportOpen(true)}
                className="shadow-card"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                Mass Import
              </Button>
              <Button 
                variant="outline" 
                onClick={handleImport} 
                disabled={isImporting}
                className="shadow-card"
              >
                {isImporting ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 mr-2" />
                )}
                Import Team
              </Button>
              <Button onClick={onAddEmployee} className="shadow-card">
                <Plus className="w-4 h-4 mr-2" />
                Add Employee
              </Button>
            </div>
          </div>
        </div>
      </header>

      <MassImportDialog
        open={isMassImportOpen}
        onOpenChange={setIsMassImportOpen}
        onImportComplete={onImportComplete}
      />
    </>
  );
}