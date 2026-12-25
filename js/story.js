// Every line that colleagues and David say in person. New in 2.0 and kept in this one file so Risk & Compliance can read it in one go.
// These lines set the mood and point to things anyone could look at. They never give an answer away and never change the score.
export const WHO={recep:["Nadia","Reception"],col_a:["Laila","Finance"],col_b:["Karim","IT support"],col_c:["Mona","Your team"],col_d:["Hany","Supplier onboarding"],david:["David Carter","Facilities Procurement"]};

/* where they stand > what they say. from/to: how many pieces of evidence the player has. ask: [what you say, what they answer] */
export const LINES={
 recep:[
  {at:"lobby",from:0,to:0,say:"Good morning! Big announcement on the screen today. Have you read it yet?",ask:[["Not yet. What's it about?","A new facilities supplier. David is very pleased about it."],["Where are the meeting rooms?","Through the wide opening and down the corridor. The numbers are next to the doors."]]},
  {at:"lobby",from:1,to:4,say:"Back again? You must know that corridor by heart by now.",ask:[["Just looking into something.","Well, if you need to talk to someone about it, the Speak Up desk is right over there."],["Busy day here?","Deliveries, visitors, more deliveries. The usual."]]},
  {at:"lobby",from:5,to:5,say:"You look like you've got something on your mind.",ask:[["I need to report something.","The Speak Up desk is just across the lobby. Take your time."],["It's been a long day.","It has. The lights are coming on outside already."]]},
  {at:"r2",from:0,to:5,say:"Hello! Post is in the tray, and parcels are in the log here on the desk.",ask:[["Anything interesting today?","Mostly stationery. One of the deliveries looked rather nice, though. It's all written down."],["Can anyone look at the log?","Of course. It's there so people can find their parcels."]]}],
 col_a:[
  {at:"lobby",from:0,to:1,say:"Did you go to Family Day last year? We won the tug-of-war. I still bring it up.",ask:[["I missed it. Any photos?","Plenty! They're on the noticeboard in the supplier selection room."],["Congratulations, again.","Thank you. I'll keep bringing it up."]]},
  {at:"lobby",from:2,to:5,say:"Two minutes of quiet, then back to the March numbers.",ask:[["Good luck with those.","Thanks. They won't add themselves up. I've tried."],["Is it always this busy?","Only in months with a name."]]},
  {at:"corr",from:0,to:2,say:"Sorry, was I in your way? I'm waiting for a reply from Facilities.",ask:[["Still waiting?","Since this morning. Everyone is talking about the new supplier."],["No, you're fine.","Good. Mind the plants, they fight back."]]},
  {at:"corr",from:3,to:5,say:"This corridor gets longer every time I walk it.",ask:[["Tell me about it.","At least the view at the end is worth it at this hour."],["Heading home soon?","As soon as this last message is answered."]]}],
 col_b:[
  {at:"corr",from:0,to:2,say:"Morning! If your screen freezes, it's not me. If it unfreezes, that was me.",ask:[["Good to know.","Any time. Well, most times."],["Where are you off to?","Up and down. Someone always needs a cable."]]},
  {at:"corr",from:3,to:5,say:"The meeting room is working again, by the way. The big TV just needed a restart.",ask:[["Thanks, I'll need it.","It's the last door on the left."],["You fixed it?","I turned it off and on. Please don't tell anyone that's how it works."]]}],
 col_c:[
  {at:"lobby",from:0,to:4,say:"Coffee first, then email. That's the order.",ask:[["Wise.","Years of experience."],["Any news from the team?","The usual. Something about a new supplier, and the printer again."]]},
  {at:"lobby",from:5,to:5,say:"Still here? Go home at some point, will you?",ask:[["One last thing to do first.","Then do it properly. See you tomorrow."],["You too!","I'm waiting for the coffee to finish working."]]},
  {at:"r4",from:0,to:5,say:"David was by your desk earlier. He left you something.",ask:[["Did he say what it was?","No, he was in a hurry. It's on your desk with a note."],["Thanks for telling me.","No problem. The official fee list is on the wall if you need it."]]}],
 col_d:[
  {at:"lobby",from:0,to:0,say:"David was just telling me about Carter Solutions. He's convinced they're the right choice.",ask:[["What do you think?","I'd like to see the file first. That's my job."],["When do they start?","Once the onboarding is finished. We've only just begun."]]},
  {at:"r3",from:0,to:5,say:"If it's about the Carter Solutions request, it's open on the workstation in the middle.",ask:[["How long does this normally take?","About three months, if everything arrives. The target for this one is on the whiteboard."],["What's still missing?","See for yourself. The record shows what has come in and what hasn't."]]}],
 david:[{at:"lobby",from:0,to:0,say:"Ah, good timing! Have you seen the announcement? Carter Solutions. I couldn't be happier.",ask:[["Congratulations. How did you find them?","Oh, I've known their work for years. Have a look at the screen, it's all there."],["I'll read it now.","Do! Big day for the department."]]}]};

