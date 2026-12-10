const groups=[
 ['retail','Retail Shift','▤','Lou, Floor Lead','The opening bell is not a suggestion.',`The receipt printer has opinions|Every receipt has a line from a grocery list from 2018.|Load a test roll and isolate the template|Move shoppers to the spare register
The mannequins are in the queue|Someone used customer queue markers to stage a window display.|Mark a new queue with the lead|Open the fitting-room lane for returns
The sale sign is upside down|The aisle says 60% off if you read it from the ceiling.|Check the approved offer and reset the signs|Put one verified offer board at the entrance
The perpetually open cash drawer|The drawer pings open every time the scanner beeps.|Use the supervised spare lane and report the fault|Ask the lead to authorize temporary card checkout
The last shopping basket|Only one basket made it back from the parking lot.|Arrange a basket sweep with the floor team|Put a staffed collection spot by the door
The returns label carousel|The label machine keeps printing the previous return number.|Check the job history against the current return|Use preprinted slips and reconcile each one`],
 ['convention','Convention Setup','⚑','Ivy, Floor Captain','Doors open in 20 minutes. Of course they do.',`Hall A is marked Hall B|Two identical signs send arrivals to opposite ends of the building.|Check the room map and correct both signs|Post a volunteer at the confusing junction
The badge lanyards are knotted|Eight hundred lanyards arrived in one very confident knot.|Untangle a batch and set up a distribution station|Hand out badge clips and triage the lanyards later
The phantom panelist|A speaker is in the green room but missing from the stage roster.|Verify the schedule with the stage manager|Arrange a documented alternate introduction
The power strip pilgrimage|Vendors have run out of outlets in the busiest aisle.|Ask Facilities for rated power at marked locations|Move low-priority booths to powered tables
The empty accessibility lane|Someone put a merchandise queue through the reserved access route.|Clear and mark the accessible route with the captain|Move the queue to its alternate switchback
The backdrop is tomorrow’s|The main stage has a huge banner for Sunday’s closing panel.|Check the run sheet and roll out the right backdrop|Use the neutral stage screen for the first panel`],
 ['game-night','Game Night','◈','Sam, Table Host','Six mysteries before anybody rolls initiative.',`The rulebook sandwich|The one person with the rulebook is three bites into dinner, and everyone needs page 42.|Find the publisher’s quick reference|Ask the table to use a provisional ruling and record it
The wrong deck on the table|Setup uses the expansion deck, and nobody has learned the base game.|Sort by the set symbols and reset|Teach with the small sample deck first
The double-booked folding table|Two groups arrive with maps large enough to annex the snack station.|Check the signup and divide the session fairly|Ask one group to use the library’s spare table
The d20 goes under the fridge|The favorite die ricochets under the only appliance nobody wants to move.|Use a spare and retrieve it after the round|Ask the table to roll the spare communal die
The missing final scoring token|The piece worth exactly one point has vanished into a seat cushion.|Verify the count and record a temporary substitute|Use the next spare token and mark its value
The projection map is mirrored|The dungeon looks legible if you are standing behind the projector.|Reset display mirroring and test the labels|Pass the players a paper map while the host fixes the display`]
];
export const extraTickets=Object.freeze(groups.flatMap(([id,desk,icon,lead,,rows])=>rows.split('\n').map((line,i)=>{const [title,brief,safe,bold]=line.split('|');return Object.freeze({id:id+'-'+(i+1),desk,icon,lead,title,brief,safe,bold,difficulty:10+(i*3)%5});})));
export const packs=Object.freeze([
 {id:'helpdesk',title:'IT Help Desk',description:'From the copy room to the help desk, nothing owns its own problem.',ids:['d1-1','d3-1','d4-1','d8-1','d8-4','d8-10']},
 ...groups.map(([id,title,,,description])=>({id,title,description,ids:extraTickets.filter(t=>t.id.startsWith(id+'-')).map(t=>t.id)}))
].map(p=>Object.freeze({...p,ids:Object.freeze(p.ids)})));
const lines={
 'd1-1':['You print one page. It is an invoice for emotional damages.','The printer releases the page and prints its own apology on the back.'],
 'd1-3':['The copier uses the last full ream to print a picture of the last full ream.','The machine stops at precisely 999. The paper tray applauds.'],
 'd1-10':['By the time you find the sixth COPYROOM-FINAL, the first five have all printed your page.','The printers identify themselves in order of seniority.'],
 'd2-1':['The machine dispenses a tiny espresso into the drip tray and asks you to rate your experience.','It brews a perfect espresso with a foam heart and asks for nothing. Suspicious.'],
 'd2-3':['You accidentally make a machine that dispenses hot apologies.','The office renames the regular coffee Victory Blend.'],
 'd3-1':['The client asks if the ceiling is available for future calls.','The camera finds the speaker without first visiting the ceiling. Nobody knows how to react.'],
 'd3-2':['The feedback hits a note long enough to unlock the conference room next door.','The room goes so quiet you can hear someone read the agenda.'],
 'd3-7':['The elevator is now presenting Q3 results to the lobby.','The elevator stays out of the meeting for the first time this quarter.'],
 'd4-1':['You find the only two square inches with Wi-Fi. They are inside a plant pot.','The connection reaches the assigned desk. The plant can go back to being a plant.'],
 'd4-7':['You unplug Decorative. Six people immediately take lunch.','You replace Decorative with Load Bearing. Nobody argues.'],
 'd5-1':['The projected revenue is three Wednesdays and a Tuesday.','Finance asks you to verify the total again because it looks like a number.'],
 'd5-4':['Finance gets a single cell called The Whole Economy.','The recovered column has one value per row. Finance calls this an innovation.'],
 'd6-1':['Your reply-all asking people to stay calm is quoted in six new replies, all in caps.','Someone drafts a reply to thank everyone but thinks better of it.'],
 'd6-4':['The two auto-replies schedule a third auto-reply to mediate.','Both auto-replies finally have the afternoon off.'],
 'd7-1':['The reader welcomes the potted ficus ahead of you.','The door opens without an origin story, which the badge desk calls its best work.'],
 'd7-2':['The thermostat enters a cold war. The adjacent room is tropical.','Both teams agree the temperature is fine. You take a screenshot before anyone changes their mind.'],
 'd8-1':['The recovery form asks for the password you’re trying to recover.','The temporary password works on the first try and never becomes permanent.'],
 'd8-10':['Nobody gets promoted for having the only clear queue.','Nobody assigns a ticket to Nobody again. For now.'],
 'd9-2':['You open another kit. It contains instructions for opening a kit.','The new hire gets their own mug before their first meeting.'],
 'd10-3':['The duplicate tracker files a duplicate about duplicates.','The queue goes from 86 problems to one problem with excellent references.'],
 'retail-1':['The returns desk is now accepting coupons for carrots.','The receipt thanks you by name and leaves the grocery list out.'],
 'convention-2':['The lanyards have become a wearable team-building exercise.','Nobody is asked to do macramé.'],
 'game-night-4':['The fridge keeps the die and wins initiative.','The die rolls back out showing a 20. Nobody asks what the fridge rolled.']
};
export function payoff(t,face,e){const p=lines[t?.id??e?.id];if(p&&face===1)return p[0];if(p&&face===20&&e?.approach!=='handoff')return p[1];return e?.summary??'';}
export function award(run){
 const a=run?.entries??[],n=a.length,w=a.filter(e=>e.closed).length;
 if(!n)return 'Badge Pending';
 if(a.some(e=>e.id==='d1-1'&&e.face===1))return 'Printer’s Employee of the Month';
 if(a.filter(e=>e.face===1).length>=2)return 'Promoted to Escalation';
 if(a.filter(e=>e.approach==='handoff').length>=Math.ceil(n*.6))return 'Certified Handoff Artist';
 if(w>=Math.ceil(n*.8))return 'Accidentally Competent';
 if(run.heat>=Math.ceil(n*1.4))return 'Most Discussed in the Group Chat';
 if(!w)return 'Under Review by the Break Room';
 if(a.some(e=>e.face===20))return 'Escalation Point, Literally';
 if(run.trust>=n*2)return 'Employee of Several Minutes';
 return 'Still Has a Badge';
}
