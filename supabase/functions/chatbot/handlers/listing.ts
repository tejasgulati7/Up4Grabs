import { supabase } from '../../utils/supabase.ts';
export async function getListing(listingId) {
  const { data, error } = await supabase.from("Listing").select("*").eq("id", listingId).single();
  if (error || !data) throw new Error("Listing not found");
  return data;
}
