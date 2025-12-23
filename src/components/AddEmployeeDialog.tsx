import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmployeeForm } from "./EmployeeForm";
import { BusinessCardPreview } from "./BusinessCardPreview";
import { EmployeeFormData, Employee } from "@/types/employee";

interface AddEmployeeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: EmployeeFormData) => void;
  editingEmployee?: Employee | null;
}

export function AddEmployeeDialog({ open, onOpenChange, onSubmit, editingEmployee }: AddEmployeeDialogProps) {
  const [previewData, setPreviewData] = useState<Partial<EmployeeFormData>>(editingEmployee || {});

  const handleSubmit = (data: EmployeeFormData) => {
    onSubmit(data);
    setPreviewData({});
    onOpenChange(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setPreviewData({});
    } else if (editingEmployee) {
      setPreviewData(editingEmployee);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {editingEmployee ? "Edit Employee Card" : "Add New Employee"}
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid lg:grid-cols-2 gap-8 mt-4">
          {/* Form */}
          <div className="order-2 lg:order-1">
            <EmployeeForm
              initialData={editingEmployee || undefined}
              onSubmit={handleSubmit}
              onChange={setPreviewData}
            />
          </div>
          
          {/* Live Preview */}
          <div className="order-1 lg:order-2">
            <div className="sticky top-4">
              <p className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Live Preview</p>
              <BusinessCardPreview employee={previewData} />
              <p className="text-xs text-muted-foreground text-center mt-4">
                This is how the NFC card will appear when scanned
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
