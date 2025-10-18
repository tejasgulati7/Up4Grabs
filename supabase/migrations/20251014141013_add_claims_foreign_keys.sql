-- Add foreign key constraints to claims table for referential integrity

alter table "public"."claims"
add constraint "claims_listing_id_fkey"
FOREIGN KEY (listing_id)
REFERENCES "Listing"(id)
ON DELETE CASCADE
not valid;

alter table "public"."claims" validate constraint "claims_listing_id_fkey";


alter table "public"."claims"
add constraint "claims_owner_id_fkey"
FOREIGN KEY (owner_id)
REFERENCES "User"(id)
ON DELETE CASCADE
not valid;

alter table "public"."claims" validate constraint "claims_owner_id_fkey";


alter table "public"."claims"
add constraint "claims_claimer_id_fkey"
FOREIGN KEY (claimer_id)
REFERENCES "User"(id)
ON DELETE CASCADE
not valid;

alter table "public"."claims" validate constraint "claims_claimer_id_fkey";
