# Your Team Number and Name

 > _Note:_ This document is meant to be written during (or shortly after) your review meeting, which should happen fairly close to the due date.      
 >      
 > _Suggestion:_ Have your review meeting a day or two before the due date. This way you will have some time to go over (and edit) this document, and all team members should have a chance to make their contribution.


## Iteration XX - Review & Retrospect

 * When: FILL IN THE DATE WHEN YOU ACTUALLY HAD YOUR REVIEW MEETING
 * Where: PHYSICAL LOCATION AND/OR ONLINE

## Process - Reflection


#### Q1. What worked well

List **process-related** (i.e. team organization and how you work) decisions and actions that worked well.


 * 2 - 4 important decisions, processes, actions, or anything else that worked well for you, ordered from most to least important.
 * Give a supporting argument about what makes you think that way.
 * Feel free to refer/link to process artifact(s).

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


## Product - Review

#### Q4. How was your product demo?
 * How did you prepare your demo?
 * What did you manage to demo to your partner?
 * Did your partner accept the features? And were there change requests?
 * What were your learnings through this process? This can be either from a process and/or product perspective.
 * *This section will be marked very leniently so keep it brief and just make sure the points are addressed*
