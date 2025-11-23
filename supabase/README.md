# Supabase Edge Functions API

Base URL prefix: `/functions/v1`.

Authenticated requests must send:
- `Authorization: Bearer <access_token>`
- `Content-Type: application/json` when a JSON body is present

---

## Local backend setup

These instructions are for running Supabase locally with the CLI.

### Prerequisites

- Docker
- Supabase CLI
- PostgreSQL client tools (`psql`)

### Start Supabase

From the repository root:

```bash
supabase start
```

This command can take a few minutes. When it finishes it prints connection details similar to:

```text
API URL: http://127.0.0.1:54321
GraphQL URL: http://127.0.0.1:54321/graphql/v1
S3 Storage URL: http://127.0.0.1:54321/storage/v1/s3
MCP URL: http://127.0.0.1:54321/mcp
Database URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
Studio URL: http://127.0.0.1:54323
Mailpit URL: http://127.0.0.1:54324
Publishable key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Secret key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
S3 Access Key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
S3 Secret Key: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
S3 Region: local
```

### Seed taxonomy tables

These values are core to the backend matching logic.

```bash
export PGUSER=postgres
export PGPASSWORD=postgres
export PGHOST=127.0.0.1
export PGPORT=54322
export PGDATABASE=postgres

psql -c "\copy taxonomy_attributes FROM 'supabase/seed/taxonomy_attributes_rows.csv' WITH (FORMAT CSV, HEADER true)"
psql -c "\copy taxonomy_categories FROM 'supabase/seed/taxonomy_categories_rows.csv' WITH (FORMAT CSV, HEADER true)"
```

### Verify taxonomy data

```bash
PGUSER=postgres PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54322 PGDATABASE=postgres psql <<EOF
SELECT * FROM taxonomy_categories LIMIT 5;
SELECT * FROM taxonomy_attributes LIMIT 5;
EOF
```

---

## Listings

### Create listing `POST /listings`

**Request body**

```json
{
  "title": "Free sofa",
  "description": "Lightly used three seat sofa",
  "categoryPath": "home.living-room.sofas",
  "status": "available",
  "condition": "good",
  "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
  "expiresAt": "2025-01-31T12:00:00.000Z",
  "attributes": {
    "color": "gray",
    "size": "3-seat"
  },
  "publicCenter": { "lat": 43.65, "lng": -79.38 },
  "preciseLocation": { "lat": 43.6505, "lng": -79.3804 }
}
```

**Response 201**

```json
{
  "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "title": "Free sofa",
  "description": "Lightly used three seat sofa",
  "status": "available",
  "condition": "good",
  "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
  "expiresAt": "2025-01-31T12:00:00.000Z",
  "attributes": {
    "color": "gray",
    "size": "3-seat"
  },
  "categoryPath": "home.living-room.sofas",
  "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
  "preciseLocation": "SRID=4326;POINT(-79.3804 43.6505)",
  "createdAt": "2025-01-01T12:34:56.000Z"
}
```

### List listings `GET /listings`

**Request**

`GET /functions/v1/listings?ownerId=6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001`

**Response 200**

```json
[
  {
    "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
    "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "title": "Free sofa",
    "description": "Lightly used three seat sofa",
    "status": "available",
    "condition": "good",
    "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
    "attributes": {
      "color": "gray",
      "size": "3-seat"
    },
    "categoryPath": "home.living-room.sofas",
    "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
    "preciseLocation": "SRID=4326;POINT(-79.3804 43.6505)",
    "createdAt": "2025-01-01T12:34:56.000Z"
  }
]
```

### Get listing by id `GET /listings/{listingId}`

**Request**

`GET /functions/v1/listings/f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001`

**Response 200**

```json
{
  "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "title": "Free sofa",
  "description": "Lightly used three seat sofa",
  "status": "available",
  "condition": "good",
  "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
  "attributes": {
    "color": "gray",
    "size": "3-seat"
  },
  "categoryPath": "home.living-room.sofas",
  "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
  "preciseLocation": "SRID=4326;POINT(-79.3804 43.6505)",
  "createdAt": "2025-01-01T12:34:56.000Z"
}
```

