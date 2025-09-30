# 

# MEETING NOTES  Project Overview

* Upkeep is a marketplace app connecting technicians and households for home maintenance needs  
* Similar to Upwork but specifically for home maintenance with added AI/ML for better matching  
* Aimed at users in developing regions with connectivity challenges  
* Mobile-first approach with offline capabilities and USSD fallback for intermittent connectivity  
* Available for both iOS and Android platforms

### **Development Approach**

* UML-driven software development lifecycle required  
* Documentation needs to be created before coding begins  
* AWS free tier recommended, though client is flexible on tech stack  
* App designed for low bandwidth (2G) environments  
* Team encouraged to create an action plan to prioritize features

### **App Functionality**

* Technicians advertise their services on the platform  
* Households post maintenance jobs when needs arise  
* System matches jobs with technicians using keywords  
* Premium tier gives priority access to certain users  
* AI/ML component for precision matching between jobs and technicians  
* Payment system to be determined through UML planning

### **Team Structure**

* 8 students from University of Toronto: Josephine, Sana, Tejas, Chris, Mara, Conrad, Zane, Michelle, and Aneesha  
* Bakang is the primary client contact with background in computer science and engineering

### **Action Items**

* \[ \] Team to review all documentation provided by the client  
* \[ \] Create an action plan with feature priorities for MVP  
* \[ \] Prepare UML diagrams (use cases, class diagrams, sequence diagrams)  
* \[ \] Research Upwork for comparison and feature differentiation  
* \[ \] Discuss NDA requirements with course TA  
* \[ \] Schedule weekly check-in meetings with Bakang  
* \[ \] Consider potential name change due to similarity with "Upwork"

### **Communication Protocol**

* Email is the preferred communication method  
* Meetings will be scheduled weekly  
* Meeting recordings allowed for documentation purposes  
* Confidentiality of discussions emphasized due to competitive landscape

# 

# MEETING TRANSCRIPT (RAW)

And then we do what needs to be done in the market. So right now we're focusing on this application, the application that we were talking about. It's called upkeep, so it's basically a marketplace where technicians and households can connect and solve whatever needs to be maintained in the house.

I believe I have sent you a couple of documents, or you might have already looked at them. So if you have any questions regarding that, please call. Yeah, so basically that's it. Awesome, yeah. I think we can also start off with a bit of an introduction. So our team is of eight students. We're all at the University of Toronto.

We have myself, Josephine, Sana, Tejas, Chris, Mara, Conrad, Zane, Michelle, as well as Aneesha. And we'll be able to provide you more information about which roles specifically we're taking on in terms of who's responsible for front-end, back-end, etc.

Yeah, we'll have that information for you later on. Okay. Sorry if I may cut in. The best way to go about this is through documentation. So basically what we do as a company, we create a document, it's called an SDLC. So basically you can... a touch of responsibilities and whatever actions is going to be taken.

You know, identifying who is going to be doing the what, when, and how. And then breaking that down into different components. in a UML structure so that everything is structured in a way that is identifiable and reproducible. Does that make sense? Yeah, it does. I was going to say that. Oh, so basically, you guys are going to be doing technical documentation before you even think of.

doing anything with the code. So it's going to be a bit of a hassle. I don't know if that works for you, but that's how we operate. I hope it's not an inconvenience. Yeah, so one of our first deliverables as part of our course is actually to create a whole planning document and that includes the roles and responsibilities.

And sort of everything, all that technical documentation before we even get started. So definitely not an inconvenience, but part of the process for sure. OK, so yeah, talking about that, I've sent you what I can consider as part of that solution. I provided you with a UML-driven solution to what software developed, and I believe I attached it as well.

So, what are your thoughts on that?

That was a question. What are your thoughts on the document that I sent you? It's a UML driven software development lifecycle. I'll focus on UML as part of the solution to our software development. Yeah, so I've had a I've had a preliminary look at the technical stuff. I saw the technologies you laid out as They think of the tech stack

For the AI ML design one, as far as I understood, actually can you explain what that one meant? I'm not sure I understand what you mean by the match scoring.

Okay, so basically, when training your AI, we will be looking at its precision. towards what we wanted to do and we're going to be giving it a score that is going to be based from one up to ten and then from then on As it gets more precise, that's when we will know that we have reached our end game, so to speak, the zeitgeist part of it.

Yeah, I'm just kind of, but I'm wondering what the score represents. The score will represent precision.

Precision with respect to how well of a match you are with the technician.

Basically, what we are saying is that the job and the technician will ... will provide us with the score. Although we're still open to you guys' thoughts. Okay, I understand what you mean by this. I have some, regarding that, right. You want us to train our own model but then for the for the for the all for the matching or like where is this

Or, like, do you want because like on the on your scratch on your Google Slides or like your thing. It says that like, um,

