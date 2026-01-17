import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface TapAnalytics {
  totalTaps: number;
  totalLeads: number;
  todayTaps: number;
  weekTaps: number;
  conversionRate: number;
}

export interface EmployeeTapStats {
  employeeId: string;
  employeeName: string;
  tapCount: number;
  leadCount: number;
}

export interface RecentTap {
  id: string;
  referralId: string;
  source: string;
  deviceInfo: string | null;
  createdAt: string;
  employeeName: string;
  browserName?: string;
  osName?: string;
  tagTechnology?: string;
  scanDurationMs?: number;
  hasLocation?: boolean;
}

export function useNfcAnalytics() {
  const [analytics, setAnalytics] = useState<TapAnalytics>({
    totalTaps: 0,
    totalLeads: 0,
    todayTaps: 0,
    weekTaps: 0,
    conversionRate: 0,
  });
  const [employeeStats, setEmployeeStats] = useState<EmployeeTapStats[]>([]);
  const [recentTaps, setRecentTaps] = useState<RecentTap[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

      // Fetch total taps
      const { count: totalTaps } = await supabase
        .from('nfc_taps')
        .select('*', { count: 'exact', head: true });

      // Fetch total leads
      const { count: totalLeads } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true });

      // Fetch today's taps
      const { count: todayTaps } = await supabase
        .from('nfc_taps')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', todayStart);

      // Fetch week's taps
      const { count: weekTaps } = await supabase
        .from('nfc_taps')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', weekStart);

      const conversionRate = totalTaps && totalTaps > 0 
        ? Math.round((totalLeads || 0) / totalTaps * 100) 
        : 0;

      setAnalytics({
        totalTaps: totalTaps || 0,
        totalLeads: totalLeads || 0,
        todayTaps: todayTaps || 0,
        weekTaps: weekTaps || 0,
        conversionRate,
      });

      // Fetch employee stats
      const { data: employees } = await supabase
        .from('employees')
        .select('id, first_name, last_name');

      if (employees) {
        const stats: EmployeeTapStats[] = await Promise.all(
          employees.map(async (emp) => {
            const { count: tapCount } = await supabase
              .from('nfc_taps')
              .select('*', { count: 'exact', head: true })
              .eq('employee_id', emp.id);

            const { count: leadCount } = await supabase
              .from('leads')
              .select('*', { count: 'exact', head: true })
              .eq('employee_id', emp.id);

            return {
              employeeId: emp.id,
              employeeName: `${emp.first_name} ${emp.last_name}`,
              tapCount: tapCount || 0,
              leadCount: leadCount || 0,
            };
          })
        );
        setEmployeeStats(stats.sort((a, b) => b.tapCount - a.tapCount));
      }

      // Fetch recent taps with enhanced fields
      const { data: taps } = await supabase
        .from('nfc_taps')
        .select(`
          id,
          referral_id,
          source,
          device_info,
          created_at,
          browser_name,
          os_name,
          tag_technology,
          scan_duration_ms,
          location_lat,
          employees (first_name, last_name)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (taps) {
        setRecentTaps(
          taps.map((tap: any) => ({
            id: tap.id,
            referralId: tap.referral_id,
            source: tap.source,
            deviceInfo: tap.device_info,
            createdAt: tap.created_at,
            employeeName: tap.employees 
              ? `${tap.employees.first_name} ${tap.employees.last_name}`
              : 'Unknown',
            browserName: tap.browser_name,
            osName: tap.os_name,
            tagTechnology: tap.tag_technology,
            scanDurationMs: tap.scan_duration_ms,
            hasLocation: tap.location_lat != null,
          }))
        );
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return {
    analytics,
    employeeStats,
    recentTaps,
    isLoading,
    refetch: fetchAnalytics,
  };
}

export async function logNfcTap(
  referralId: string,
  source: 'nfc' | 'qr',
  employeeId?: string
): Promise<string | null> {
  const deviceInfo = navigator.userAgent;

  const { data, error } = await supabase
    .from('nfc_taps')
    .insert({
      referral_id: referralId,
      source,
      device_info: deviceInfo,
      employee_id: employeeId || null,
    })
    .select('id')
    .single();

  if (error) {
    console.error('Error logging tap:', error);
    return null;
  }

  return data?.id || null;
}

export async function submitLead(
  employeeId: string,
  tapId: string | null,
  leadData: {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    notes?: string;
  }
): Promise<boolean> {
  const { error } = await supabase.from('leads').insert({
    employee_id: employeeId,
    tap_id: tapId,
    name: leadData.name,
    email: leadData.email || null,
    phone: leadData.phone || null,
    company: leadData.company || null,
    notes: leadData.notes || null,
  });

  if (error) {
    console.error('Error submitting lead:', error);
    return false;
  }

  return true;
}
