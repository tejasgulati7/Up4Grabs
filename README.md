# Up4Grabs - Team Ctrl Alt Elite

## Description about the project

Up4Grabs is a free mobile application that facilitates the local exchange of unwanted items, enabling neighbors to give away and claim goods easily, thereby reducing waste and supporting community reuse.

Many functional household items are prematurely discarded into landfills because individuals find it inconvenient to sell or properly dispose of them. This contributes significantly to local waste accumulation and misses opportunities for community support, as valuable items could instead benefit those in need or on limited budgets.

To see more, view our mockup [here](https://taper-double-24789762.figma.site/).
​

## Key Features

- Effortless Posting: Users can post items by simply snapping a photo. The app utilizes AI to automatically populate the item's category, condition, and a basic description, which the user can quickly confirm. Items are posted for curbside pickup.
- Customizable Discovery: Buyers can establish a watchlist for specific item types (e.g., furniture, electronics, books) and define a geographical pickup radius around their location to find available items.
- Real-time Notifications: Buyers receive instant notifications when new items matching their watchlist or within their pickup radius become available.
- Item Management: Buyers can mark an item as "taken" once it has been picked up, updating its status for other users.
- AI-Powered Item Information: The app includes a feature where buyers can interact with an AI chat assistant to gather more details about a posted item and its features, leveraging integrations with APIs like Google Lens and Google Shopping.

## Instructions

1.  Users will install the mobile application from the app store.
2.  They will create a general account that allows them access to our platform as both a buyer and a seller.
3.  To post, simply take a photo through the application or upload one in the post section. Our AI will help add details from the photo, however users can manually add some now as well.
4.  To create a watchlist, simply add your wanted items in the watchlist section and set your preferred geographical radius.
5.  To chat with AI regarding a posting select the post and click the chat button.
6.  When picking up an item, the buyer can select the "taken" option on the posting.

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
   npm install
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