Oh, wait, never mind. I figured it out. Okay, my fault.

No problem. So, look, you guys can take your time. Look, we don't have to delve into the AI part or the machine learning part of the software as of yet. You can just create your classes, your diagram, your use cases, your sequence, or diagrams. And then from then on.

The AI part will be like the crowning jewel of the software. Would that help? Or do you need to start with the artificial intelligence part and the machine learning so that you know? I don't know which model to base the application on. No, I think it makes sense to do that at the end, like you said.

Because it's going to be a bit confusing. It's better you understand the whole tool part of the process. You know, you can make sure that everything is reproducible. The most important thing here is reproducibility, so that when we are not with you, The general user flow, like let's say I'm a person that owns a house or I'm renting a house, right? How do you want me to use this app?

And to find a technician for this.

Okay, so look, the way we see it is that the UML will answer that for us. Because we are not set on any approach. Like I said, use case diagram. So if you focus on the UML part of it. Focus on the use case diagram. You will look at the users, you look at the actors, and then you will see how each actor is going to interact with the application.

And then you can base that off of that. Does that make sense to you? A use can tag because it's specified usage. And based or premised on a certain case, what would be the case? How is that actor going to act based on that case? And then from then on, can we use the UML to determine how that actor is going to interface with the application.

Does that make sense? Yep, that makes sense. There was one part that confused me. So, does the person living in the house post the job or does the technician post? Like a posting saying I'm a technician. Okay, look, the technician advertises his services.

The person in the house, when they face a case, like I said, where they have something that needs to be maintained. Do they then post a job? And then that job is going to be matched with the technician. You know, there are going to be keywords that are going to be taken into consideration. Say, for example, a leaking faucet.

We're going to then match that with a plan or somebody who has advertised climate services. Yeah. Okay, so basically when the technician opens the app, they should see like a feed of jobs that they were matched with. Yeah, yeah. Okay. But that is also going to be based on priority. Priority based on the type of subscription that the user has.

Say, for example, you have the premium tier of the application. You are going to use that, you are going to be in the upper echelons of being given priority. When it comes to emergencies and such. Bakong, sorry to interrupt. Would this be something like Upwork? Or do you have any competitors in mind that do the exact same thing? Just so we can get a more concrete reference.

No, I don't think we do here. I see. Yeah, hence the reason. I think I specified that we look at market caps and then respond to market signals. Based on that market gap, like I said, we I don't think we do and if we do it's most it's most probably going to be in your region.

Uh, no, I was referring to, uh, when a technician opens up the app, then they see a list of jobs and the jobs, depending on what. If he's in the premium tier, or if he's in the free tier, the jobs are then rent. As for that, that's actually very similar to Upwork, which is another freelancing platform, where jobs, they have a premium tier.

So are you talking about something like that? Something like that, yeah. I think we're talking about the same thing. Okay. If we're talking freelancers, of course. Yeah, freelancers.

Yeah. And how do you expect this app to work? Like the payment systems? When does the user pay? And so on.

You see, you're asking all the right questions, but those questions in reality should be answered by you through UML, like I said. Yeah, no, I'm asking because I want to know if there's like a particular way that you want it done, but yeah. Okay, okay.

Look at the documentation, the documents that are provided to you. Study them. Then you will find... our expectations for the app. Then from then on, can you then ask yourselves these questions and then try to answer them via UML. Are you familiar with UML? Yes. Yeah. If you're familiar with that.

Then you understand that each and every type of notation that UML forces users allows them to answer different questions in a different way, using a different notation all the time. Hence the reason. Look, all the answers that you've asked, they are perfect. Now try to figure them out using UML, using the documentation as reference.

Does that work? Where do you start? Well, will you then have to ask me a question, which I will be more than happy to answer?

Okay, yep. I do have a few questions that I don't think that can answer. In terms of cloud, I think you mentioned that you wanted AWS specifically? Yeah, because you guys can get the free tier. I mean, students, you are allowed to go on AWS and then get a free tier model.

And then you can use it to do your work.

You don't have to pay anything. It's free for students. You can just get in on there and then do your work without any problem. And then there's also GitHub, if UML poses a problem for you. Excuse me. Yeah. Any questions?

Guys, come on. Just bouncing off of what Tejas mentioned about Upwork. Yeah. Are you familiar with that existing software already? Upwork, I have glanced at it, or rather gleaned at it from, you know, from just, you know, an interest point of view. It was never

I never went into detail. I believe I had learned that looking at freelancers. I've never really looked at it as a solution, but if you think it can provide you with the answers to some of your questions, feel free to do that. You can even... Use AI tools where necessary. I mean, at least three words of, you know, just to research on.

on some of the questions that you're going to be asking yourself while designing the application. Yeah, that makes sense. The reason I bring it up is just... Because I think if we can get a comparison between your vision for upkeep and what makes it different from an existing tool.

