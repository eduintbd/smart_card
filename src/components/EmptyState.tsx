import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onAddEmployee: () => void;
}

export function EmptyState({ onAddEmployee }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
      <div className="w-20 h-20 rounded-2xl bg-gradient-primary/10 flex items-center justify-center mb-6">
        <Users className="w-10 h-10 text-primary" />
      </div>
      <h2 className="text-2xl font-display font-semibold text-foreground mb-2">No employees yet</h2>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        Start by adding your first employee. Each employee will get a digital business card that can be programmed to an NFC card.
      </p>
      <Button onClick={onAddEmployee} size="lg" className="shadow-card">
        <Plus className="w-4 h-4 mr-2" />
        Add Your First Employee
      </Button>
    </div>
  );
}
