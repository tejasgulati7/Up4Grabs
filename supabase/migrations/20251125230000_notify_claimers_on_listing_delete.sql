-- Notify claimers when a listing is deleted
-- Must be BEFORE DELETE because CASCADE will delete claims after
CREATE OR REPLACE FUNCTION public.notify_claimers_on_listing_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
    v_claim RECORD;
    v_claimer_name text;
    v_notification_text text;
BEGIN
    -- Find all pending claims for this listing and notify each claimer
    FOR v_claim IN
        SELECT claimer_id
        FROM public.claims
        WHERE listing_id = OLD.id
        AND status = 'pending'
    LOOP
        v_notification_text := 'Listing no longer available' || E'\n\n' || '"' || OLD.title || '" was removed by the owner';

        INSERT INTO public.notifications (user_id, text, listing_id)
        VALUES (v_claim.claimer_id, v_notification_text, NULL);
    END LOOP;

    RETURN OLD;
END;
$function$;

-- Create trigger on Listing table (BEFORE DELETE to access claims before cascade)
DROP TRIGGER IF EXISTS trigger_notify_claimers_on_listing_delete ON public."Listing";

CREATE TRIGGER trigger_notify_claimers_on_listing_delete
    BEFORE DELETE ON public."Listing"
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_claimers_on_listing_delete();