Upwork, that would help us design the UML because we just need to know what you expect from Upkeep that makes it unique compared to something that already exists. In order to design. Yeah. Okay. What makes it unique is that, you know, we are trying to bring in intelligence into

The whole freelancing scene, where people won't get disappointed by the work that needs to be done for them. bringing about intelligence such as matching and understanding the deliverables from both sides of the spectrum allows everybody to walk away happy.

That's what we're trying for most of all, because, you know, most of the time, I believe we do have, we do have, we do have

We do have something, I think it's a table, where it talks about the benefits of using Upkeep for households and for technicians. Look at that. You will understand our vision because that's where we are mostly emphasizing our efforts so that everybody can walk away from using AppKey happy.

You know, so that there is written business. OK, sounds good. We'll take a look at that and then we'll do a little more research into Upwork as well to see. What differences we can pick out, and if we have any questions, I will let you know. I think we're going to have to change the name. It sounds kind of ripped off now. Very similar. I wasn't particularly sure about Upwork or what Upwork is.

that you've brought it up. It seems like we're going to have to change the name. Yeah, but thank you for that.

Can I ask a few more questions? Yeah. So did you say AWS just because of the free tier, because like Google Cloud and Azure also have free tiers? I'm just trying to understand, is there like a particular preference? Okay, we are not going to nitpick on which tools you're going to use or what text that you're going to

to use. Feel free to delve into whatever path you think will help you become more efficient or which will entail more productivity for the team. We are not particularly unethical when it comes to such things because it's all about the work that needs to be done. It's not about

the text that we want. What we want is an application that can show our vision. That's all we want. And just to confirm, that app is iOS and Android, right? Yeah, in fact, thank you for asking that. Yeah, good, good, good question. Yeah, we're going for something that is mobile first. We live in a third world country.

So connectivity, bandwidth, and such, I have problems. So we base our... Our application mostly on the fact that our customers or would-be customers will get the most out of them, even despite the challenges that we face. We face in the third world. Good question. So, our application should be mobile-fest.

Yeah, so that's what you meant in the app, by keeping everything with respect to bandwidth as small as possible. Just everything offline first and syncing whenever possible. Yeah, I think we mentioned that it has to be 2G, which is like the lowest bandwidth.

Makes sense.

Yeah.

So, any more questions?

Guys, any more questions?

I'm just looking at the feature list. And there's a lot of very interesting features that you have. In terms of scoping for like the most... Minimum viable product to start with. Are there any that you'd pick out as like the most essential that we can prioritize? Okay.

Okay, let's do this. Create an action plan. And then. Determine which features would be a priority for the application. And then from then, we will look at that. I think an action plan would be necessary. I think it should be the first on your list of documents that you're going to create for the application, because it will determine who will be eligible.

Who's going to be doing what, at what time, and how we see this unfolding as we go along. so that we know which topics to tackle first. I think an action plan would do us both good. Before we delve into SDLCs, UMLs, and whatnot. Did you get what I'm saying? Does everybody know what an action plan is?

Yeah, so just to be clear, when we build this action plan, we'll be determining what makes sense to us in terms of priority for the futures. Yeah. Okay, I just wanted to check if you had a preference. Okay, and then we will compare and contrast between our expectations and...

Your vision as well, and then see which road to go. I think that would be the perfect way to go about it. As it will make everything clear.

Any questions?

In terms of meeting times, what is your availability like? Like the ability to set up a regular meeting weekly in the future? Look, okay, I normally say this to each and every partner that we work with. We work around your schedule. You guys are students. Yeah, so your time is really limited.

That being the case, we will try to work according to your schedule. Because you, so that means you guys are going to decide the time. And then I'm going to respond based on my availability on that. I think the best way to go about this would be to decide three days prior to the meeting so that everybody can.

make to ensure that they are free during that particular time and that particular day, three days before we meet. Or if that is inconvenient for you, we can say two days before we meet.

In terms of frequency, did you want to meet every week for updates and check-ins? Look, like I said, we are flexible. We are going to be working around your schedule.

But if it were up to me, I would really like for us to meet every week.

So that we can check whether you guys are playing yourselves. Sometimes with you students, it's... It's hard to know whether you're doing your work or not. So checking in every week would do us all the favor to keep everybody honest. Does that work for everybody?

Does that work for anybody? Yes, I think it would be agreeable. I have a couple more questions if you don't mind. No problem. In one of the documents you put, you said that there is low digital literacy and that's why you wanted this app to be a USSD.

First, so to make sure I'm understanding, it's like every functionality that you can do in the actual app, you can just do the exact same by pulling up your phone's keypad and call it. Or rather, maybe I can ask you if that is exactly what you meant here.

The problem with the third world, like I said, is that we have a problem when it comes to networks and connectivity. They are not trustworthy per se. So, USSD is a counter to that. In the event that the user is experiencing some sort of problem with their connectivity.

