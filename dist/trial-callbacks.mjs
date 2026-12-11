// Dev remembers what was resolved, who took ownership, or what is still open.
// Each pair is the trial pitch opener and the first full-shift briefing.
const stories={
 'd1-1':[
  ['Finance got its page. Imagine what you could do with a badge that opens doors.','Finance kept your page. Someone framed the test print. Welcome to the full shift.'],
  ['Mina has the printer ticket. Most people hand her a problem; you handed her a place to start.','Mina says your printer note had the machine number in it. She asked me to mention how rare that is.'],
  ['The printer is still making demands. Come see what else in this building wants an apology.','Mina is taking another look at the printer. I put a different ticket at the top of your queue.'],
 ],
 'trial-badge':[
  ['You got the new hire through the door. Want one of those badges for yourself?','Jules says the new hire got to her desk. Your own badge is still temporary, so let’s see what you do with it.'],
  ['Jules has a badge ticket instead of a person standing in a doorway. That’s a good start. Want a desk?','Jules kept your badge note at reception. Apparently “red light on the reader” beats “door broken.”'],
  ['The visitor badge is still a visitor badge. You could do a whole shift without touching that printer again. Probably.','Jules is still on the badge issue. I found you a seat that doesn’t require getting through that door.'],
 ],
 'trial-slides':[
  ['You got the speaker notes off the wall. The board would prefer you keep working here and never mention this again.','Priya says the board meeting is over. She erased the slide notes and left you the good chair.'],
  ['Priya has someone to call and a useful note. The board is not currently invited to read it.','The boardroom kept your handoff note. Priya has the deck on a blank screen until someone checks it.'],
  ['The board saw more than it paid for. Nothing else on the tour comes with speaker notes.','The boardroom is still somebody’s problem. Yours is the ticket at the top of this queue.'],
 ],
 'trial-headset':[
  ['The customer can hear Tessa again. There’s a whole floor of people who would pay to be heard. We won’t, but there’s a badge.','Tessa got through the call. The break-room radio is back to annoying only the break room.'],
  ['Tessa knows who owns the headset now. I’d call that a better ending than hold music.','Tessa saved your headset note for the next call. She underlined the bit about the break-room tablet.'],
  ['The headset still needs work. I can offer you a full shift with absolutely no promise of quieter coworkers.','Sales is on the headset follow-up. I’ve kept the training video muted in your honor.'],
 ],
 'trial-timezone':[
  ['London and Chicago made the same meeting. Think what you could do with ten tickets in one time zone.','Omar says both offices are on the call. Nobody has invited you to it, which is his way of saying thanks.'],
  ['Omar has the calendar problem and enough detail to find the right series. I could use that on the full shift.','Omar saved your note with the series, not the one meeting. That gives him a fighting chance next week.'],
  ['The meeting still isn’t right. On the full shift you get ten chances to find a problem that only happens in one city.','Omar’s still sorting the calendar. Your next ticket is local. I checked.'],
 ],
 'trial-csv':[
  ['Payroll has something it can work with. If you like being thanked exactly once, I can show you the whole queue.','Em says the payroll file is usable. She also says not to open it. I’ve written both things down.'],
  ['Em has the file issue with the missing zeros written down. Turns out “spreadsheet weird” was not enough of a brief.','Em pinned your note beside the payroll file. She put the missing zeros in quotation marks so nobody would mistake them for dates.'],
  ['The payroll file still needs a fix. The good news is there are nine other ways to be useful around here.','Em is keeping payroll on hold while she checks the file. Your first ticket won’t need a spreadsheet.'],
 ],
 'trial-profiles':[
  ['The trainee made it into class. You’re welcome to join our less structured training: ten tickets and no slides.','Rae says the trainee made it into class. That makes one of you with formal training. Here’s your first ticket.'],
  ['Rae has the kiosk problem. The trainee knows who to ask, and not just where the restroom is.','Rae has your note on the profile assignment. The training cart has a spare set aside in the meantime.'],
  ['The laptop hasn’t graduated from being a lobby map. Your own probation can still start today.','Training is still sorting the kiosk. I’m putting you on the real queue, which has a slightly better map.'],
 ],
 'trial-captions':[
  ['You stopped Finance from narrating orientation. Imagine what you could do with a badge that opens doors.','Kim says orientation is back to welcoming people instead of announcing budget cuts. She asked if you’re on the desk today. You are.'],
  ['Kim owns the caption ticket and knows which feed went wrong. Finance can go back to being dramatic in private.','Kim has your caption handoff and is checking the feed before the next group comes in. Good note.'],
  ['Orientation got a budget update nobody asked for. We usually wait until day two to embarrass them. You show initiative.','Kim is still on the caption follow-up. Finance has asked whether its next meeting can be held somewhere less audible.'],
 ],
 'trial-labels':[
  ['The mailroom has labels it can use. Our hiring paperwork now stands a much better chance of leaving the building.','Len says the outgoing parcels are sorted. He left one verified label by the printer as an example for the rest of us.'],
  ['Len has the label issue and a way to check it. That’s more of a plan than the pickup van had.','Len set your label note beside the envelopes so the next person checks both addresses.'],
  ['The package labels still need work. Luckily, you don’t have to mail anything to accept a full shift.','Len is still checking the addresses. I’m leaving your next ticket right here so there’s no delivery to mess up.'],
 ],
 'trial-guest':[
  ['The trainer can carry on. Ready for the part where we stop calling this orientation?','Jules says the class got moving. The trainer left a handout, so at least one thing in that room works offline.'],
  ['Jules has a real guest Wi-Fi ticket instead of twelve people saying “it’s spinning.” I like that.','Jules has your note on the guest Wi-Fi issue. The trainer knows who to call before the next session.'],
  ['Guest Wi-Fi is still on the list. There’s a desk here with a seat for somebody willing to try a second thing.','Jules is following up on guest Wi-Fi. We gave the trainer something to do that doesn’t start with “let’s all log in.”'],
 ],
 'trial-bookings':[
  ['The departments have somewhere to meet. I can offer you a chair no one has double-booked yet.','Mina says both teams are seated. One sent a revised agenda. It still says “room TBD,” but let’s take the win.'],
  ['Mina has the booking dispute and both sides of it. I’d rather start there than hold a meeting about the meeting.','Mina has the two old room records side by side. Your note told her which screen each department used.'],
  ['The room dispute is still open. If you take the full shift, I promise to let you sit somewhere neither department wants.','Mina is still on the room dispute. No one has reserved your desk twice, although I wouldn’t make that a challenge.'],
 ],
 'trial-dock':[
  ['The new starter can work. Want a desk of your own, with an average number of working screens?','Rae says the new starter is set. I found you a desk where at least one screen passed a test this morning.'],
  ['Rae has the dock ticket and knows what the screens said. That’s better than the usual note, “computer’s broken.”','Rae put your handoff note on the dock so nobody swaps the wrong cable while she checks it.'],
  ['The dock still needs a look. You’re not being judged on how many screens you can personally wake up.','The dock is on Rae’s list. Yours has a different ticket at the top and a chair you can pull back.'],
 ],
 'trial-kiosk':[
  ['Reception can get visitors to an actual person. Do a full shift and we might put you in the directory too.','Jules says reception can check people in. Test Person has had a quiet morning for once.'],
  ['Jules has the directory problem and knows what visitors were seeing. You’ve done more for Test Person than HR has.','Jules filed your directory note. She also saved one Test Person badge for the next orientation.'],
  ['The directory still needs work. Test Person is not in a position to stop me offering you the full shift.','Reception still has the kiosk follow-up. Jules has a list of real people on paper until it’s fixed.'],
 ],
};
function storyFor(entry){
 const story=entry&&Object.hasOwn(stories,entry.id)?stories[entry.id]:undefined;
 return story?.[entry.closed?0:entry.label==='CLEAN HANDOFF'?1:2];
}
export const trialPitch=entry=>storyFor(entry)?.[0];
export function firstFullTrialIntro(trialSave,fullSave){
 const trial=trialSave?.run;
 if(fullSave||trial?.config?.mode!=='trial'||trial.entries.length!==1)return undefined;
 return storyFor(trial.entries[0])?.[1];
}
const knownIntros=new Set(Object.values(stories).flat().map(pair=>pair[1]));
export const isTrialIntro=value=>knownIntros.has(value);
export function openingBrief(run){
 return run.config?.mode==='full'&&run.entries.length===0?run.config.trialIntro:undefined;
}
