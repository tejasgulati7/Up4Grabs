-- Add foreign key constraints to claims table

ALTER TABLE claims
ADD CONSTRAINT fk_claims_listing
FOREIGN KEY (listing_id)
REFERENCES "Listing"(id)
ON DELETE CASCADE;

-- Add foreign key for owner_id referencing User table
ALTER TABLE claims
ADD CONSTRAINT fk_claims_owner
FOREIGN KEY (owner_id)
REFERENCES "User"(id)
ON DELETE CASCADE;

-- Add foreign key for claimer_id referencing User table
ALTER TABLE claims
ADD CONSTRAINT fk_claims_claimer
FOREIGN KEY (claimer_id)
REFERENCES "User"(id)
ON DELETE CASCADE;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_claims_listing_id ON claims(listing_id);
CREATE INDEX IF NOT EXISTS idx_claims_owner_id ON claims(owner_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimer_id ON claims(claimer_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON claims(status);
