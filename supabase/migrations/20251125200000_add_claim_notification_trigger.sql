-- Create trigger function to send notifications for claim events
CREATE OR REPLACE FUNCTION public.notify_claim_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
    v_claimer_name text;
    v_owner_name text;
    v_listing_title text;
    v_notification_text text;
BEGIN
    -- Get claimer's display name
    SELECT "displayName" INTO v_claimer_name
    FROM public."User"
    WHERE id = NEW.claimer_id;

    IF v_claimer_name IS NULL THEN
        v_claimer_name := 'Someone';
    END IF;

    -- Get owner's display name
    SELECT "displayName" INTO v_owner_name
    FROM public."User"
    WHERE id = NEW.owner_id;

    IF v_owner_name IS NULL THEN
        v_owner_name := 'The owner';
    END IF;

    -- Get listing title
    SELECT title INTO v_listing_title
    FROM public."Listing"
    WHERE id = NEW.listing_id;

    IF v_listing_title IS NULL THEN
        v_listing_title := 'an item';
    END IF;

    -- Handle INSERT (new claim created)
    IF TG_OP = 'INSERT' THEN
        -- Notify the listing owner about new claim request
        v_notification_text := v_claimer_name || ' requested your item' || E'\n\n' || '"' || v_listing_title || '"';

        INSERT INTO public.notifications (user_id, text, listing_id)
        VALUES (NEW.owner_id, v_notification_text, NEW.listing_id);

        RETURN NEW;
    END IF;

    -- Handle UPDATE (status change)
    IF TG_OP = 'UPDATE' THEN
        -- Only proceed if status actually changed
        IF OLD.status = NEW.status THEN
            RETURN NEW;
        END IF;

        -- Claim was ACCEPTED
        IF NEW.status = 'accepted' THEN
            -- Notify the claimer that their claim was accepted
            v_notification_text := 'Your request was accepted!' || E'\n\n' || '"' || v_listing_title || '"';

            INSERT INTO public.notifications (user_id, text, listing_id)
            VALUES (NEW.claimer_id, v_notification_text, NEW.listing_id);

            RETURN NEW;
        END IF;

        -- Claim was CANCELLED
        IF NEW.status = 'cancelled' THEN
            -- Check if this was cancelled because another claim was accepted
            -- (i.e., the listing status is now 'reserved')
            -- or if the claimer withdrew their own claim

            -- If old status was 'pending', this could be:
            -- 1. Claimer withdrew -> notify owner
            -- 2. Auto-cancelled because another claim accepted -> notify claimer

            IF OLD.status = 'pending' THEN
                -- Check if there's now an accepted claim for this listing (auto-cancel scenario)
                IF EXISTS (
                    SELECT 1 FROM public.claims
                    WHERE listing_id = NEW.listing_id
                    AND status = 'accepted'
                    AND id != NEW.id
                ) THEN
                    -- Another claim was accepted, notify this claimer
                    v_notification_text := 'Item no longer available' || E'\n\n' || '"' || v_listing_title || '" was claimed by another user';

                    INSERT INTO public.notifications (user_id, text, listing_id)
                    VALUES (NEW.claimer_id, v_notification_text, NEW.listing_id);
                ELSE
                    -- Claimer withdrew their request, notify owner
                    v_notification_text := v_claimer_name || ' withdrew their request' || E'\n\n' || '"' || v_listing_title || '"';

                    INSERT INTO public.notifications (user_id, text, listing_id)
                    VALUES (NEW.owner_id, v_notification_text, NEW.listing_id);
                END IF;
            END IF;

            RETURN NEW;
        END IF;

        -- Claim was COMPLETED
        IF NEW.status = 'completed' THEN
            -- Notify both parties
            -- Notify claimer
            v_notification_text := 'Pickup completed!' || E'\n\n' || '"' || v_listing_title || '"';

            INSERT INTO public.notifications (user_id, text, listing_id)
            VALUES (NEW.claimer_id, v_notification_text, NEW.listing_id);

            -- Notify owner
            INSERT INTO public.notifications (user_id, text, listing_id)
            VALUES (NEW.owner_id, v_notification_text, NEW.listing_id);

            RETURN NEW;
        END IF;
    END IF;

    RETURN NEW;
END;
$function$;

-- Create trigger on claims table
DROP TRIGGER IF EXISTS trigger_notify_claim_status ON public.claims;

CREATE TRIGGER trigger_notify_claim_status
    AFTER INSERT OR UPDATE ON public.claims
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_claim_status_change();
