# Integration Tests

These tests interact with the running Supabase Edge Functions and the local Supabase instance.

## Prerequisites

1.  Supabase must be running locally: `supabase start`.
2.  Environment variables must be set. The tests look for `.env` in `supabase/functions/` or the project root.
    Required variables:
    - `SUPABASE_URL`
    - `SUPABASE_PUBLISHABLE_KEY`
    - `SUPABASE_SERVICE_ROLE_KEY`
    - `CLOUDINARY_CLOUD_NAME` (for listing images)

## Running Tests

Run the tests using Deno:

```bash
cd supabase/functions
deno task test:integration
```

## Code Coverage

To generate a code coverage report:

```bash
cd supabase/functions
deno task test:cov
```

To generate an HTML coverage report:

```bash
cd supabase/functions
deno task test:cov-html
open cov_profile/html/index.html
```

## Note

These tests make actual HTTP requests to the handlers. They bypass the `Deno.serve` listener but invoke the handler function directly with `Request` objects, which exercises the routing and controller logic. They also connect to the real local database.

