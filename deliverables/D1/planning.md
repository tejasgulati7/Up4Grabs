# YOUR PRODUCT/TEAM NAME
> _Note:_ This document will evolve throughout your project. You commit regularly to this file while working on the project (especially edits/additions/deletions to the _Highlights_ section). 
 > **This document will serve as a master plan between your team, your partner and your TA.**

## Product Details
 
#### Q1: What is the product?

 > Short (1 - 2 min' read)
 * Start with a single sentence, high-level description of the product.
 * Be clear - Describe the problem you are solving in simple terms.
 * Specify if you have a partner, who they are (role/title), and the organization information.
 * Be concrete. For example:
    * What are you planning to build? Is it a website, mobile app, browser extension, command-line app, etc.?      
    * When describing the problem/need, give concrete examples of common use cases.
    * Assume the reader knows nothing about the partner or the problem domain and provide the necessary context. 
 * Focus on *what* your product does, and avoid discussing *how* you're going to implement it.      
   For example: This is not the time or the place to talk about which programming language and/or framework you are planning to use.
 * **Feel free (and very much encouraged) to include useful diagrams, mock-ups and/or links**.


#### Q2: Who are your target users?

  > Short (1 - 2 min' read max)
 * Be specific (e.g. a 'a third-year university student taking CSC301 and studying Computer Science' and not 'a student')
 * **Feel free to use personas. You can create your personas as part of this Markdown file, or add a link to an external site (for example, [Xtensio](https://xtensio.com/user-persona/)).**

#### Q3: Why would your users choose your product? What are they using today to solve their problem/need?

> Short (1 - 2 min' read max)
 * We want you to "connect the dots" for us - Why does your product (as described in your answer to Q1) fits the needs of your users (as described in your answer to Q2)?
 * Explain the benefits of your product explicitly & clearly. For example:
    * Save users time (how and how much?)
    * Allow users to discover new information (which information? And, why couldn't they discover it before?)
    * Provide users with more accurate and/or informative data (what kind of data? Why is it useful to them?)
    * Does this application exist in another form? If so, how does your differ and provide value to the users?
    * How does this align with your partner's organization's values/mission/mandate?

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

----
## Intellectual Property Confidentiality Agreement 
> Note this section is **not marked** but must be completed briefly if you have a partner. If you have any questions, please ask on Piazza.
>  
**By default, you own any work that you do as part of your coursework.** However, some partners may want you to keep the project confidential after the course is complete. As part of your first deliverable, you should discuss and agree upon an option with your partner. Examples include:
1. You can share the software and the code freely with anyone with or without a license, regardless of domain, for any use.
2. You can upload the code to GitHub or other similar publicly available domains.
3. You will only share the code under an open-source license with the partner but agree to not distribute it in any way to any other entity or individual. 
4. You will share the code under an open-source license and distribute it as you wish but only the partner can access the system deployed during the course.
5. You will only reference the work you did in your resume, interviews, etc. You agree to not share the code or software in any capacity with anyone unless your partner has agreed to it.

**Your partner cannot ask you to sign any legal agreements or documents pertaining to non-disclosure, confidentiality, IP ownership, etc.**

Briefly describe which option you have agreed to.

----

## Teamwork Details

#### Q6: Have you met with your team?

Do a team-building activity in-person or online. This can be playing an online game, meeting for bubble tea, lunch, or any other activity you all enjoy.
* Get to know each other on a more personal level.
* Provide a few sentences on what you did and share a picture or other evidence of your team building activity.
* Share at least three fun facts from members of you team (total not 3 for each member).


#### Q7: What are the roles & responsibilities on the team?

Describe the different roles on the team and the responsibilities associated with each role. 
 * Roles should reflect the structure of your team and be appropriate for your project. One person may have multiple roles.  
 * Add role(s) to your Team-[Team_Number]-[Team_Name].csv file on the main folder.
 * At least one person must be identified as the dedicated partner liaison. They need to have great organization and communication skills.
 * Everyone must contribute to code. Students who don't contribute to code enough will receive a lower mark at the end of the term.

List each team member and:
 * A description of their role(s) and responsibilities including the components they'll work on and non-software related work
 * Why did you choose them to take that role? Specify if they are interested in learning that part, experienced in it, or any other reasons. Do no make things up. This part is not graded but may be reviewed later.


#### Q8: How will you work as a team?

Describe meetings (and other events) you are planning to have. 
 * When and where? Recurring or ad hoc? In-person or online?
 * What's the purpose of each meeting?
 * Other events could be coding sessions, code reviews, quick weekly sync meeting online, etc.
 * You should have 2 meetings with your project partner (if you have one) before D1 is due. Describe them here:
   * You must keep track of meeting minutes and add them to your repo under "deliverables/minutes" folder
   * You must have a regular meeting schedule established for the rest of the term.  
  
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

#### Q12. How does your project fit within the overall product from the partner?
* Look at the big picture of the product and think about how your project fits into this product.
* Is your project the first step towards building this product? Is it the first prototype? Are you developing the frontend of a product whose backend is developed by the partner? Are you building the release pipelines for a product that is developed by the partner? Are you building a core feature set and take full ownership of these features?
* You should also provide details of who else is contributing to what parts of the product, if you have this information. This is more important if the project that you will be working on has strong coupling with parts that will be contributed to by members other than your team (e.g., from a partner).
* You can be creative for these questions and even use a graphical or pictorial representation to demonstrate the fit.
* Briefly specify what your partner considers a success for this project. Do they want you to build specific features? Publish a usable product? Just a prototype? Be as specific as you can be at this point.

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

#### Q14. What are some potential mitigation strategies for the risks you identified?
* Examples of mitigation strategies:
  * More communication with the partner might help with improving clarity.
  * Adding more details for an user story might make it less abstract.
  * Adding an extra user story might increase the project complexity, making it less simple.
* It's ok if you are unable to find mitigation strategies for all the risks right now.