We are talking about intermittent connectivity here. Connectivity becomes an issue. Then it becomes a fall back on type of solution. Does that, did I answer your question? I mean, I understand why you have it. I'm just making sure, like, the idea is that if connection is spotty, as you say, right, and then you still want to post.

a job or you want to match or whatever the case is you can do the same thing when you don't have internet by dialing some keypad on your phone right Thank you. Okay, I got you. Yeah.

Any questions? I also wanted to check, moving forward, is email okay? Is that the best way to reach you, or do you have any preference? No, email is okay. I mean, email allows everybody to, you know, to talk and it's cheaper. Like I said, that worked.

It becomes a problem when we have to spend more than we have to. And we are a start-up. If I may add, every little bit helps. We can't afford to spend money on making phone calls overseas. It's not financially It's not really financially responsible when using other people's money, especially for these kind of meetings, you know.

Yeah. Yeah, that makes sense. Also, just moving forward for meetings, we'll be taking notes. And as you know, there's a lot of... AI tools now that can do that sort of transcription and help us summarize. Is that something that you're comfortable with? Yeah, well, it's all about the work at the end.

It's not really about what I want. As long as it helps to move things along, then we're okay. Sounds good. Thank you. Okay.

Any questions?

Just another question for me. Is there anyone from your org that we should know about as like a secondary contact that you think would be helpful in this project?

Are you guys not comfortable with me? No. It's just a question. People have preference. No, no, not at all. I can hand off this work to one of my colleagues. Just in case there's a developer or someone that you think might be good to have immediate contact with. But if not, that's okay too.

So, look, I haven't said this, look, I might be old and all, but I have a background in technology, especially IT. I did my computer science in 2011, I did my bachelor's of engineering in 2006\. I think I might be able to help someone, even though I don't practice as much, but I know a little about some of these things. I didn't mean it in a way to undermine you. I meant more like...

Founders are usually too busy to get too involved. No, no, it's not like that. I was just talking about my background with the GASP project. I have a little bit of information or knowledge about software development and what not. I won't be blindsided by most things. So let me just say I know a little bit about some of these things. Even though I don't practice nowadays, I'm focused on business.

Yeah, that's good to know. Okay, so any questions?

I think that's it from me. Does anyone else on the team have any questions?

I don't know, all good for me. All good for you. Okay, Conrad, go ahead. Oh no, I said all good for me, yeah. Okay. So, look guys, we're all adults here. Yeah. So, if if you guys, if you guys have And going forward, if you guys have any problems with the way that I work with you, feel free to say so. Even if you're uncomfortable about anything.

Make sure that you mention that and make sure to put it in writing because it's important that we get along.

All right, Bakang, I had a question. So going forward, I think it's best if we just record the meetings just so we don't have any more redundant questions. So we don't have to ask you the same questions repeatedly, also for the sake of efficiency. That's something you're comfortable with, right?

Now, everything is okay. I mean, you can record. Oh, okay. Okay. Yeah, yeah, yeah. Thank you for mentioning those recordings. As long as ... We have an NDA, then we're good. Okay. Yeah, make sure to forward that to me. Or would you rather have us prepare one for you?

Actually, yeah, you could prepare one for us. That would be better. That's actually something that I would clear up with our TA because there is a policy that we're not allowed to sign. anything as part of the course, but you should probably clarify that with our TA. Okay, so, okay, then let us do this. So every conversation, I mean, that we have.

Let's just say we are going to make sure that we are professional about it and some things are going to stay confidential. If that works for everybody, then we're cool. We're okay. Yeah, I don't think there's any reason for us to speak about it beyond...

The limits of the course, so we might speak to like our TAs or the professor, but other than that, there's no reason really. Look, we work in a competitive space. You know, and most of the things, the reason why we have ventured outside Africa, outside of Africa, to look for partnerships is so that we have some sort of confidentiality.

between us and our partners so as to avoid any mishaps. Competition is This is getting out of the side and people tend to do shenanigans and we're trying to avoid that. So as long as you guys have a strict confidentiality agreement of some sort, then we're okay. I have no reason.

To doubt your professionalism.

So am I assured that you're going to be professional and you are going to keep these conversations confidential?

Do I have your word? Yes, you have my word. Okay, if that's all there is to it, then we're okay. We don't have to sign anything.

Okay. Does that apply to everybody and is everybody comfortable with that? Yes. Okay. Okay. Any more questions?

I think that's it from us. Yep. Okay, so thank you guys for having me. And I look forward to working with you. Let's try to make the most of this time to create something that we think is going to be a great help to many. Thanks and bye-bye. Take care. Bye.

He's gone, yeah. Let's switch to Discord. Hold on, hold on, it's transcribing still on. All right, discord then, right?

