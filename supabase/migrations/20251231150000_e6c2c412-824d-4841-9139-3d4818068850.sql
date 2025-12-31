-- Create physician comments table
CREATE TABLE public.physician_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  record_id UUID NOT NULL REFERENCES public.medical_records(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  doctor_name TEXT NOT NULL,
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.physician_comments ENABLE ROW LEVEL SECURITY;

-- Patients can view comments on their own records
CREATE POLICY "Patients can view comments on their records"
ON public.physician_comments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.medical_records 
    WHERE medical_records.id = physician_comments.record_id 
    AND medical_records.user_id = auth.uid()
  )
);

-- Patients can add comments to their own records
CREATE POLICY "Patients can add comments to their records"
ON public.physician_comments
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.medical_records 
    WHERE medical_records.id = record_id 
    AND medical_records.user_id = auth.uid()
  )
);

-- Patients can update comments on their records
CREATE POLICY "Patients can update comments on their records"
ON public.physician_comments
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.medical_records 
    WHERE medical_records.id = physician_comments.record_id 
    AND medical_records.user_id = auth.uid()
  )
);

-- Patients can delete comments on their records
CREATE POLICY "Patients can delete comments on their records"
ON public.physician_comments
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.medical_records 
    WHERE medical_records.id = physician_comments.record_id 
    AND medical_records.user_id = auth.uid()
  )
);

-- Trigger for updated_at
CREATE TRIGGER update_physician_comments_updated_at
BEFORE UPDATE ON public.physician_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();