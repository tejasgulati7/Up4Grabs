-- Add listing_id column to notifications table for clickable notifications
ALTER TABLE public.notifications
ADD COLUMN listing_id uuid REFERENCES public."Listing"(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX idx_notifications_listing_id ON public.notifications USING btree (listing_id);
