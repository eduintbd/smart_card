-- Add new columns to nfc_taps for enhanced analytics
ALTER TABLE public.nfc_taps 
ADD COLUMN IF NOT EXISTS ip_address_anonymized text,
ADD COLUMN IF NOT EXISTS location_lat double precision,
ADD COLUMN IF NOT EXISTS location_lng double precision,
ADD COLUMN IF NOT EXISTS browser_name text,
ADD COLUMN IF NOT EXISTS browser_version text,
ADD COLUMN IF NOT EXISTS os_name text,
ADD COLUMN IF NOT EXISTS os_version text,
ADD COLUMN IF NOT EXISTS device_language text,
ADD COLUMN IF NOT EXISTS screen_width integer,
ADD COLUMN IF NOT EXISTS screen_height integer,
ADD COLUMN IF NOT EXISTS tag_technology text,
ADD COLUMN IF NOT EXISTS tag_capacity integer,
ADD COLUMN IF NOT EXISTS tag_manufacturer text,
ADD COLUMN IF NOT EXISTS scan_duration_ms integer,
ADD COLUMN IF NOT EXISTS retry_count integer DEFAULT 0;

-- Add scan_success_rate to employees
ALTER TABLE public.employees 
ADD COLUMN IF NOT EXISTS scan_success_rate decimal(5,2) DEFAULT 100.00;

-- Create offline_queue table for failed operations
CREATE TABLE IF NOT EXISTS public.offline_queue (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  operation_type text NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  retry_count integer NOT NULL DEFAULT 0,
  last_retry_at timestamp with time zone,
  status text NOT NULL DEFAULT 'pending',
  error_message text,
  device_id text
);

-- Enable RLS on offline_queue
ALTER TABLE public.offline_queue ENABLE ROW LEVEL SECURITY;

-- Create policies for offline_queue
CREATE POLICY "Anyone can insert offline queue items" 
ON public.offline_queue 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can view offline queue items" 
ON public.offline_queue 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can update offline queue items" 
ON public.offline_queue 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete offline queue items" 
ON public.offline_queue 
FOR DELETE 
USING (true);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_nfc_taps_location ON public.nfc_taps(location_lat, location_lng) WHERE location_lat IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_nfc_taps_tag_technology ON public.nfc_taps(tag_technology) WHERE tag_technology IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_offline_queue_status ON public.offline_queue(status);
CREATE INDEX IF NOT EXISTS idx_offline_queue_device ON public.offline_queue(device_id) WHERE device_id IS NOT NULL;