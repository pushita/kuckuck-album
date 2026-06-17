-- supabase/storage-policy.sql
-- Apply this policy in Supabase to ensure authenticated users can only access their own photos.
-- The `kuckuck_photos` bucket must be private for this policy to restrict access correctly.

-- Enable RLS on storage.objects if it is not already enabled.
-- Then create a policy like this:

create policy "Authenticated users can access their own photos"
  on storage.objects
  for select using (
    bucket_id = 'kuckuck_photos'
    and auth.uid() = owner
  );

create policy "Authenticated users can insert their own photos"
  on storage.objects
  for insert with check (
    bucket_id = 'kuckuck_photos'
    and auth.uid() = owner
  );

create policy "Authenticated users can update their own photos"
  on storage.objects
  for update using (
    bucket_id = 'kuckuck_photos'
    and auth.uid() = owner
  ) with check (
    bucket_id = 'kuckuck_photos'
    and auth.uid() = owner
  );

create policy "Authenticated users can delete their own photos"
  on storage.objects
  for delete using (
    bucket_id = 'kuckuck_photos'
    and auth.uid() = owner
  );

-- This policy assumes the object owner is set to auth.uid() on upload.
-- It lets only authenticated users access / manage their own files in the bucket.
