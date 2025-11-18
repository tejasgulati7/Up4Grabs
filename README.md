# Up4Grabs - Team Ctrl Alt Elite

## Description about the project

Up4Grabs is a free mobile application that facilitates the local exchange of unwanted items, enabling neighbors to give away and claim goods easily, thereby reducing waste and supporting community reuse.

Many functional household items are prematurely discarded into landfills because individuals find it inconvenient to sell or properly dispose of them. This contributes significantly to local waste accumulation and misses opportunities for community support, as valuable items could instead benefit those in need or on limited budgets.

To see more, view our mockup [here](https://taper-double-24789762.figma.site/).


## Instructions

You can access the deployed version of Up4Grabs [here](https://project-6-up4-grabs.vercel.app/). Follow the steps below to explore and test the app:

1. Create an Account or Log In

   Visit the link above and click “Sign Up” to create an account using your email and password. If you already have an account, click “Log In” to access the platform.

   Once logged in, you’ll be able to browse, post, and manage items.

2. Browse Available Items

   On the Home page, explore items that have been posted by other users. You’ll see sections such as "Free items near you" and “Recently posted”, which automatically update with new listings in your area.

   Tap on any item to view more details.

3. Post an Item to Give Away

   Click “Post" to post an item you want to give away. You will eventually be able to take a photo but for now you can upload one from your device.

   Fill in the details:
   - Title
   - Category (powered by Shopify’s taxonomy)
   - Condition
   - Pickup instructions

   Once posted, your item will appear in the feed within a minute.

4.  Search and Filter Listings

   Use the search bar to find items by keyword. You can filter by category to narrow your results.

   Listings update instantly when filters are applied.

5. Claim an Item

   When you find something you want, open the listing and click “Claim”. The claim must be approved by the owner.

   Then you and the owner can arrange pickup details.

## Key Use Cases
Our implementation focuses on enabling smooth item exchange within local communities, from posting to claiming and discovering items nearby. Below is a breakdown of the core use cases we've implemented and their supported functionality.

You can view the complete list of user stories and their implementation status in our [GitHub Projects board](https://github.com/orgs/csc301-2025-f/projects/4/views/1).

1. [Post an Item to Give Away](https://github.com/csc301-2025-f/project-6-Up4Grabs/issues/2#issue-3460930020)

   User Story: As an owner, I want to quickly post an item I’m giving away by snapping a photo and adding details in order to make it available for others to claim.

   Description:
   Owners can create a new listing by uploading (or eventually snapping) a photo of the item, entering details like title, category, condition, pickup instructions, and location. Once posted, the item appears in the public feed within one minute for others to claim.

   Key Features:
   - Upload photo (or eventually take one directly from camera)
   - Input details (title, category, condition, pickup info)
   - Confirmation message after posting
   - Listing auto-appears in community feed

2. [Browse Nearby and Recent Listings](https://github.com/csc301-2025-f/project-6-Up4Grabs/issues/7#issue-3460984622)

   User Story: As a claimer, I want to see a list of items recently posted near me in order to easily find what’s available in my neighborhood.

   Description:
   Claimers can explore listings around their location using Near Me and Recently Posted feeds. Each item card shows a photo, title, and time since posted.

   Key Features:
   - Real-time "Free items near you" and “Recently posted” sections
   - Auto-updates when new listings are posted nearby

<p align="center">
  <img src="frontend\assets\screenshots\home1.png" alt="Home1" width="25%"/>
  <img src="frontend\assets\screenshots\home2.png" alt="Home2" width="25%"/>
</p>

3. [Search and Filter Listings](https://github.com/csc301-2025-f/project-6-Up4Grabs/issues/6#issue-3460931435)

   User Story: As a claimer, I want to filter and search items in the feed in order to quickly find what I’m looking for.

   Description:
   Users can quickly locate desired items by searching with keywords or applying filters such as category, condition, and distance. Results update instantly for a seamless browsing experience.

   Key Features:
   - Keyword-based search bar
   - Shopify’s taxonomy used for item categorization
   - Dynamic filters for category
   - Results refresh within 2 seconds

4. [Add Items to Watchlist and Get Notifications](https://github.com/csc301-2025-f/project-6-Up4Grabs/issues/5#issue-3460931148) (implemented in backend only)

   User Story: As a claimer, I want to add certain items (e.g., “desk,” “microwave”) to a watchlist in order to be notified when they are posted nearby.

   Description:
   Claimers can add keywords (e.g., “desk,” “microwave”) to their watchlist and get notified when an item matching that keyword is posted nearby. Users can toggle notifications on or off per keyword.

   Key Features:
   - Customizable keyword-based watchlist
   - Push notifications for matching nearby posts (within 5 km)
   - Toggle notifications on/off for specific keywords

5. [Claim an Item](https://github.com/csc301-2025-f/project-6-Up4Grabs/issues/4#issue-3460930875)

   User Story: As a claimer, I want to claim an available item in order to arrange pickup with the owner.

   Description:
   When a user finds an item they’re interested in, they can claim it directly through the listing. The item is then marked as claimed, and the owner can accept or the claimer can cancel. After an accepted claim both parties can coordinate pickup.

   Key Features:
   - “Claim” button on item listing
   - Notifications sent to both parties (coming soon)

6. [Authentication (Login/Signup)](https://github.com/csc301-2025-f/project-6-Up4Grabs/issues/87)

   User Story: As a user, I want to create an account and securely log in so that I can post, claim, and manage items personalized to my profile.

   Description:
   All users can create an account and sign in securely to access posting, claiming, and personalized notifications.

   Key Features:
   - Secure login and signup flow
   - User session persistence

## Development requirements

### Prerequisites

- Operating System: macOS, Windows, or Linux
- Node.js v18+ and npm (or Yarn)
- Git (for version control)
- Expo (https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=simulated&mode=development-build&buildEnv=local)
- React Native CLI
- Android Studio (https://developer.android.com/studio) or Xcode (only on Mac)

### Setup

## Get started with Front-End

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

0. Clone the repository:
   ```bash
   git clone https://github.com/CSC301/<project-6-Up4Grabs>.git
   cd <frontend>
   ```
1. Install dependencies
   ```bash
   npm ci
   ```
2. Start the app
   ```bash
   npx expo start
   ```
3. In the output, you'll find options to open the app in a

   - [development build](https://docs.expo.dev/develop/development-builds/introduction/)
   - [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
   - [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
   - [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

   You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get started with Backend
1. First, install the following dependencies based on their installation instructions:
   - [Docker](https://docs.docker.com/engine/install/)
   - [Supabase](https://supabase.com/docs/guides/local-development/cli/getting-started?queryGroups=platform&platform=macos)
   - [PostgreSQL](https://www.postgresql.org/download/)

2. Run the following command from the root of the repo
   ```
   supabase start
   ```
   This command will take a while to run. After it has run, it should output the following information. This information should be all you need to connect the frontend to the local backend instance.
   ```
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

3. Run the following command to seed the taxonomy table with the starter values pulled from the Shopify Standard Taxonomy. These values are core to our backend logic.
   ```
   export PGUSER=postgres
   export PGPASSWORD=postgres
   export PGHOST=127.0.0.1
   export PGPORT=54322
   export PGDATABASE=postgres
   
   psql -c "\copy taxonomy_attributes FROM 'supabase/seed/taxonomy_attributes_rows.csv' WITH (FORMAT CSV, HEADER true)"
   psql -c "\copy taxonomy_categories FROM 'supabase/seed/taxonomy_categories_rows.csv' WITH (FORMAT CSV, HEADER true)"
   ```

4. Verify that the tables were populated. Run the following command and check that the output has some taxonomy information
   ```
   PGUSER=postgres PGPASSWORD=postgres PGHOST=127.0.0.1 PGPORT=54322 PGDATABASE=postgres psql <<EOF
   SELECT * FROM taxonomy_categories LIMIT 5;
   SELECT * FROM taxonomy_attributes LIMIT 5;
   EOF
   ```

### Notes

- Make sure your emulator/device is running.
- For more info, see the official React Native docs: https://reactnative.dev/docs/environment-setup

## Deployment and Github Workflow

In terms of Git, we will maintain the convention of creating appropriately named branches in the following format, `<name-file/fix/module/purpose>`​. We will disable any main branch pushes and will only allow for changes to be made to branches unless through pull requests to main. In terms of pull requests, we will create pull requests from our personal branches to the main branch. Depending on the content of the pull request we will assign atleast one reviewer to review the pull request before merging. Merges for the pull reqeuest will be made by the individual intiating the pull request. The pull request will contain an informative title that specifies the fix or feature implemented with a detailed description regarding updates and changes made to the files overall. In terms of deployment, we will clone the repository and write code in our local IDEs. To run, we will use `npm install` and `npm run android/ios`. We are also thinking of adding CI/CD to run tests before merges and to create test builds for each release tag. Specific details to be added once coding and deployment begins. We chose this workflow to ensure a clean repository with clear guidelines and descriptions to ensure that we all understand incoming pull requests and all updates made to the respository.

## Coding Standards and Guidelines

To maintain a clean codebase, we require the use of appropriate file, variable (in camel case), and function names that provide brief information on the purpose of the item. Each file will contain a relevant header including details such as the name, date, author, and brief description of its functions/purpose. We will also maintain a well documented codebase through brief comments explaining purpose and variables as needed.
​

## Licenses

​This codebase is licensed under the MIT License. We will be using this licensing as it allows for others to use, publish, and distribute our code if they wish to do so. This licensing allows our code to be used for the purposes of good in the future and allows others to grow through the use of our work. In terms of development, this licensing has no significant effect however through our style guidlines we will maintain a clean codebase to allow ease of use for any individuals who wish to do so.
