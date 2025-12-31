-- Allow physicians to view family member details when they have access to shared records
CREATE POLICY "Physicians can view family members with shared records"
ON public.family_members
FOR SELECT
USING (
  has_role(auth.uid(), 'physician'::app_role) 
  AND EXISTS (
    SELECT 1 
    FROM patient_physician_shares pps
    JOIN medical_records mr ON mr.id = pps.record_id
    WHERE pps.physician_user_id = auth.uid()
      AND pps.status = 'active'
      AND mr.family_member_id = family_members.id
  )
);