# Up4Grabs / Ctrl Alt Elite, Team 6
> _Note:_ This document will evolve throughout your project. You commit regularly to this file while working on the project (especially edits/additions/deletions to the _Highlights_ section). 
 > **This document will serve as a master plan between your team, your partner and your TA.**

## Product Details
 
#### Q1: What is the product?

Up4Grabs is a free mobile application that facilitates the local exchange of unwanted items, enabling neighbors to give away and claim goods easily, thereby reducing waste and supporting community reuse.

#### The Problem We're Solving

Many functional household items are prematurely discarded into landfills because individuals find it inconvenient to sell or properly dispose of them. This contributes significantly to local waste accumulation and misses opportunities for community support, as valuable items could instead benefit those in need or on limited budgets. We do not have a project partner.

#### Product Features:

* Effortless Posting: Users can post items by simply snapping a photo. The app utilizes AI to automatically populate the item's category, condition, and a basic description, which the user can quickly confirm. Items are posted for curbside pickup.
* Customizable Discovery: Buyers can establish a watchlist for specific item types (e.g., furniture, electronics, books) and define a geographical pickup radius around their location to find available items.
* Real-time Notifications: Buyers receive instant notifications when new items matching their watchlist or within their pickup radius become available.
* Item Management: Buyers can mark an item as "taken" once it has been picked up, updating its status for other users.
* AI-Powered Item Information: The app includes a feature where buyers can interact with an AI chat assistant to gather more details about a posted item and its features, leveraging integrations with APIs like Google Lens and Google Shopping.

#### Mock-up Link:

