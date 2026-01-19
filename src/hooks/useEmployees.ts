import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Employee, EmployeeFormData } from "@/types/employee";
import { useToast } from "@/hooks/use-toast";
import { generateReferralId } from "@/utils/referralIdGenerator";

export const useEmployees = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const mapped: Employee[] = (data || []).map((row) => ({
        id: row.id,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        phone: row.phone,
        homePhone: row.home_phone || undefined,
        jobTitle: row.job_title,
        department: row.department,
        company: row.company,
        website: row.website || undefined,
        linkedin: row.linkedin || undefined,
        twitter: row.twitter || undefined,
        photoUrl: row.photo_url || undefined,
        nfcCardId: row.nfc_card_id || undefined,
        referralId: row.referral_id || undefined,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));

      setEmployees(mapped);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast({
        title: "Error",
        description: "Failed to load employees.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addEmployee = async (data: EmployeeFormData): Promise<boolean> => {
    try {
      // Generate a unique referral ID
      const referralId = generateReferralId(data.firstName);
      
      const { error } = await supabase.from("employees").insert({
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        phone: data.phone,
        home_phone: data.homePhone || null,
        job_title: data.jobTitle,
        department: data.department,
        company: data.company,
        website: data.website || null,
        linkedin: data.linkedin || null,
        twitter: data.twitter || null,
        photo_url: data.photoUrl || null,
        referral_id: referralId,
      });

      if (error) throw error;

      toast({
        title: "Employee added",
        description: `${data.firstName} ${data.lastName}'s card is ready with referral ID: ${referralId}`,
      });

      await fetchEmployees();
      return true;
    } catch (error) {
      console.error("Error adding employee:", error);
      toast({
        title: "Error",
        description: "Failed to add employee.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateEmployee = async (id: string, data: EmployeeFormData): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from("employees")
        .update({
          first_name: data.firstName,
          last_name: data.lastName,
          email: data.email,
          phone: data.phone,
          home_phone: data.homePhone || null,
          job_title: data.jobTitle,
          department: data.department,
          company: data.company,
          website: data.website || null,
          linkedin: data.linkedin || null,
          twitter: data.twitter || null,
          photo_url: data.photoUrl || null,
        })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Employee updated",
        description: `${data.firstName} ${data.lastName}'s card has been updated.`,
      });

      await fetchEmployees();
      return true;
    } catch (error) {
      console.error("Error updating employee:", error);
      toast({
        title: "Error",
        description: "Failed to update employee.",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteEmployee = async (id: string): Promise<boolean> => {
    const employee = employees.find((e) => e.id === id);
    try {
      const { error } = await supabase.from("employees").delete().eq("id", id);

      if (error) throw error;

      toast({
        title: "Employee removed",
        description: `${employee?.firstName} ${employee?.lastName}'s card has been deleted.`,
        variant: "destructive",
      });

      await fetchEmployees();
      return true;
    } catch (error) {
      console.error("Error deleting employee:", error);
      toast({
        title: "Error",
        description: "Failed to delete employee.",
        variant: "destructive",
      });
      return false;
    }
  };

  const tagNfcCard = async (employeeId: string, nfcCardId: string): Promise<boolean> => {
    const employee = employees.find((e) => e.id === employeeId);
    try {
      const { error } = await supabase
        .from("employees")
        .update({ nfc_card_id: nfcCardId })
        .eq("id", employeeId);

      if (error) throw error;

      toast({
        title: "NFC Card Tagged",
        description: `Card assigned to ${employee?.firstName} ${employee?.lastName}.`,
      });

      await fetchEmployees();
      return true;
    } catch (error) {
      console.error("Error tagging NFC card:", error);
      toast({
        title: "Error",
        description: "Failed to tag NFC card.",
        variant: "destructive",
      });
      return false;
    }
  };

  const untagNfcCard = async (employeeId: string): Promise<boolean> => {
    const employee = employees.find((e) => e.id === employeeId);
    try {
      const { error } = await supabase
        .from("employees")
        .update({ nfc_card_id: null })
        .eq("id", employeeId);

      if (error) throw error;

      toast({
        title: "NFC Card Removed",
        description: `Card removed from ${employee?.firstName} ${employee?.lastName}.`,
      });

      await fetchEmployees();
      return true;
    } catch (error) {
      console.error("Error removing NFC card:", error);
      toast({
        title: "Error",
        description: "Failed to remove NFC card.",
        variant: "destructive",
      });
      return false;
    }
  };

  const generateReferralIdForEmployee = async (employeeId: string): Promise<string | null> => {
    const employee = employees.find((e) => e.id === employeeId);
    if (!employee) return null;

    try {
      const referralId = generateReferralId(employee.firstName);
      const { error } = await supabase
        .from("employees")
        .update({ referral_id: referralId })
        .eq("id", employeeId);

      if (error) throw error;

      toast({
        title: "Referral ID Generated",
        description: `${employee.firstName} ${employee.lastName} now has referral ID: ${referralId}`,
      });

      await fetchEmployees();
      return referralId;
    } catch (error) {
      console.error("Error generating referral ID:", error);
      toast({
        title: "Error",
        description: "Failed to generate referral ID.",
        variant: "destructive",
      });
      return null;
    }
  };

  const generateMissingReferralIds = async (): Promise<number> => {
    const employeesWithoutReferral = employees.filter((e) => !e.referralId);
    
    if (employeesWithoutReferral.length === 0) {
      toast({
        title: "All set!",
        description: "All employees already have referral IDs.",
      });
      return 0;
    }

    let successCount = 0;
    
    for (const employee of employeesWithoutReferral) {
      try {
        const referralId = generateReferralId(employee.firstName);
        const { error } = await supabase
          .from("employees")
          .update({ referral_id: referralId })
          .eq("id", employee.id);

        if (!error) successCount++;
      } catch (error) {
        console.error(`Error generating referral ID for ${employee.firstName}:`, error);
      }
    }

    toast({
      title: "Referral IDs Generated",
      description: `Created ${successCount} referral IDs for employees.`,
    });

    await fetchEmployees();
    return successCount;
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  return {
    employees,
    isLoading,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    tagNfcCard,
    untagNfcCard,
    generateReferralIdForEmployee,
    generateMissingReferralIds,
    refetch: fetchEmployees,
  };
};
