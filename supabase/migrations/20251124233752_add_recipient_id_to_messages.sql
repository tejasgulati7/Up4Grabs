-- Add recipient_id column to messages table
ALTER TABLE public.messages 
ADD COLUMN recipient_id uuid NULL;

-- Add foreign key constraint to User table
ALTER TABLE public.messages 
ADD CONSTRAINT messages_recipient_id_fkey 
FOREIGN KEY (recipient_id) 
REFERENCES public."User"(id) 
ON DELETE CASCADE;

-- Create index on recipient_id for faster queries
CREATE INDEX idx_messages_recipient_id 
ON public.messages 
USING btree (recipient_id);

-- Note: Existing rows will have NULL recipient_id as requested
-- New messages will have this field populated by the backend

