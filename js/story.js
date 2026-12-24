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
