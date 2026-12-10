// Explicit IDs travel in saves and challenge links. Never add these to the full-shift deck.
export const classicTrialId='d1-1';
const rows=[
 ['badge','Reception','Jules',10,'Your badge says VISITOR',
  'A new hire taps her badge, gets a red light, and asks if this is part of onboarding. Her manager is watching from the other side of the glass.',
  'Check the start date in the badge register','Try the staffed employee entrance',
  'The corrected badge works. Her manager holds the door, having contributed exactly one door.',
  'The staffed entrance lets her through. Tomorrow’s badge problem remains tomorrow’s badge problem.',
  'Reception gives her a chair and a visitor sticker. She sticks it over her manager’s name on the welcome packet.',
  'The badge printer gives her a second badge. This one says CONTRACTOR and expires yesterday.'],
 ['slides','Boardroom','Priya',11,'The projector shows Presenter View',
  'The board can see Priya’s speaker notes. The first line says “Do not read this part out loud.” Her laptop shows the slide they were supposed to see.',
  'Swap the display roles and check a blank slide','Run a PDF from the room computer',
  'The real slide fills the wall. Nobody volunteers to go back and read the notes.',
  'The PDF looks right. Priya advances it by saying “next” to you personally.',
  'You get the notes off the wall, but the board has to wait while Priya finds the deck again.',
  'The projector briefly displays the notes in larger type. Priya thanks you for making them accessible.'],
 ['headset','Sales','Tessa',9,'The headset has a second job',
  'Tessa can hear a customer, but the customer can only hear the office radio. Somebody paired the same headset to the break-room tablet.',
  'Remove the stray pairing and run a test call','Switch the call to the desk handset',
  'The test call is clear. Tessa promises the customer that Fleetwood Mac is not normally on support.',
  'The handset works. Tessa conducts the rest of the call standing up like a person in a 1994 airport.',
  'The radio stops, but the headset mic stays muted. Tessa types “still here” into the chat.',
  'You disconnect Tessa and leave the radio connected. The customer gets all of the guitar solo.'],
 ['timezone','Scheduling','Omar',12,'Everyone is early except the room',
  'A calendar series moved from London to Chicago, but the room still opens its video link on London time. Half the team is now waving at an empty screen.',
  'Check the original series and correct its time zone','Send a one-off link for this meeting',
  'The room joins at the right time and the next invite checks out. Omar cancels his reminder titled “REMEMBER AMERICA.”',
  'Everyone makes it into the one-off call. Next week’s invite still needs work.',
  'The audio bridge works. Chicago gets the meeting and London gets no picture.',
  'The meeting moves to 3 a.m. Someone in Finance accepts before you can put it back.'],
 ['csv','Finance','Em',11,'The spreadsheet ate the employee IDs',
  'Finance needs the payroll import before lunch. The file opened as a spreadsheet, and every ID that started with zero now starts with a different number.',
  'Reimport the original with IDs set to text','Use yesterday’s verified import copy',
  'The IDs match the roster. Em names the file FINAL and, this once, means it.',
  'Yesterday’s copy passes the ID check. Em gets to work reconciling this morning’s changes.',
  'The IDs are back, but two rows fail the roster check. Em can start with the unaffected batch.',
  'The spreadsheet formats three IDs as dates. An employee appears to have been hired on March 7, 1904.'],
 ['profiles','Training','Rae',10,'The training laptop thinks it’s a kiosk',
  'A trainee opens their laptop to find only three buttons: Welcome, Map, and Find a Restroom. The training app is not one of them.',
  'Check the assigned profile and sync the correct one','Issue a spare from the training cart',
  'The training desktop loads. The trainee asks to keep the restroom shortcut.',
  'The spare gets them into class. The kiosk goes back to telling people where they are.',
  'The trainee can follow the lesson on the instructor’s screen, but can’t do the exercise yet.',
  'The kiosk launches the building map in fullscreen. You get an excellent view of the room you’re already in.'],
 ['captions','Events','Kim',10,'The captions are for another room',
  'The accessibility captions at orientation are transcribing a budget meeting next door. The slide says WELCOME. The captions say CUTS ARE INEVITABLE.',
  'Check the caption feed assignment and test it live','Turn on the meeting app’s own captions',
  'The feed now follows the speaker. Orientation finishes without another unsolicited financial forecast.',
  'Attendees get captions on the backup feed. Kim adds one more instruction to the opening slide.',
  'The wrong feed is off. Kim can share the transcript later, but live captions aren’t back yet.',
  'The feed switches to an empty room. Its only caption is “[prolonged silence],” which is fair.'],
 ['labels','Mailroom','Len',9,'The outgoing labels say “return to sender”',
  'Six padded envelopes are ready to go. Every label puts the office address in both boxes. The pickup van is already idling.',
  'Check the sender and recipient fields against one order','Write verified labels for today’s six parcels',
  'The proof label has two different addresses. Len lets it dry like a museum piece.',
  'The six envelopes make the van. Len puts a sticky note over the print button for tomorrow.',
  'You get the urgent envelope labeled. The other five will have to wait for the next pickup.',
  'The test label is correct except for one detail: it addresses the parcel to the van.'],
 ['guest','Front desk','Jules',11,'The guest Wi-Fi welcome page won’t load',
  'A visiting trainer has twelve laptops and a slide titled “Let’s all log in.” None of the laptops can get past the spinning welcome page.',
  'Test the current guest network from a spare device','Move the demo onto an offline copy',
  'The welcome screen loads and the trainees join. The trainer skips the slide about technology bringing people together.',
  'The offline copy runs. Everyone gets through the exercise without submitting it yet.',
  'You get one test laptop online. The trainer uses it for a demo instead of twelve independent exercises.',
  'The welcome page finally loads on your device. It is the feedback form for the session nobody can enter.'],
 ['bookings','Facilities','Mina',12,'Two departments booked the same room',
  'Legal booked the big room in the calendar. Facilities booked it on the door panel. Both have printed agendas, which makes this legally binding in their minds.',
  'Find the duplicate room record and verify the booking','Move the smaller group to a free room',
  'One room record survives. Both groups get a place to meet and separate things to be angry about.',
  'The smaller group moves. Mina messages them the new room before they print another agenda.',
  'One group agrees to wait in the lobby. You’ve bought time, not a meeting room.',
  'The door panel announces that the room is available tomorrow. Both departments ask you to put that in writing.'],
 ['dock','Field support','Rae',10,'The hot desk has no picture',
  'The laptop is charging through the dock. Both monitors say NO SIGNAL, and the new starter has dragged their chair close enough to read the laptop like a book.',
  'Check the dock cable and display input one at a time','Move to a known-good hot desk',
  'Both monitors light up. The starter moves their chair back by a normal human distance.',
  'The other desk works. The sticky note marked “Great View” goes with them.',
  'One monitor comes back. The starter can work, but the second screen needs another look.',
  'The monitors wake up long enough to show the clock, then go back to sleep. The new starter takes the hint.'],
 ['kiosk','Reception','Jules',11,'The lobby kiosk forgot the company directory',
  'A visitor searches for their host. The only match is TEST PERSON. Jules says they’ve been getting quite a few calls for Test this morning.',
  'Check when the approved directory last synced','Put reception on manual check-in for this queue',
  'The real directory returns. Test Person can finally take lunch.',
  'Jules calls the right hosts from the desk. The kiosk gets a handwritten sign that says ASK JULES.',
  'The old directory loads. It gets today’s visitors upstairs, but two recent hires are missing.',
  'The kiosk prints a visitor badge for Test Person. Nobody wants to be the one to sign them out.'],
];
const cards=rows.map(([key,desk,lead,difficulty,title,brief,safe,bold,carefulWin,boldWin,near,critical])=>Object.freeze({
 id:'trial-'+key,desk,lead,difficulty,title,brief,safe,bold,carefulWin,boldWin,near,critical
}));
export const trialCards=Object.freeze(cards);
export const trialIds=Object.freeze([classicTrialId,...cards.map(t=>t.id)]);
const byId=new Map(cards.map(t=>[t.id,t]));
export const trialCard=id=>byId.get(id);

export function dealTrial(seed,previousId){
 const available=trialIds.filter(id=>id!==previousId);
 return available[Number.parseInt(seed,16)%available.length];
}
export function alternateTrialOutcome(entry,card){
 let summary;
 const handoff=entry.approach==='handoff';
 if(entry.face===1)summary=card.critical;
 else if(entry.closed)summary=(entry.approach==='bold'?card.boldWin:card.carefulWin)+(entry.face===20?' Dev files the good news before anyone can reopen it.':'');
 else if(entry.label==='CLEAN HANDOFF')summary=card.lead+' takes the ticket, repeats the problem back correctly, and gives the caller an actual time to check in.';
 else if(handoff)summary=card.lead+(entry.label==='PARTIAL HANDOFF'?' has the ticket but needs a callback number. The caller is still waiting.':' is tied up. Your note keeps the issue from turning into a brand-new ticket.');
 else if(entry.label==='WORKAROUND ONLY')summary=card.near;
 else summary='The problem is still there. '+(entry.approach==='bold'?'The shortcut didn’t hold, so Dev asks you to leave a warning for the next person.':'You put things back and leave a note about what you ruled out.');
 return {...entry,summary};
}
