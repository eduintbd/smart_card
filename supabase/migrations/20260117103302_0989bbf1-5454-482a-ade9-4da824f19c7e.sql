-- Add referral_id column to employees table
ALTER TABLE public.employees 
ADD COLUMN referral_id TEXT UNIQUE;

-- Create an index for faster lookups
CREATE INDEX idx_employees_referral_id ON public.employees(referral_id);