### Update listing `PATCH /listings/{listingId}`

**Request body**

```json
{
  "title": "Updated sofa title",
  "status": "available"
}
```

**Response 200**

```json
{
  "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "title": "Updated sofa title",
  "description": "Lightly used three seat sofa",
  "status": "available",
  "condition": "good",
  "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
  "attributes": {
    "color": "gray",
    "size": "3-seat"
  },
  "categoryPath": "home.living-room.sofas",
  "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
  "preciseLocation": "SRID=4326;POINT(-79.3804 43.6505)",
  "createdAt": "2025-01-01T12:34:56.000Z"
}
```

### Nearby listings `GET /listings/nearby`

**Request**

`GET /functions/v1/listings/nearby?radius=5`

**Response 200**

```json
[
  {
    "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
    "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "title": "Free sofa",
    "status": "available",
    "categoryPath": "home.living-room.sofas",
    "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
    "distance": 2.3
  }
]
```

Recent listings `GET /listings/recent` returns the same shape ordered by `createdAt`.

---

## Watchlist

### Create watchlist `POST /watchlist`

**Request body**

```json
{
  "keyword": "plants",
  "category_path": "fr.fr-12",
  "lat": 43.664604,
  "lng": -79.398697,
  "radius_km": 10,
  "attributes": {
    "attr-1": "val-1"
  }
}
```

**Response 201**

```json
{
  "id": "b3f47b9c-9b0c-4f0e-8b2e-4c77f3e60001"
}
```

### List watchlists `GET /watchlist`

**Request**

`GET /functions/v1/watchlist`

**Response 200**

```json
[
  {
    "id": "b3f47b9c-9b0c-4f0e-8b2e-4c77f3e60001",
    "user_id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "keyword": "plants",
    "category_path": "fr.fr-12",
    "attributes": {
      "attr-1": "val-1"
    },
    "center": "SRID=4326;POINT(-79.398697 43.664604)",
    "radius_km": 10,
    "matched_listing_ids": ["f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001"],
    "created_at": "2025-01-01T12:00:00.000Z"
  }
]
```

### Update watchlist `PATCH /watchlist/{watchlistId}`

All required fields must be provided.

**Request body**

```json
{
  "keyword": "updated plants",
  "category_path": "fr.fr-12",
  "attributes": {
    "attr-1": "val-1"
  },
  "radius_km": 15,
  "lat": 43.664604,
  "lng": -79.398697
}
```

**Response 204**

Empty body.

### List matched items `GET /watchlist/items`

**Request**

`GET /functions/v1/watchlist/items`

**Response 200**

```json
[
  {
    "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
    "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "title": "Free Lily Plant",
    "status": "available",
    "categoryPath": "fr.fr-12.fr-12-2",
    "publicCenter": "SRID=4326;POINT(-79.398697 43.664604)"
  }
]
```

`GET /watchlist/items/{watchlistId}` returns the same shape for a specific watchlist.

---

## Users

### Upsert user `POST /users`

**Request**

`POST /functions/v1/users`

Headers include `Authorization: Bearer <access_token>`. No body is required.

**Response 200**

```json
{
  "id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "displayName": "alice",
  "role": "user",
  "ratingAvg": 0,
  "ratingCount": 0,
  "createdAt": "2025-01-01T12:00:00.000Z"
}
```

### Get user `GET /users/{id}`

**Request**

`GET /functions/v1/users/6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001`

**Response 200**

```json
{
  "id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "displayName": "alice",
  "role": "user",
  "ratingAvg": 4.5,
  "ratingCount": 10,
  "city": "Toronto",
  "photoUrl": "https://example.com/avatar.jpg",
  "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
  "createdAt": "2025-01-01T12:00:00.000Z"
}
```

### Update user `PATCH /users/{id}`

**Request body**

```json
{
  "displayName": "Updated Name",
  "city": "Toronto"
}
```

**Response 200**

