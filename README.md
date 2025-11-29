# Up4Grabs - Team Ctrl Alt Elite

![Up4Grabs](https://github.com/user-attachments/assets/81e642ff-78b7-4adc-b1de-e45bb5c14281)

## Description about the project

Up4Grabs is a free mobile application that facilitates the local exchange of unwanted items, enabling neighbors to give away and claim goods easily, thereby reducing waste and supporting community reuse.

Many functional household items are prematurely discarded into landfills because individuals find it inconvenient to sell or properly dispose of them. This contributes significantly to local waste accumulation and misses opportunities for community support, as valuable items could instead benefit those in need or on limited budgets.

To see more, view our mockup [here](https://taper-double-24789762.figma.site/).


## Instructions

You can access the deployed version of Up4Grabs [here](https://project-6-up4-grabs.vercel.app/). Follow the steps below to explore the app:

1. Create an Account or Log In

   Visit the link above and click “Sign Up” to create an account using your email and password. If you already have an account, click “Log In” to access the platform.

   Once logged in, you’ll be able to browse, post, and manage items.

2. Explore key use cases below

## Features

Our implementation focuses on enabling smooth item exchange within local communities. Below is a breakdown of the core capabilities.

### 1. Post Items

   <img src="https://github.com/user-attachments/assets/1fdc8f61-888e-4673-bbc3-2046b4241707" alt="posting" width="25%"/>

Easily create new listings for items you wish to give away.
- Upload photos and provide details (title, category, condition, pickup info).
- Listings automatically appear in the community feed.

### 2. Browse & Discover
Explore items in your neighborhood through "Free items near you" and "Recently posted" feeds.
- Real-time updates for new local listings.
- View item details including photos and distance.

<p align="center">
  <img src="frontend/assets/screenshots/home1.png" alt="Home screen (nearby listings)" width="25%"/>
  <img src="frontend/assets/screenshots/home2.png" alt="Home screen (recent listings)" width="25%"/>
</p>

### 3. Search & Filter

   <img src="https://github.com/user-attachments/assets/bfecf6b1-d8eb-4393-8384-5dc31681bccc" alt="filter" width="25%"/>

Quickly find what you need using keyword search and dynamic filters.
- Filter by category (powered by Shopify's taxonomy), condition, and distance.
- Instant result updates.

### 4. Watchlist & Notifications

   <img src="https://github.com/user-attachments/assets/5f749a14-3aba-49d1-b30a-e18a4cee4f83" alt="watchlist" width="25%"/>

Stay updated on specific items you are looking for.
- Add keywords (e.g., "desk") to your watchlist.
- Receive push notifications when matching items are posted within 5 km.

### 5. Claiming System

   <img src="https://github.com/user-attachments/assets/48bd605e-37f3-4de1-b065-ed75b0adef84" alt="claiming" width="25%"/>
   <img src="https://github.com/user-attachments/assets/b9eaa5df-f1ac-41d1-a3cd-2d0a7f0aed86" alt="accepting a claim" width="25%"/>

Seamlessly claim items and coordinate pickup.
- Claim items directly from the listing.
- Owner approval workflow to manage item availability.

### 6. Secure Authentication
- Secure account creation and login to manage your posts and claims.
- Personalized profile and session persistence.

### 7. Chat about the item

   <img src="https://github.com/user-attachments/assets/413d0552-2f19-4377-bf51-cbb7456ad374" alt="chat" width="25%"/>

- Chat with an AI bot to get more information about the item.
- Chat with the owner of the item to coordinate pickup and ask questions.

## Project structure and setup

This repository includes both the mobile app and the backend:

- **Frontend (Expo / React Native)** – see `frontend/README.md` for environment setup, running the app, and tests.
- **Backend (Supabase)** – see `supabase/readme.md` for database schema, local Supabase CLI setup, and API / edge function documentation.

At a high level you will need:

- Node.js 18+ and npm for the frontend
- A Supabase project (local via CLI or hosted) for the backend

## Backend Testing and Code Coverage

The backend uses integration tests that call actual Edge Function handlers against a local Supabase instance. Coverage hovers around **81%** due to limitations inherent to integration testing: difficult-to-simulate error paths (database failures, client initialization), external service dependencies (Cloudinary, Gemini API), and edge cases that are hard to trigger reliably.

For testing documentation and how to run tests, see `supabase/functions/tests-integration/README.md`.

**Note:** GitHub Actions CI tests are failing due to CSC301's GitHub organization rate limits. Tests pass locally and the CI used to pass before the CSC301 organization reached its rate limits.

<p align="center">
  <img src="frontend/assets/screenshots/coverage_page.png" alt="Coverage report" width="100%"/>
</p>


## Deployment and Github Workflow

In terms of Git, we will maintain the convention of creating appropriately named branches in the following format, `<name-file/fix/module/purpose>`​. We will disable any main branch pushes and will only allow for changes to be made to branches unless through pull requests to main. In terms of pull requests, we will create pull requests from our personal branches to the main branch. Depending on the content of the pull request we will assign atleast one reviewer to review the pull request before merging. Merges for the pull reqeuest will be made by the individual intiating the pull request. The pull request will contain an informative title that specifies the fix or feature implemented with a detailed description regarding updates and changes made to the files overall. In terms of deployment, we will clone the repository and write code in our local IDEs. To run, we will use `npm install` and `npm run android/ios`. We are also thinking of adding CI/CD to run tests before merges and to create test builds for each release tag. Specific details to be added once coding and deployment begins. We chose this workflow to ensure a clean repository with clear guidelines and descriptions to ensure that we all understand incoming pull requests and all updates made to the respository.

## Coding Standards and Guidelines

To maintain a clean codebase, we require the use of appropriate file, variable (in camel case), and function names that provide brief information on the purpose of the item. Each file will contain a relevant header including details such as the name, date, author, and brief description of its functions/purpose. We will also maintain a well documented codebase through brief comments explaining purpose and variables as needed.
​

## Licenses

​This codebase is licensed under the MIT License. We will be using this licensing as it allows for others to use, publish, and distribute our code if they wish to do so. This licensing allows our code to be used for the purposes of good in the future and allows others to grow through the use of our work. In terms of development, this licensing has no significant effect however through our style guidlines we will maintain a clean codebase to allow ease of use for any individuals who wish to do so.
