-- Create nfc_taps table for analytics tracking
CREATE TABLE public.nfc_taps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  referral_id TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'nfc',
  device_info TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create leads table for captured contacts
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id UUID REFERENCES public.employees(id) ON DELETE CASCADE,
  tap_id UUID REFERENCES public.nfc_taps(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.nfc_taps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- nfc_taps policies: Anyone can insert (for logging taps), anyone can read (for analytics)
CREATE POLICY "Anyone can log taps"
ON public.nfc_taps
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can view taps"
ON public.nfc_taps
FOR SELECT
USING (true);

-- leads policies: Anyone can insert (for form submission), anyone can read (for dashboard)
CREATE POLICY "Anyone can submit leads"
ON public.leads
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can view leads"
ON public.leads
FOR SELECT
USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_nfc_taps_employee_id ON public.nfc_taps(employee_id);
CREATE INDEX idx_nfc_taps_referral_id ON public.nfc_taps(referral_id);
CREATE INDEX idx_nfc_taps_created_at ON public.nfc_taps(created_at DESC);
CREATE INDEX idx_leads_employee_id ON public.leads(employee_id);
CREATE INDEX idx_leads_created_at ON public.leads(created_at DESC);