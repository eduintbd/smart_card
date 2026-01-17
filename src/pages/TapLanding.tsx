import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { LeadCaptureForm } from '@/components/LeadCaptureForm';
import { logNfcTap, submitLead } from '@/hooks/useNfcAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Building2, Briefcase, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EmployeeInfo {
  id: string;
  firstName: string;
  lastName: string;
  jobTitle: string;
  company: string;
  department: string;
  photoUrl?: string;
}

const REDIRECT_URL = 'https://eduintbdwebsitebackup.lovable.app/login';

export default function TapLanding() {
  const { referralId } = useParams<{ referralId: string }>();
  const [searchParams] = useSearchParams();
  const source = (searchParams.get('source') as 'nfc' | 'qr') || 'nfc';
  
  const [employee, setEmployee] = useState<EmployeeInfo | null>(null);
  const [tapId, setTapId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const initializeTap = async () => {
      if (!referralId) {
        setError('Invalid referral link');
        setIsLoading(false);
        return;
      }

      try {
        // Fetch employee by referral ID
        const { data: empData, error: empError } = await supabase
          .from('employees')
          .select('id, first_name, last_name, job_title, company, department, photo_url')
          .eq('referral_id', referralId)
          .single();

        if (empError || !empData) {
          setError('Employee not found');
          setIsLoading(false);
          return;
        }

        setEmployee({
          id: empData.id,
          firstName: empData.first_name,
          lastName: empData.last_name,
          jobTitle: empData.job_title,
          company: empData.company,
          department: empData.department,
          photoUrl: empData.photo_url || undefined,
        });

        // Log the tap
        const newTapId = await logNfcTap(referralId, source, empData.id);
        setTapId(newTapId);
      } catch (err) {
        console.error('Error initializing tap:', err);
        setError('Something went wrong');
      } finally {
        setIsLoading(false);
      }
    };

    initializeTap();
  }, [referralId, source]);

  const handleSubmit = async (leadData: {
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    notes?: string;
  }) => {
    if (!employee) return;
    
    setIsSubmitting(true);
    const success = await submitLead(employee.id, tapId, leadData);
    
    if (success) {
      toast({
        title: 'Connected!',
        description: `Thanks for connecting with ${employee.firstName}. Redirecting...`,
      });
      setTimeout(() => {
        window.location.href = `${REDIRECT_URL}?ref=${encodeURIComponent(referralId || '')}&source=${source}`;
      }, 1500);
    } else {
      toast({
        title: 'Error',
        description: 'Failed to submit. Please try again.',
        variant: 'destructive',
      });
      setIsSubmitting(false);
    }
  };

  const handleSkip = () => {
    window.location.href = `${REDIRECT_URL}?ref=${encodeURIComponent(referralId || '')}&source=${source}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Link Not Found</h2>
            <p className="text-muted-foreground mb-4">
              {error || 'This referral link is invalid or has expired.'}
            </p>
            <a 
              href={REDIRECT_URL}
              className="text-primary hover:underline"
            >
              Go to Login →
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  const initials = `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4 flex items-center justify-center">
      <Card className="max-w-md w-full shadow-xl">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <Avatar className="h-24 w-24 border-4 border-primary/20">
              <AvatarImage src={employee.photoUrl} alt={`${employee.firstName} ${employee.lastName}`} />
              <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
          <CardTitle className="text-2xl">
            {employee.firstName} {employee.lastName}
          </CardTitle>
          <div className="flex flex-col items-center gap-1 text-muted-foreground mt-2">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              <span>{employee.jobTitle}</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span>{employee.company}</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-center mb-4">
              Want to stay connected?
            </h3>
            <p className="text-sm text-muted-foreground text-center mb-6">
              Share your details and {employee.firstName} will be in touch!
            </p>
            
            <LeadCaptureForm
              onSubmit={handleSubmit}
              onSkip={handleSkip}
              isSubmitting={isSubmitting}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
