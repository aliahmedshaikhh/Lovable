-- Drop the existing INSERT policy
DROP POLICY IF EXISTS "Patients can add comments to their records" ON public.physician_comments;

-- Create a corrected INSERT policy
-- The user_id in physician_comments must match auth.uid() AND the record must belong to them
CREATE POLICY "Patients can add comments to their records"
ON public.physician_comments
FOR INSERT
WITH CHECK (
  user_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.medical_records 
    WHERE medical_records.id = physician_comments.record_id 
    AND medical_records.user_id = auth.uid()
  )
);