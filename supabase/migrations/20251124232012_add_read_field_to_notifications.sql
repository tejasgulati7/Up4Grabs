-- Add read field to notifications table
ALTER TABLE public.notifications ADD COLUMN read boolean DEFAULT false NOT NULL;

-- Create index on read field for faster queries
CREATE INDEX idx_notifications_read ON public.notifications USING btree (user_id, read);

-- Add RLS policy for users to update their own notifications
CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

