import { useState } from "react";
import { Header } from "@/components/Header";
import { EmployeeCard } from "@/components/EmployeeCard";
import { EmptyState } from "@/components/EmptyState";
import { AddEmployeeDialog } from "@/components/AddEmployeeDialog";
import { TagNfcDialog } from "@/components/TagNfcDialog";
import { NfcAnalyticsDashboard } from "@/components/NfcAnalyticsDashboard";
import { Employee, EmployeeFormData } from "@/types/employee";
import { useEmployees } from "@/hooks/useEmployees";
import { Search, Users, CreditCard, Loader2, Link2, BarChart3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const { employees, isLoading, addEmployee, updateEmployee, deleteEmployee, tagNfcCard, untagNfcCard, generateReferralIdForEmployee, generateMissingReferralIds } = useEmployees();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNfcDialogOpen, setIsNfcDialogOpen] = useState(false);
  const [taggingEmployee, setTaggingEmployee] = useState<Employee | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAddEmployee = async (data: EmployeeFormData) => {
    let success: boolean;
    if (editingEmployee) {
      success = await updateEmployee(editingEmployee.id, data);
    } else {
      success = await addEmployee(data);
    }
    if (success) {
      setIsDialogOpen(false);
      setEditingEmployee(null);
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteEmployee(id);
  };

  const handleOpenDialog = () => {
    setEditingEmployee(null);
    setIsDialogOpen(true);
  };

  const handleTagNfc = (employee: Employee) => {
    setTaggingEmployee(employee);
    setIsNfcDialogOpen(true);
  };

  const handleGenerateReferralIds = async () => {
    setIsGenerating(true);
    await generateMissingReferralIds();
    setIsGenerating(false);
  };

  const filteredEmployees = employees.filter(emp => {
    const searchLower = searchQuery.toLowerCase();
    return (
      emp.firstName.toLowerCase().includes(searchLower) ||
      emp.lastName.toLowerCase().includes(searchLower) ||
      emp.email.toLowerCase().includes(searchLower) ||
      emp.jobTitle.toLowerCase().includes(searchLower) ||
      emp.department.toLowerCase().includes(searchLower)
    );
  });

  const cardsTagged = employees.filter(emp => emp.nfcCardId).length;
  const referralsGenerated = employees.filter(emp => emp.referralId).length;
  const missingReferrals = employees.length - referralsGenerated;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header onAddEmployee={handleOpenDialog} onImportComplete={() => window.location.reload()} />
      
      <main className="container mx-auto px-4 py-8">
        {employees.length === 0 ? (
          <EmptyState onAddEmployee={handleOpenDialog} />
        ) : (
          <Tabs defaultValue="employees" className="space-y-6">
            <TabsList>
              <TabsTrigger value="employees" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Employees
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="employees" className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-card rounded-xl p-4 shadow-card border border-border animate-fade-in">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-semibold text-foreground">{employees.length}</p>
                      <p className="text-xs text-muted-foreground">Total Employees</p>
                    </div>
                  </div>
                </div>
                <div className="bg-card rounded-xl p-4 shadow-card border border-border animate-fade-in" style={{ animationDelay: "0.1s" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-semibold text-foreground">{cardsTagged}</p>
                      <p className="text-xs text-muted-foreground">Cards Tagged</p>
                    </div>
                  </div>
                </div>
                <div className="bg-card rounded-xl p-4 shadow-card border border-border animate-fade-in" style={{ animationDelay: "0.2s" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Link2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-semibold text-foreground">{referralsGenerated}</p>
                      <p className="text-xs text-muted-foreground">Referral Links</p>
                    </div>
                  </div>
                </div>
                {missingReferrals > 0 && (
                  <div className="bg-card rounded-xl p-4 shadow-card border border-border animate-fade-in flex items-center justify-center" style={{ animationDelay: "0.3s" }}>
                    <Button
                      onClick={handleGenerateReferralIds}
                      disabled={isGenerating}
                      size="sm"
                      className="w-full"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Link2 className="w-4 h-4 mr-2" />
                          Generate {missingReferrals} Missing IDs
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search employees by name, email, or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 max-w-md"
                />
              </div>

              {/* Employee Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredEmployees.map((employee, index) => (
                  <div key={employee.id} style={{ animationDelay: `${index * 0.05}s` }}>
                    <EmployeeCard
                      employee={employee}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onTagNfc={handleTagNfc}
                      onGenerateReferralId={generateReferralIdForEmployee}
                    />
                  </div>
                ))}
              </div>

              {filteredEmployees.length === 0 && searchQuery && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No employees found matching "{searchQuery}"</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="analytics">
              <NfcAnalyticsDashboard />
            </TabsContent>
          </Tabs>
        )}
      </main>

      <AddEmployeeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleAddEmployee}
        editingEmployee={editingEmployee}
      />

      <TagNfcDialog
        open={isNfcDialogOpen}
        onOpenChange={setIsNfcDialogOpen}
        employee={taggingEmployee}
        onTagCard={tagNfcCard}
        onUntagCard={untagNfcCard}
      />
    </div>
  );
};

export default Index;