/* David stops you in the corridor after each of the first four doors */
export const DAVID=[
 {say:"There you are! Carter Solutions is looking good, isn't it?",ask:[["How did you find them?","Experience. After a while you just know who is right for the job."],["You seem to know them well.","We go back a long way. Anyway, I have to run!"]]},
 {say:"Just the person I need. The Carter Solutions file is stuck in onboarding. Can you help me move it along?",ask:[["What is it waiting for?","Paperwork. It's always paperwork. I've sent you a message."],["I'll take a proper look at it.","A quick look is fine. Really."]]},
 {say:"So you sent it for review. You know that could cost us weeks?",ask:[["It needed a proper check.","If you say so. There's still the permit to sort out, too."],["Is everything all right?","Fine. Just busy. We'll talk later."]]},
 {say:"I heard you didn't take the envelope.",ask:[["It wasn't an official fee.","Everyone is so careful these days. Never mind."],["No, I didn't.","Right. Well, the recording of our call is in the meeting room, if you want to catch up."]]}];

export const BADGES=[["eyes","Nothing missed","Found every clue in all five rooms"],["first","Right first time","No wrong answer in any room"],["own","On your own","Finished without using a hint"],["report","Clean report","Order and findings right at the first try"],["quiz","Full marks","Ten out of ten in the quiz"],["people","Good colleague","Talked to all five colleagues"]];

/* "Inside the case" (js/dream.js): the opening, the flight after Room 1 and the scene with David. It all happens in the player's head and is never scored.
   Every fact here is one the player has already found in Room 1. */
export const DREAM={
 open:["Everyone in this building has a story.","One of them isn't true.","CASE CLOSED"],
 wake:["Something doesn't fit.","Follow the string."],
 how:"<span><b>Move the mouse</b> to steer</span><span><b>Hold the button</b> to go faster</span><span><kbd>Space</kbd> to spin</span>",
 howTouch:"<span><b>Drag</b> to steer</span><span><b>Second finger</b> to go faster</span>",
 /* label, big text, red line, size, size of the red line, then the caption when you fly through */
 gates:[["SUPPLIER PROFILE","Carter Solutions","Owner: Sara Carter",104,76,"Owner: Sara Carter","Same surname as David."],
  ["RECOMMENDATION · 2 MARCH","“I know their|work personally.”","David Carter",112,60,"“I know their work personally.”","David recommended them."],
  ["","","",0,0,"“David Carter and his sister Sara”","Family Day 2025"],
  ["SELECTION REPORT · DECLARATIONS","“They have no conflicts|of interest.”","Including D. Carter",82,60,"“No conflicts of interest.”","That is what he confirmed."]],
 join:["Brother and sister","He never told anyone."],
 rank:"Flight",
 head:["This is only in your head.","You wouldn't confront a colleague like this. In real life, you report it."],
 pick:"Which piece of evidence breaks that?",miss:"That doesn't touch it. Try another one.",
 cards:[["Supplier profile","Owner: Sara Carter"],["Recommendation","“I strongly recommend them.”"],["Family Day photo","David and his sister Sara"],["Selection report","He confirmed no conflicts"]],
 lies:[{say:"I had nothing to do with choosing them.",ok:[1],hit:"He recommended them himself."},{say:"Sara Carter? It's a common surname.",ok:[2],hit:"She is his sister."},{say:"Nobody ever asked me about conflicts.",ok:[3],hit:"They did. He said he had none."}],
 end:["He should have said so, and stepped back.","Now follow it to the next door."]};

/* The city of gifts (js/gifts.js), after Room 2. In the player's head, never scored. The facts are the ones found in Room 2;
   the names of the three gates and the last line are the approved answer of that room. */
export const GIFTS={
 open:["This one is for you.","Go on. Take them."],
 how1:"<span><b>Move the mouse</b> to steer</span><span><kbd>Space</kbd> to jump, again to flip</span><span><b>Grab the gifts</b></span>",
 how1T:"<span><b>Drag</b> to steer</span><span><b>Grab the gifts</b></span>",
 big:[["You're invited!","From Sara, Carter Solutions"],["Dinner at La Terrazza","14 March, 8pm"],["A VIP concert pass","EGP 6,500"]],
 up:["Wait. Who is moving you?","Every gift has a string."],
 how2:"<span><b>Swipe the mouse</b> across the strings to cut them</span>",how2T:"<span><b>Swipe</b> across the strings to cut them</span>",
 left:"# left",free:"Now don't take them.",
 how3:"<span><b>Move out of the way</b> of the gifts</span><span><b>Run through</b> the three gates</span>",how3T:"<span><b>Drag</b> out of the way</span><span><b>Run through</b> the gates</span>",
 gates:["ASSESSED","APPROVED","RECORDED"],gsub:["Is it reasonable? Is a decision open?","Someone else says yes first.","So anyone can see it."],
 rank:"Refused # of %",
 he:["David never cut his.","Two days after the dinner, the decision."],
 tags:[["Dinner","14 March"],["VIP pass","EGP 6,500"]],
 doc:["SUPPLIER DECISION","16 March","Facilities services","CARTER SOLUTIONS"],
 how4:"<span><b>Cut his strings</b></span>",how4T:"<span><b>Cut his strings</b></span>",
 cant:["You can't cut them for him.","But you can report it."],
 end:["Don't accept until it has been assessed, approved and recorded.","Now follow it to the next door."]};
