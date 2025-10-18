# Team 6: Ctrl Alt Elite

 > _Note:_ This document is meant to be written during (or shortly after) your review meeting, which should happen fairly close to the due date.      
 >      
 > _Suggestion:_ Have your review meeting a day or two before the due date. This way you will have some time to go over (and edit) this document, and all team members should have a chance to make their contribution.


## Iteration 02 - Review & Retrospect

 * When: October 16, 2025
 * Where: Online Discord call

## Process - Reflection


#### Q1. What worked well

List **process-related** (i.e. team organization and how you work) decisions and actions that worked well.


 * 2 - 4 important decisions, processes, actions, or anything else that worked well for you, ordered from most to least important.
 * Give a supporting argument about what makes you think that way.
 * Feel free to refer/link to process artifact(s).

1. Structured Task Management Using GitHub Projects

    We used GitHub Projects to manage our workflow, organizing our work into issues for user stories and sub-issues for individual tasks. Our board had clear stages, Backlog → Ready → In Progress → In Review → Done, and issues automatically closed once moved to Done.

    Why it worked:

    This gave everyone a clear view of project progress and accountability. The structure made it easy to see what each member was working on, avoid overlap, and keep momentum. The automation of closing issues also saved time and reduced clutter in our task list.

2. Pull Request (PR) Review Process for Quality Control

    We established a rule that every PR must be reviewed by at least one other contributor before merging. During reviews, we often left comments or requested changes to improve code clarity, structure, or consistency.

    Why it worked:

    This process improved code quality and knowledge sharing. It also built trust in each other’s work, since everyone contributed to maintaining coding standards. Review discussions often turned into learning moments, especially when team members from different technical backgrounds explained their reasoning.

3. Subteam Structure with Dedicated Communication Channels

    We split into frontend and backend subteams, each with its own Discord channel. Within subteams, we held smaller technical meetings to discuss blockers, review progress, and help each other learn.

    Why it worked:

    This reduced noise and made communication more focused. Each subteam could discuss technical details relevant to their work while still coordinating overall progress in full team meetings. The subteam environment encouraged collaboration and peer learning, especially valuable since we had diverse skill levels and backgrounds.

4. Consistent and Supportive Team Meetings (Work + Bonding)

    We held weekly full-team meetings to align on updates and decisions, and met in person regularly to bond and talk about the project in a relaxed setting (e.g., throwing a football, sitting on the grass, planning for bubble tea next week). We also met an hour before tutorials to prepare for demos and updates.

    Why it worked:

    These meetings strengthened our communication and team morale. The informal bonding time helped us build trust and made collaboration easier during stressful phases. Meeting before tutorials ensured we were organized and confident for presentations.

#### Q2. What did not work well

List **process-related** (i.e. team organization and how you work) decisions and actions that did not work well.

 * 2 - 4 important decisions, processes, actions, or anything else that did not work well for you, ordered from most to least important.
 * Give a supporting argument about what makes you think that way.
 * Feel free to refer/link to process artifact(s).

- Since we were setting up starter code for our repo on both frontend and backend, many of our PRs were spread across parts of the codebase and fixed multiple issues in one go. For example, PRs like this [one](https://github.com/csc301-2025-f/project-6-Up4Grabs/pull/62) solved multiple issues and had a large code diff, which makes them harder to review and test before merging.
- We were unable to setup an automation on our Github repo to automatically deploy a new build of the website on Vercel when the code in main was updated. This made it harder for all team members to see what the current state of the website looks like, which features work well and which are still missing.
- Currently we have not set up CI checks for unit testing or code formatting in the Github repo. This can lead to inadvertently merging buggy or poorly formatted code into the repo. For example, the files in the [/users endpoint](https://github.com/csc301-2025-f/project-6-Up4Grabs/blob/main/supabase/functions/users/index.ts) and [/taxonomy endpoints](https://github.com/csc301-2025-f/project-6-Up4Grabs/blob/main/supabase/functions/taxonomy/index.ts) use 2 and 4 spaces per tab respectively, leading to inconsistent code formatting.

#### Q3(a). Planned changes

List any **process-related** (i.e. team organization and/or how you work) changes you are planning to make (if there are any)

 * Ordered from most to least important, with supporting argument explaining a change.

#### Q3(b). Integration & Next steps
Briefly explain how you integrated the previously developed individuals components as one product (i.e. How did you split the work across your team) and how was the work integrated together.

 * Keep this very short (1-3 lines).

A3(a)
- Implementing smaller, more focused pull requests. We will enforce a policy where each PR addresses a single issue or feature. As noted in question 2, our PR’s were spread across multiple parts of the code base and solved multiple issues in one go, making them difficult to review and test. 

- Set up a Github actions workflow that automatically deploys the application to Vercel when the code is merged to main, using Vercel CLI and API tokens instead of Github integration. As mentioned in question 2, we are unable to use auto deployments on Vercel due to the course’s financial constraints. This change will help us view the current state of the website, which features work and identify what is missing much more easily. 

- Implement CI pipeline for code quality checks. We plan on setting up a Github actions workflow to run automated checks on every PR, including unit tests, code formatting validation, type checking and migration validation for database changes. As mentioned in Q2, a lack of testing can inadvertently lead to poor buggy and poor quality code. This change is already in the works. PR #80 already made some progress towards this by adding testing and all that remains is to add github actions for automated CI and flesh out the tests for higher code coverage.

A3(b) 
We divided our team into frontend(4) and backend(4) groups. The frontend group (Anisha, Conrad, Michelle, Sana) built React native UI components and screens (homepage, posting flow, search, navigation). The backend team (Zain, Gursimar, Jo, Tejas) developed the Supabase database schema, API endpoints.  The work was integrated through Supabase as the central platform. Frontend used Supabase JS client to call the backend API’s, authenticate users. We used git feature branches with PR’s to introduce changes to the code pre-merging.

## Product - Review

#### Q4. How was your product demo?
Since we are not working with a partner, our product demo was between our team and our TA. The demo went well. We prepared by deploying our frontend mobile app to a website with Vercel, which was easier to share widely than a mobile emulator. We created a slide deck with the five user stories we were on target to complete (posting a listing, searching listings, filtering listings, claiming a listing, and viewing nearby listings) and then demonstrated the front-end and back-end endpoints created for each user story. 

For the backend, we explained each endpoint and what parameters they require and return, then demoed them in Postman. There were no changes requested from our team/TA, and we will have the front and backend integrated for our D2 submission. We learned to leave more time to front-end and back-end integration for future deliverables, as it takes more time than initially anticipated. As well, we learned it is important to scope out integration and test tickets as early as possible to have time to assign tasks and not leave those items to the last minute.