```json
{
  "id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "displayName": "Updated Name",
  "role": "user",
  "ratingAvg": 4.5,
  "ratingCount": 10,
  "city": "Toronto",
  "photoUrl": "https://example.com/avatar.jpg",
  "publicCenter": "SRID=4326;POINT(-79.38 43.65)",
  "createdAt": "2025-01-01T12:00:00.000Z"
}
```

### User stats `GET /users/{id}/stats`

**Request**

`GET /functions/v1/users/6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001/stats`

**Response 200**

```json
{
  "userId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "displayName": "alice",
  "ratingAvg": 4.5,
  "ratingCount": 10,
  "stats": {
    "listingsPosted": 12,
    "activeListings": 3,
    "completedListings": 9,
    "claimsReceived": 4,
    "claimsMade": 7,
    "memberSince": "2024-06-01T10:00:00.000Z"
  }
}
```

---

## Search

### Search listings `GET /search`

**Request**

`GET /functions/v1/search?q=sofa&category_path=home.living-room&limit=10&offset=0`

**Response 200**

```json
[
  {
    "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
    "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "title": "Free sofa",
    "description": "Lightly used three seat sofa",
    "status": "available",
    "categoryPath": "home.living-room.sofas",
    "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
    "createdAt": "2025-01-01T12:34:56.000Z"
  }
]
```

---

## Claims

### Create claim `POST /claims`

**Request body**

```json
{
  "listingId": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001"
}
```

**Response 201**

```json
{
  "id": "2a4d7a4e-3d8e-4fd6-bc9c-4540f1a60001",
  "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "owner_id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "claimer_id": "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001",
  "status": "pending",
  "created_at": "2025-01-05T10:00:00.000Z",
  "updated_at": "2025-01-05T10:00:00.000Z",
  "conversationId": "b7b5d4ec-7b5e-4d02-9e73-66a8ab320001"
}
```

### List claims `GET /claims`

**Request**

`GET /functions/v1/claims?as=owner&status=pending&listing_id=f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001`

**Response 200**

