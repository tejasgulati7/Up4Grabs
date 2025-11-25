-- Create trigger function to send notification when a new message is received
CREATE OR REPLACE FUNCTION public.notify_message_recipient()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    v_sender_name text;
    v_notification_text text;
BEGIN
    -- Only create notification if recipient_id is set
    IF NEW.recipient_id IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- Get sender's display name from User table
    SELECT "displayName" INTO v_sender_name
    FROM public."User"
    WHERE id = NEW.sender_id;
    
    -- If sender not found, use a default name
    IF v_sender_name IS NULL THEN
        v_sender_name := 'Someone';
    END IF;
    
    -- Build notification text
    -- Format: You have a new message from {sender_name}!\n\n"{message text}"
    v_notification_text := 'You have a new message from ' || v_sender_name || '!' || E'\n\n';
    
    -- Add message text if present, otherwise indicate it's a photo
    IF NEW.text IS NOT NULL AND NEW.text != '' THEN
        v_notification_text := v_notification_text || '"' || NEW.text || '"';
    ELSIF NEW.photo_url IS NOT NULL THEN
        v_notification_text := v_notification_text || '"📷 Photo"';
    ELSE
        v_notification_text := v_notification_text || '"Message"';
    END IF;
    
    -- Insert notification for the recipient
    INSERT INTO public.notifications (user_id, text)
    VALUES (NEW.recipient_id, v_notification_text);
    
    RETURN NEW;
END;
$function$;

-- Create trigger on messages table
CREATE TRIGGER trigger_notify_message_recipient
    AFTER INSERT ON public.messages
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_message_recipient();

