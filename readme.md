# Up4Grabs - Team Ctrl Alt Elite

## Description about the project
Up4Grabs is a free mobile application that facilitates the local exchange of unwanted items, enabling neighbors to give away and claim goods easily, thereby reducing waste and supporting community reuse.

Many functional household items are prematurely discarded into landfills because individuals find it inconvenient to sell or properly dispose of them. This contributes significantly to local waste accumulation and misses opportunities for community support, as valuable items could instead benefit those in need or on limited budgets.

To see more, view our mockup [here](https://taper-double-24789762.figma.site/).
​
## Key Features
* Effortless Posting: Users can post items by simply snapping a photo. The app utilizes AI to automatically populate the item's category, condition, and a basic description, which the user can quickly confirm. Items are posted for curbside pickup.
* Customizable Discovery: Buyers can establish a watchlist for specific item types (e.g., furniture, electronics, books) and define a geographical pickup radius around their location to find available items.
* Real-time Notifications: Buyers receive instant notifications when new items matching their watchlist or within their pickup radius become available.
* Item Management: Buyers can mark an item as "taken" once it has been picked up, updating its status for other users.
* AI-Powered Item Information: The app includes a feature where buyers can interact with an AI chat assistant to gather more details about a posted item and its features, leveraging integrations with APIs like Google Lens and Google Shopping.

## Instructions - TBD
 * Clear instructions for how to use the application from the end-user's perspective
 * How do you access it? For example: Are accounts pre-created or does a user register? Where do you start? etc. 
 * Provide clear steps for using each feature described in the previous section.
 * This section is critical to testing your application and must be done carefully and thoughtfully.
 
 ## Development requirements - TBD
 * What are the technical requirements for a developer to set up on their machine or server (e.g. OS, libraries, etc.)?
 * Briefly describe instructions for setting up and running the application. You should address this part like how one would expect a README doc of real-world deployed application would be.
 * You can see this [example](https://github.com/alichtman/shallow-backup#readme) to get started.
 
 ## Deployment and Github Workflow
In terms of Git, we will maintain the convention of creating appropriately named branches in the following format, <name-file/fix/module/purpose>​. We will disable any main branch pushes and will only allow for changes to be made to branches unless through pull requests to main. In terms of pull requests, we will create pull requests from our personal branches to the main branch. Depending on the content of the pull request we will assign atleast one reviewer to review the pull request before merging. Merges for the pull reqeuest will be made by the individual intiating the pull request. The pull request will contain an informative title that specifies the fix or feature implemented with a detailed description regarding updates and changes made to the files overall. In terms of deployment, we will clone the repository and write code in our local IDEs. To run, we will use `npm install` and `npm run andorid/ios`. We are also thinking of adding CI/CD to run tests before merges and to create test builds for each release tag. Specific details to be added once coding and deployment begins. We chose this workflow to ensure a clean repository with clear guidelines and descriptions to ensure that we all understand incoming pull requests and all updates made to the respository.

Describe your Git/GitHub workflow. Essentially, we want to understand how your team members share codebase, avoid conflicts and deploys the application.
​
 * Be concise, yet precise. For example, "we use pull-requests" is not a precise statement since it leaves too many open questions - Pull-requests from where to where? Who reviews the pull-requests? Who is responsible for merging them? etc.
 * If applicable, specify any naming conventions or standards you decide to adopt.
 * Describe your overall deployment process from writing code to viewing a live application
 * What deployment tool(s) are you using? And how?
 * Don't forget to **briefly justify why** you chose this workflow or particular aspects of it!

 ## Coding Standards and Guidelines
To maintain a clean codebase, we require the use of appropriate file, variable (in camel case), and function names that provide brief information on the purpose of the item. Each file will contain a relevant header including details such as the name, date, author, and brief description of its functions/purpose. We will also maintain a well documented codebase through brief comments explaining purpose and variables as needed.
​
 ## Licenses 
​
 Keep this section as brief as possible. You may read this [Github article](https://help.github.com/en/github/creating-cloning-and-archiving-repositories/licensing-a-repository) for a start.
​
 * What type of license will you apply to your codebase? And why?
 * What affect does it have on the development and use of your codebase?