```json
{
  "claims": [
    {
      "id": "2a4d7a4e-3d8e-4fd6-bc9c-4540f1a60001",
      "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
      "owner_id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
      "claimer_id": "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001",
      "status": "pending",
      "created_at": "2025-01-05T10:00:00.000Z",
      "updated_at": "2025-01-05T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

### Get claim `GET /claims/{id}`

**Request**

`GET /functions/v1/claims/2a4d7a4e-3d8e-4fd6-bc9c-4540f1a60001`

**Response 200**

```json
{
  "id": "2a4d7a4e-3d8e-4fd6-bc9c-4540f1a60001",
  "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "owner_id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "claimer_id": "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001",
  "status": "pending",
  "created_at": "2025-01-05T10:00:00.000Z",
  "updated_at": "2025-01-05T10:00:00.000Z",
  "listing": {
    "id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
    "title": "Free sofa",
    "description": "Lightly used three seat sofa",
    "photoUrls": [
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1760757435065_0.png",
    "https://lkoqfuyydutxtxrxubxd.supabase.co/storage/v1/object/public/listing-images/uploads/1763366049484_0.png"
  ],
    "status": "available",
    "ownerId": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001"
  }
}
```

### Update claim status `PATCH /claims/{id}`

**Request body**

```json
{
  "status": "accepted"
}
```

**Response 200**

```json
{
  "id": "2a4d7a4e-3d8e-4fd6-bc9c-4540f1a60001",
  "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "owner_id": "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
  "claimer_id": "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001",
  "status": "accepted",
  "created_at": "2025-01-05T10:00:00.000Z",
  "updated_at": "2025-01-05T10:05:00.000Z"
}
```

`DELETE /claims/{id}` returns the updated claim with `status` set to `cancelled`.

---

## Messaging

### List conversations `GET /messaging/conversations`

**Request**

`GET /functions/v1/messaging/conversations`

**Response 200**

```json
[
  {
    "id": "b7b5d4ec-7b5e-4d02-9e73-66a8ab320001",
    "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
    "participantIds": [
      "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
      "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001"
    ],
    "last_message_at": "2025-01-05T10:10:00.000Z"
  }
]
```

### Create or get conversation `POST /messaging/conversations/{listingId}`

**Request**

`POST /functions/v1/messaging/conversations/f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001`

No body required.

**Response 201**

```json
{
  "id": "b7b5d4ec-7b5e-4d02-9e73-66a8ab320001",
  "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "participantIds": [
    "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001"
  ],
  "last_message_at": "2025-01-05T10:10:00.000Z"
}
```

If a conversation already exists the endpoint returns `200` with the same shape.

### Get conversation `GET /messaging/conversations/{conversationId}`

**Request**

`GET /functions/v1/messaging/conversations/b7b5d4ec-7b5e-4d02-9e73-66a8ab320001`

**Response 200**

```json
{
  "id": "b7b5d4ec-7b5e-4d02-9e73-66a8ab320001",
  "listing_id": "f9c7f9c0-7a4b-4c8b-9f1e-2b55a5c8b001",
  "participantIds": [
    "6fbcf2a1-8a5c-4c2d-9d55-9a9b01fd0001",
    "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001"
  ],
  "last_message_at": "2025-01-05T10:10:00.000Z"
}
```

### List messages `GET /messaging/conversations/{conversationId}/messages`

**Request**

`GET /functions/v1/messaging/conversations/b7b5d4ec-7b5e-4d02-9e73-66a8ab320001/messages`

**Response 200**

```json
[
  {
    "id": "af7c6c40-1d5d-4c77-a23f-1e4f8f5c0001",
    "conversation_id": "b7b5d4ec-7b5e-4d02-9e73-66a8ab320001",
    "sender_id": "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001",
    "text": "Hi, is this still available?",
    "photo_url": null,
    "created_at": "2025-01-05T10:11:00.000Z"
  }
]
```

### Send message `POST /messaging/conversations/{conversationId}/messages`

**Request body**

```json
{
  "text": "Hi, I can pick this up tomorrow.",
  "photo_url": null
}
```

**Response 201**

```json
{
  "id": "af7c6c40-1d5d-4c77-a23f-1e4f8f5c0002",
  "conversation_id": "b7b5d4ec-7b5e-4d02-9e73-66a8ab320001",
  "sender_id": "8b5fa3b9-7cd3-41b8-8f41-9f0f6c1e0001",
  "text": "Hi, I can pick this up tomorrow.",
  "photo_url": null,
  "created_at": "2025-01-05T10:12:00.000Z"
}
```

---

## Taxonomy

### List categories `GET /taxonomy/categories`

**Request**

`GET /functions/v1/taxonomy/categories?category_path=fr.fr-12`

**Response 200**

```json
[
  {
    "category_path": "fr.fr-12.fr-12-2",
    "category_name": "Indoor plants",
    "attributes": [
      "attr-1",
      "attr-5"
    ]
  }
]
```

### Get attributes `GET /taxonomy/attributes`

**Request**

`GET /functions/v1/taxonomy/attributes?attribute_ids=attr-1,attr-5`

**Response 200**

```json
[
  {
    "attribute_id": "attr-1",
    "attribute_name": "Plant size",
    "values": [
      {
        "value_id": "small",
        "name": "Small"
      },
      {
        "value_id": "large",
        "name": "Large"
      }
    ]
  }
]
```

---

## AI features

### Autofill listing from image `GET /ai-features/autofill`

**Request**

`GET /functions/v1/ai-features/autofill?url=https%3A%2F%2Flkoqfuyydutxtxrxubxd.supabase.co%2Fstorage%2Fv1%2Fobject%2Fpublic%2Flisting-images%2Fuploads%2F1760757435065_0.png`

**Response 200**

```json
{
  "title": "Indoor plant in ceramic pot",
  "description": "Healthy green indoor plant in a white ceramic pot.",
  "category": "fr.fr-12.fr-12-2 - Indoor plants",
  "condition": "Like New",
  "attributes": {
    "attr-1 - Plant size": "size-m - Medium",
    "attr-5 - Pot color": "white - White"
  }
}
```