You can view the user interface and interaction flows for Up4Grabs in [Figma](https://taper-double-24789762.figma.site/). For easy reference, below are four interfaces for viewing the homepage, uploading a photo, viewing an item listing, and adding a wishlist.

<img width="210" alt="Feed" src="https://github.com/user-attachments/assets/3a6c7454-2f27-4290-93f1-59adfb19f21e" />
<img width="210" alt="Upload" src="https://github.com/user-attachments/assets/eb422989-a623-4feb-9748-b4a23f41cc27" />
<img width="210" alt="AI Listing" src="https://github.com/user-attachments/assets/9701aeb0-129e-4638-b1e2-3ecbedf0577c" />
<img width="210" alt="Wishlists" src="https://github.com/user-attachments/assets/96c21cf5-cdb6-4b28-b418-7bc287457142" />

#### Q2: Who are your target users?

#### Persona 1: The Decluttering Homeowner

- Name: Susan Patel
- Age: 42
- Occupation: Marketing Manager
- Location: Suburban neighborhood
- Goals & Motivations:
  - Wants to free up space in her home
  - Prefers her items go to good use rather than the landfill
  - Values quick, easy pickup (she doesn’t want to deal with selling hassles)
- Pain Points:
  - Large, heavy furniture that’s inconvenient to move
  - Frustrated by no-shows when offering items online
- Behavior:
  - Active on Facebook Marketplace and Buy Nothing groups, but doesn’t like dealing with strangers messaging endlessly
  - Prefers a streamlined, “drop it on the curb” pickup model

#### Persona 2: The Downsizing Business

- Name: Jordan Lee
- Age: 36
- Occupation: Office Manager at a mid-size tech firm
- Location: Downtown city core
- Goals & Motivations:
  - Needs to quickly clear out office furniture during a move
  - Wants to avoid the cost of junk removal services
  - Would rather donate/reuse than waste
- Pain Points:
  - Large volume of items, often within a tight timeline
  - Logistics of coordinating multiple pickups
- Behavior:
  - Searches online for free haul-away services
  - Uses LinkedIn/community boards to announce giveaways but finds it inefficient

#### Persona 3: The Budget Incoming Student

- Name: Emily Nguyen
- Age: 19
- Occupation: First-year university student
- Location: Student housing near campus
- Goals & Motivations:
  - Needs affordable (ideally free) furniture and appliances to set up her first apartment
  - Wants quick access to essentials (desk, chair, bedframe) without spending much
- Pain Points:
  - Limited budget, can’t afford new furniture
  - Doesn’t own a car, so large-item pickup is tricky
- Behavior:
  - Scours Facebook groups and Kijiji for free/cheap listings
  - Relies on friends with cars or delivery options

#### Persona 4: The Moving-Out Student

- Name: Marcus Johnson
- Age: 22
- Occupation: Final-year student, moving out of dorms
- Location: University of Toronto
- Goals & Motivations:
  - Wants to quickly get rid of furniture and small appliances before leaving town.
  - Prefers not to throw things away out of guilt/waste.
- Pain Points:
  - Last-minute moving deadlines.
  - Struggles to find takers for items in good condition.
- Behavior:
  - Posts in student group chats and online forums.
  - Leaves items outside dorms hoping someone picks them up.

#### Shared Interests Across Target Users

- Convenience - All groups want minimal friction.
- Time sensitivity - Businesses and outgoing students have deadlines and incoming students want quick furnishing.
- Transport logistics - Students may lack cars, businesses may have bulk items, homeowners may have heavy furniture.
- Sustainability matters - Avoiding waste is a shared motivator.

#### Q3: Why would your users choose your product? What are they using today to solve their problem/need?

> Short (1 - 2 min' read max)
 * We want you to "connect the dots" for us - Why does your product (as described in your answer to Q1) fits the needs of your users (as described in your answer to Q2)?
 * Explain the benefits of your product explicitly & clearly. For example:
    * Save users time (how and how much?)
    * Allow users to discover new information (which information? And, why couldn't they discover it before?)
    * Provide users with more accurate and/or informative data (what kind of data? Why is it useful to them?)
    * Does this application exist in another form? If so, how does your differ and provide value to the users?
    * How does this align with your partner's organization's values/mission/mandate?
  
Although there are platforms where you can sell and give away old furniture and items, typically these platforms do not cater towards individuals looking solely for free items. Up4Grabs is unique in the sense that all items on the platform are free which comes alongside the ease of use in creating posts through our AI and the real time alert system for items on your watchlist in your area. The average buyer on Up4Grabs is looking for quick access to free items geographically close to them, which through the use of Up4Grabs notification system is possible. The average seller on Up4Grabs is looking to quickly give away items (similar to leaving free items on your curb side but faster), which is possible through our image scanning and AI component. Furthermore, similar platforms include Kijiji and eBay, however these websites have listings for various items for sale that are mostly not free. Typically these platforms get crowded with items that are being sold for money and many free items are not promoted as much due to the influx in paid items. Moreover, these websites do not provide as much value in comparison to Up4Grabs as they do not contain our image processing AI features and specific geographical watchlists. 

The following is a highlight on some of the key benefits:

* Up4Grabs saves time for both sellers and buyers alike.
    * With the use of our watchlists and geographical radius filters, buyers will be automatically notified when a free item that they        want is in their area. This saves the buyer time in scrolling for hours looking for cheap and quality items across multiple websites. It also saves them time in travelling to their wanted items as they will know their items are in a relatively close distance based on their geographical filter. 
    * With the use of our AI system, sellers won’t have to waste hours creating the perfect post to market their unwanted items online. Our AI will be able to populate relevant details from an image of the product, saving crucial time for the seller. 
* Up4Grabs provides informative data to buyers on the platform. 
    * Buyers are exposed to new information instantaneously through the notifications system for items they want in their area. Without Up4Grabs, typically sellers might put these items out on their curbside hoping someone might come to pick it up or they might post it on other reselling apps which do not have as efficient of an alerting system as our product.


#### Q4: What are the user stories that make up the Minumum Viable Product (MVP)?

 * At least 5 user stories concerning the main features of the application - note that this can broken down further
 * You must follow proper user story format (as taught in lecture) ```As a <user of the app>, I want to <do something in the app> in order to <accomplish some goal>```
 * User stories must contain acceptance criteria. Examples of user stories with different formats can be found here: https://www.justinmind.com/blog/user-story-examples/. **It is important that you provide a link to an artifact containing your user stories**.
 * If you have a partner, these must be reviewed and accepted by them. You need to include the evidence of partner approval (e.g., screenshot from email) or at least communication to the partner (e.g., email you sent)

### Priority 1
1. As an owner, I want to quickly post an item I’m giving away by snapping a photo and adding details in order to make it available for others to claim.
- User can take a new photo or upload from gallery.
- Required fields: title, category, condition, pickup instructions, location.
- On successful post, user sees a confirmation message with option to view listing or post another item.
- Posted item is visible in the community feed within 1 minute.

2. As a claimer, I want to claim an available item in order to arrange pickup with the owner.
- Items have a “Claim” button.
- Once claimed, the item is marked as unavailable for others.
- Owner and claimer are notified via in-app message/notification.

3. As a claimer, I want to see a list of items recently posted near me in order to easily find what’s available in my neighborhood.
- Home page shows a “Near Me” section and a “Recently Posted” section with option to expand to full list.
- Items display photo, title, time since posted, and distance.
- Items update automatically when new posts are created nearby.

### Priority 2
4. As a claimer, I want to filter and search items in the feed in order to quickly find what I’m looking for.
- Search bar allows keyword-based searches.
- Filters available: category, condition, distance.
- Results update within 2 seconds of applying filter.
5. As a claimer, I want to filter items by category (e.g., furniture, electronics, clothing) in order to quickly find items that interest me.
- Category buttons (All, Furniture, Electronics, Clothing, - Books, Kitchen, Plants) are visible at the top of the home screen.
- Selecting a category refreshes the displayed list within 2 seconds.
- Filter state persists until cleared or changed.
6. As a claimer, I want to heart an item from the home feed in order to save it to my wishlist for later.
- Heart button appears on each item card.
- Hearted items are immediately added to the Wishlist tab.
- Un-hearting removes item from wishlist.
7. As a claimer, I want to see all items I have saved in order to keep track of things I may want to claim.
- Empty wishlist displays a default message and a “Start Exploring” button that redirects to Home.
- Populated wishlist shows all hearted items with photo, title, and condition.
- Wishlist syncs automatically with heart/un-heart actions.

### Priority 3
8. As a claimer, I want to add certain items (e.g., “desk,” “microwave”) to a watchlist in order to be notified when they are posted nearby.
- Users can add keywords to their watchlist.
- When a matching item is posted within a 5km radius, the user receives a push notification.
- Users can turn notifications on/off per keyword.
9. As an owner/claimer, I want to view my profile, including stats and activity history, in order to keep track of my contributions to the community.
- Profile shows photo, name, rating, reviews, location, number of items shared/claimed, and membership duration.
- Quick actions: “Post Item” and “View Activity History.”
- Recent listings and achievements are displayed in scrollable format.
- Settings button accessible from profile.
10. As an owner, I want the app to automatically recognize the item from my photo and suggest details (e.g., category, condition) in order to save time when posting.
- When a photo is uploaded, AI suggests item type and condition.
- User can edit or override AI suggestions.
- AI accuracy is at least 70% on common household items.

### Priority 4
11. As a claimer/owner, I want to view all my conversations with other users and search for specific chats in order to stay organized when coordinating item pickups.
- Messages page lists all chats with profile photo, name, item of interest, last message preview, and time since last message.
- Search bar filters chats by name or item.
- Clicking a chat opens full history.
12. As an owner/claimer I want to message the claimer/owner of an item in order to arrange pickup or ask questions.
- Chat screen shows item of interest at top.
- Users can send text, photos, location, or mark item as claimed.
- Users can also initiate a call directly from chat.

#### Q5: Have you decided on how you will build it? Share what you know now or tell us the options you are considering.

> Short (1-2 min' read max)
 * What is the technology stack? Specify languages, frameworks, libraries, PaaS products or tools to be used or being considered. 
 * How will you deploy the application?
 * Describe the architecture - what are the high level components or patterns you will use? Diagrams are useful here. 
 * Will you be using third party applications or APIs? If so, what are they?

- Frontend – React Native 
	- We want an iOS + Android app, React Native, paired with TypeScript and Nativewind, allows for cross-platform mobile development without separate codebases for each platform.
- Backend:
	- Authentication: [Firebase Auth](https://firebase.google.com/products/auth)
	- Database: [Cloud Firestore](https://firebase.google.com/products/firestore) (NoSQL)
	- Storage: [Firebase Cloud Storage](https://firebase.google.com/products/storage) for images/other media
	- Server:  Firebase Cloud Functions for business logic, serverless
	- AI: Vertex AI and Gemini offered through [Firebase AI apis](https://firebase.google.com/products/firebase-ai-logic)
	- Map API: [Google Maps SDK](https://developers.google.com/maps)
	- Push notifications: [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging) for real-time alerts
	- Scheduler: [Google Cloud Scheduler](https://cloud.google.com/scheduler/docs) run scheduled backend logic (make listings expire after X days for example)
	- Product Taxonomy: [Shopify Standard Product Taxonomy](https://shopify.github.io/product-taxonomy/releases/unstable/), a general categorization system for product categories and attributes. This will help us build a product watchlist for buyers with fine-grained control over product categories and attributes.
- How will we deploy the application?
	- Backend: The backend will be deployed on Firebase using Firestore, Authentication, Storage, Cloud Functions, and FCM, managed through CI/CD with GitHub Actions.
	- Frontend: The React Native app will be tested locally, using the npx simulator for IOS/Android emulation, and frequently tested by building the app and testing it on-device through USB.
	- Production: The app will be signed with the appropriate release credentials, configured for push notifications, and published to the official app stores.
- Diagram
	- ![Architecture Diagram](architecture-diagram.png)

----
## Intellectual Property Confidentiality Agreement 
> Note this section is **not marked** but must be completed briefly if you have a partner. If you have any questions, please ask on Piazza.
>  
**By default, you own any work that you do as part of your coursework.** However, some partners may want you to keep the project confidential after the course is complete. As part of your first deliverable, you should discuss and agree upon an option with your partner. 

As a team without a partner, we have agreed that:

1. We can share the software and the code freely with anyone with or without a license, regardless of domain, for any use.
2. We can upload the code to GitHub or other similar publicly available domains.

----

## Teamwork Details

#### Q6: Have you met with your team?

Our team had two “Touch Grass” meetups on the Front Campus field. We sat on the grass in nice weather and chatted about school and life. We then played catch with a football. It was a fun way to get outside and get to know each other. We also routinely turn on our cameras in our team meetings, which helps with online connection.

<img width="571" height="754" alt="Group Photo" src="https://github.com/user-attachments/assets/77e8fd69-5a48-49b2-b9af-4ca1e15cd2fa" />


#### Fun facts:
- Zain turned down an internship offer from Google for a company that better aligned with his career goals.
- Josephine is the co-president of Hack The Valley, one of the most popular hackathons in Canada.
- Gursimar and TJ randomly got paired as partners in CSC309 this semester as well.
- TJ lives in Mississauga, close to where Anisha grew up as a kid.


#### Q7: What are the roles & responsibilities on the team?

Describe the different roles on the team and the responsibilities associated with each role. 
 * Roles should reflect the structure of your team and be appropriate for your project. One person may have multiple roles.  
 * Add role(s) to your Team-[Team_Number]-[Team_Name].csv file on the main folder.
 * At least one person must be identified as the dedicated partner liaison. They need to have great organization and communication skills.
 * Everyone must contribute to code. Students who don't contribute to code enough will receive a lower mark at the end of the term.

 *Backend*: The backend developer is responsible for building the core infrastructure of the app. This includes setting up and maintaining APIs for posting, claiming, messaging, and notifications. They also manage real-time updates (e.g., items appearing in the feed within 1 minute), integrate the AI service for photo recognition, and ensure security for user data and location details.
 
 *Frontend*: The frontend developer designs and implements the mobile app’s user interface. They develop the posting flow (photo upload, AI-suggested details, item forms), the feed with filters and categories, the watchlist/wishlist features, and the in-app chat system. Their goal is to make all interactions fast, intuitive, and visually engaging for both owners and claimers.
 
 *DevOps*: The DevOps engineer ensures the app is stable, scalable, and continuously deployable. They handle cloud infrastructure, CI/CD pipelines, and push notification delivery. They also monitor performance so that real-time features (like feed updates and search) remain reliable as the user base grows.

*Database*: The database developer manages storage for users, items, watchlists, and conversations. They optimize queries for speed (e.g., filters updating within 2 seconds) and ensure consistency when items are claimed and marked unavailable. They also work closely with backend developers to integrate AI-tagged metadata into the database.

*Development Manager*: The Development Manager is responsible for guiding the entire project lifecycle, ensuring seamless integration across backend, frontend, database, and DevOps efforts. They manage stakeholder communication, monitor progress against timelines, and shape the roadmap for how the MVP will grow into future features like impact dashboards, partnerships, and broader initiatives.*



List each team member and:
 * A description of their role(s) and responsibilities including the components they'll work on and non-software related work
 * Why did you choose them to take that role? Specify if they are interested in learning that part, experienced in it, or any other reasons. Do no make things up. This part is not graded but may be reviewed later.

*Anisha Latchman* - UX/Frontend Developer. I will work on implementing the frontend of our mobile app using React Native, Typescript, and Nativewind CSS. I will work closely with our Figma high-fidelity mockups to ensure smooth animations and an overall user-friendly design. I chose frontend because I am passionate about good UX and would be interested in learning more about the implementation of it. I enjoy well-designed apps and I have a keen eye for detail to ensure smooth usability. 

*Sana Mehdi* - Frontend Developer. I will implement various front-end features for our mobile app in React Native and Typescript/Javascript including notifications, posts, various pages/buttons, etc. Aligning with our backend and prototypes, I will create an accessible and user friendly application. Personally, I chose the frontend as I have experience in designing websites for various organizations and some experience in designing apps as well. I also enjoy creating a visually appealing application that entices users and am passionate about accessibility in technology through frontend design. Furthermore, I can take part in development management work by keeping track of deadlines and by organizing the project overall. 

*Conrad Mo* - Development Manager/Frontend: I will coordinate backend and frontend efforts to keep development aligned with project objectives, while also contributing to the implementation of frontend components.

*Zain Moustafa* - Backend and Database Developer: I have previous experience in backend and database work and I really enjoy it. 

*Michelle Nguyen* - Frontend and DevOps Developer:  As a Frontend and DevOps Developer, my role spans implementing user-facing features (posting, feeds, watchlists, chat, maps) and backend services (authentication, Firestore, Cloud Functions, AI integration, notifications, schedulers). I will also manage deployment through CI/CD pipelines to ensure a smooth, reliable developer experience as I have experience with Kubernetes and Docker and I’d love to expand my skill sets in DevOps.

*Gursimar Singh* - Backend & System Design. My role consists of making design decisions about our architecture, class and system design. I will also be involved in coding the Backend and Database functionality for our app. I chose this because I like considering different design decisions in the core business logic of the app and evaluating what would be the most optimized for our use case. I have experience in this through previous course projects and hackathon projects I worked on.

*Josephine Tjhia* - Backend Developer: As a backend developer, my job is to develop and maintain the app’s backend using cloud functions, integrating AI for product detail generation, and ensuring secure authentication. I’ll also manage business logic such as posting, messaging, and notifications. I chose backend because of my experience building REST APIs and working with cloud integrations, and I am interested in applying these skills to a mobile app with real-time features. Beyond development, I’ll help coordinate project management tasks, such as drafting progress updates, organizing user stories, and preparing presentation materials. I’ll also ensure that our project’s alignment with the UN SDGs is clear in our documentation, since this is a major aspect of our app’s vision.

*Tejas Singh Gulati* - Backend Developer: As a backend developer my role spans backend services entailing but not limited to authentication, Firestore, Cloud Functions, AI integrations, notifications, schedulers.


#### Q8: How will you work as a team?

Describe meetings (and other events) you are planning to have. 
 * When and where? Recurring or ad hoc? In-person or online?
 * What's the purpose of each meeting?
 * Other events could be coding sessions, code reviews, quick weekly sync meeting online, etc.
 * You should have 2 meetings with your project partner (if you have one) before D1 is due. Describe them here:
   * You must keep track of meeting minutes and add them to your repo under "deliverables/minutes" folder
   * You must have a regular meeting schedule established for the rest of the term.

Over the course of the semester, we plan to have various events from fun team building games to productive and interactive coding sessions. Firstly, we plan to have biweekly, in-person “Touch Grass” meetings where we come together and participate in games and casual chats to promote team bonding. Typically, we will hold these meetings outside on Front Campus and occasionally take them inside if we want to transition into productive work on our project. The main purpose of these meetings is to strengthen team spirit and increase productivity and motivation for our project. We also plan to have weekly virtual meetings on Discord in which we will discuss the project, brainstorm ideas, delegate tasks for deliverables, and talk about any other general updates. Alongside these planned meetings, we will also be having virtual or in person coding sessions/reviews depending on availability. These sessions will be used to discuss code, determine optimizations for our project, and find better ways to tackle problems as they arise. 

As a note, we were with a partner at one point however we decided to part ways after our first meeting. We have included the meeting notes from that meeting however we are no longer working with a partner and will not be having any more partner meetings.
  
#### Q9: How will you organize your team?

List/describe the artifacts you will produce to organize your team. (We strongly recommend that you use standard collaboration tools like Linear.app, Jira, Slack, Discord, GitHub.)       

 * Artifacts can be To-Do lists, Task boards, schedule(s), meeting minutes, etc.
 * We want to understand:
   * How do you keep track of what needs to get done? (You must grant your TA and partner access to systems you use to manage work)
   * **How do you prioritize tasks?**
   * How do tasks get assigned to team members?
   * How do you determine the status of work from inception to completion?

- We will use GitHub Projects as our main project management tool. Each task will be logged as an issue with a clear description, assignee, issue type (e.g., feature, bug, task) and deadline (end of sprint). Issues will be grouped and prioritized using milestones, allowing us to track progress from inception to completion.
https://github.com/orgs/csc301-2025-f/projects/4 
- Prioritization will be done during our weekly Monday team meetings, where we decide which issues need to be completed for the following week. Larger tasks will be broken down into smaller, actionable issues.
- Task assignment will be done collaboratively. Members will volunteer for issues aligned with their strengths or interests, or the team lead will assign tasks when needed to balance workload.
- Status tracking will happen directly in GitHub: issues move through “Backlog → Ready → In progress → In review → Done,” providing transparency for the whole team.
- We will also use Discord as our communication hub, with channels for scheduling, announcements, and quick coordination.
- Meetings with the TA on Tuesdays and our internal Monday meetings will ensure consistent accountability.

#### Q10: What are the rules regarding how your team works?

**Communications:**
 * What is the expected frequency? What methods/channels will be used? 
 * If you have a partner project, what is your process for communicating with your partner? Who is responsible?
 
**Collaboration:**
 * How are people held accountable for attending meetings, completing action items? what is your process?
 * How will you address the issue if one person doesn't contribute or is not responsive?

We primarily use our team’s Discord server to keep track of important dates, events, and discussions. Multiple channels are set up to separate conversations by topic, which helps us stay organized asynchronously. Any questions or blockers are first raised in Discord. If clarification is needed, we are open to jumping on a quick call. We meet at least once a week on Mondays (sometimes in-person) in addition to our Tuesday TA meeting to ensure progress updates and alignment. We currently do not have a partner project. However, if we did, we would treat ourselves as their product developers. This would mean joining their preferred communication platform (e.g., Slack), creating a dedicated team channel with their main contact, and holding weekly check-in meetings to review progress, while also allowing for async messaging. Accountability will be managed through clear task assignments with deadlines, tracked via a shared task board (i.e., GitHub Projects). Progress is reviewed during our weekly meetings. Team members are expected to attend all meetings (unless excused in advance) and complete agreed action items. If a member is unresponsive or not contributing, the team will first address the issue internally through direct conversation. If the issue persists, it will be escalated to the TA.

## Organisation Details

#### Q11. How does your team fit within the overall team organisation of the partner?
* Given the team structure of your partner, what role do you think your team will play?
* Examples include product development that includes developing new features, or quality assurance that includes developing features that test the product reliability, or software maintenance that includes fixing crucial bugs in the product.
* Provide examples of why you think you fit this role.

Since we have no partner, our team will act as the product team for Up4Grabs: we will define the problem with user research, turn needs into user stories, design simple flows, develop the product by adding all the features described, add basic safety and privacy controls, test and fix issues, and finish working on an MVP. We are a good fit for these roles because our team collectively covers product design, mobile development, backend integration, AI and automation features, and we have already aligned on workflows and the tech needed to manage the entire lifecycle from planning and coding to testing and deployment.

#### Q12. How does your project fit within the overall product from the partner?
* Look at the big picture of the product and think about how your project fits into this product.
* Is your project the first step towards building this product? Is it the first prototype? Are you developing the frontend of a product whose backend is developed by the partner? Are you building the release pipelines for a product that is developed by the partner? Are you building a core feature set and take full ownership of these features?
* You should also provide details of who else is contributing to what parts of the product, if you have this information. This is more important if the project that you will be working on has strong coupling with parts that will be contributed to by members other than your team (e.g., from a partner).
* You can be creative for these questions and even use a graphical or pictorial representation to demonstrate the fit.
* Briefly specify what your partner considers a success for this project. Do they want you to build specific features? Publish a usable product? Just a prototype? Be as specific as you can be at this point.

Our project represents the first step toward building a community-based platform for free exchange of goods. We are building a core feature set that allows users to:

- Post items (photo + details, with AI-suggested category/condition).
- Browse, search, and filter available items in the feed.
- Claim items and coordinate pickup via in-app messaging.
- Manage watchlists and notifications for desired items.
- Track saved items in a wishlist.

This feature set forms the MVP foundation — essentially the minimal, end-to-end workflow from “Owner posts an item” → “Claimer finds it” → “Pickup is arranged.”
By delivering this workflow, our team is taking full ownership of the user-facing functionality that makes the app viable in a real community.


## Potential Risks

#### Q13. What are some potential risks to your project?
* Now that you have defined your project, what risks can you identify that might impact it?
* Some examples of risks at this planning stage could include:
  * Uncertainties regarding a specific feature
  * Misaligned expectations or conflicts
  * Lack of clarity in execution or decision-making
  * Limited access to data, systems, or other dependencies
  * User stories that are too abstract or too simple
* For each risk, provide a brief bullet point and then explain the risk in detail.

1. Misleading product images from AI enhancement  
   a) When enhancing product images using AI, the AI can smooth away scratches or change parts of how the product actually looks, severely misleading buyers and potentially wasting their time commuting to the address.

2. AI powered detection from an image and autofilling fields may be inaccurate.  
   a) Product fields like category, attributes, condition and estimated price may be inaccurately estimated by AI and cause incorrect buyer watchlist notifications being sent out, with the buyer getting a notification for a product that does not meet the criteria in their watchlist.

3. Diverse user backgrounds and user stories  
   a) Our app caters to a diverse set of users from different backgrounds, demographics and financial situations with a strong focus on user security, which involves a large number of features to add. The diverse background of users makes it hard to make the app intuitive and accessible for everyone.

4. Resellers may abuse the application to profit  
   a) Resellers may setup bot accounts on our app, claiming many free items and reselling them for a profit. This goes against the intended purpose of the app, which is to provide items to those in need and encouraging community reuse.

5. Data mining and possible security concerns from address sharing.  
   a) Posting an item, and putting it curbside would reveal the seller's address. Data mining and stalking would be possible by creating a bot to scrape user’s locations.

6. Anyone could pick up a curbside item  
   a) A curbside item may be picked up by someone who does not have the app, while potential claimers are on their way to the location. This may lead to communication issues and discontent among users.

7. Failure to recognise culturally specific or handmade items  
   a) The AI model may struggle to identify culturally specific items or items common in low-income households, creating a poor experience for diverse user groups.

8. Sellers may use the app to dispose faulty items  
   a) Users can post broken or dangerous items like a faulty heater to an unsuspecting claimer. Since these are free items you would pick from the curbside, there is minimal in-person interaction between OP and buyer, so it is harder for the claimer to verify the item works.



#### Q14. What are some potential mitigation strategies for the risks you identified?
* Examples of mitigation strategies:
  * More communication with the partner might help with improving clarity.
  * Adding more details for an user story might make it less abstract.
  * Adding an extra user story might increase the project complexity, making it less simple.
* It's ok if you are unable to find mitigation strategies for all the risks right now.

1. Limit AI edits to specific features (e.g., background replacement), encourage owners to note flaws in a "Condition notes" field, and add a community reporting system to flag repeated misrepresentation.
2. Ask the owner to verify the category, attributes and estimated price before the posting is made. We could also try to reduce this inaccuracy by using multiple methods to estimate the attributes, like starting with the Google Lens API to try to identify exact make and model of well known products, and collecting the necessary information about the product from the Google Shopping API, only defaulting to a multimodal LLM if no exact match is found. This may help improve accuracy of estimation, but we would have to test it out to find out.
3. Write descriptive tickets with clear acceptance criteria to keep work in scope and on track. Split features into core and nice-to-have, and complete tickets in order of priority. Check in early and often with the team to ensure priorities remain aligned, and adjust scope as needed.
4. Add a cap on the number of items anyone can claim for a given week. This, combined with email verification and bot captchas in the signup process will mitigate the number of bot claims on our app.
5. Ensure only approximate locations are shown in postings, providing the full address when the claimer has registered as someone who will come pick up the item.
6. Have buyers indicate when they are on the way to pick up the item. The seller can get push notifications every X hours to indicate if the item is still there or not.
7. Allow users to provide arbitrary categories and provide the category suggestions as suggestions and not forced. Provide a "Wrong?" button on each potentially biased feature and encourage the AI model to admit uncertainty when it doesn't know the category.
8. Include a community reporting/review feature so that users with repeated faulty/usable items are flagged and discouraged/banned.
