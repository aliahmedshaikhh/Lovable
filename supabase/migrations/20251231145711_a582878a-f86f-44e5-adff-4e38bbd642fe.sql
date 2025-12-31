-- Make the medical-records bucket public so files can be viewed
UPDATE storage.buckets 
SET public = true 
WHERE id = 'medical-records';