const desks = [
["Copy room","▤","Mina, Facilities",`The printer demands cyan|Finance needs a black-and-white sign-off. The office printer is holding it hostage over an empty cyan cartridge.|Use the monochrome bypass|Borrow the executive printer
The legal-size traffic jam|A contract is stuck halfway through the rollers, and the signed page is inside the jam.|Free the signed page in the documented order|Reprint the packet and get a fresh signature
A thousand blank pages|The copier counter is climbing. A stuck blank job is draining the only full ream.|Pause the queue and identify the source|Move the queue to the spare copier
The missing secure print|A sensitive packet disappeared from the release screen. Nobody knows if it ever printed.|Check the release log at the device|Call the sender to regenerate the packet
The crooked name badges|Every badge lands a quarter-inch too low. Doors open in six minutes.|Align a test sheet against the badge grid|Print temporary badges on plain stock
The scanner that emails itself|The scan-to-email shortcut now sends its attachments back into its own inbox.|Correct the stored destination from the address book|Send this batch from a local scan station
The one-sided duplex|The handout is correct on the front and upside down on the back.|Switch the binding edge and verify a proof|Print one-sided packets and clip them
A label on the drum|The shipping team fed sticker stock into a tray marked plain paper.|Tag the device and use the approved cleaning kit|Move labels to the dedicated labeler
The out-of-toner mirage|The new cartridge registers as empty after a rushed swap.|Check the shipping seal and cartridge seating|Bring a known-good spare from Stores
The phantom copier|Six queues have the same name, and the correct printer is across the hall.|Identify the queue by its physical asset tag|Print directly from the copy-room workstation`],
["Break room","☕","Mina, Facilities",`The locked espresso machine|The first all-hands of the quarter is about to start. The machine shows a little padlock.|Clear the maintenance lock using the setup card|Set up a French press and a self-serve station
The runaway water cooler|A dispenser button sticks and the drip tray is almost full.|Isolate the supply and clear the button|Swap in the meeting-room water dispenser
The decaf coup|All four bean buttons dispense decaf. The vendor labels have been switched.|Trace each hopper and correct the labels|Bring in a clearly labeled filter-coffee batch
The mystery fridge shelf|Two teams have labeled the same shelf RESERVED and both brought catering.|Check the booking and mark separate shelves|Move one tray to the conference fridge with permission
The descaling countdown|A cleaning cycle promises another 40 minutes. The breakfast cart arrives in five.|Put up a cleaning sign and use the backup urn|Move coffee service to the lobby café counter
The wandering kettle|The kettle vanished from the onboarding room, and a training group wants tea.|Check the checkout list and borrow it back|Set a hot-water carafe in the onboarding room
The ice dispenser standoff|Ice is accumulating in a closed chute. The tap won't stop blinking.|Use the approved defrost and catch tray|Bring bagged ice from the event freezer
The microwave clock mutiny|A microwave timer resets mid-lunch; people think their food is done when it isn't.|Tag it unavailable and confirm the fault with Facilities|Move the queue to the kitchenette upstairs
The overflowing compost bin|A lunch event is about to let out into a room with one very full compost bin.|Set the correct replacement liner and signage|Open a supervised collection point by the exit
The toaster that trips the room|The toaster takes the whole break room offline whenever someone lowers the lever.|Unplug and tag it; verify the room stays powered|Move breakfast service to another room`],
["Meeting rooms","◈","Noor, AV",`The ceiling is presenting|The remote client sees only acoustic tiles. They have politely called this a creative angle.|Reset the camera to the room preset|Join as a second camera from a laptop
The feedback orchestra|Three people joined from three laptops in the same small room.|Mute the duplicate audio endpoints|Move everyone onto the room console
The wrong room joined|The console shows an entirely different team's sensitive meeting.|Leave and verify the booking code|Open the right meeting on a signed-in laptop
The 4K black rectangle|A laptop sees the projector, but the wall is black at its chosen refresh rate.|Set the approved resolution and verify display|Present on the side monitor instead
The sticky mute light|The microphone sounds live to the room but the remote site hears nothing.|Test signal at each end of the audio chain|Use the wired meeting mic from the kit
The presenter view leak|Remote attendees see the speaker's private notes instead of the current slide.|Swap the shared window to the slide output|Send a clean PDF to the meeting host
The elevator paired first|The wireless presenter bonded with a display outside the conference room.|Clear the pairing and select the room asset tag|Switch to the known-good HDMI cable
The booking that won't end|The room is still occupied in the calendar after an organizer left early.|Verify the organizer's release and reopen the slot|Send the incoming group to a verified open room
The invisible interpreter|The conference host cannot see the interpreter's video tile on recordings.|Set the room recording layout with the host|Arrange a separate approved interpreter feed
The daylight projector|The projector can be read only with the blinds down. The motor won't respond.|Use the manual shade control for the affected window|Move the briefing to the neighboring display room`],
["Network desk","⌁","Jules, IT",`The Wi-Fi dead corner|A new hire can join from the kitchenette but loses the session at their assigned desk.|Compare signal against the seat map|Use a temporary wired desk
The guest portal loop|Visitors log in and get sent straight back to the welcome page.|Check the portal session on an approved test device|Ask reception to issue the meeting's backup passes
The printer setup network|Laptops have latched onto the printer setup network with no internet route.|Forget the wrong network and verify the office profile|Move the affected work to wired docks
The fifty-minute lease|A floor drops offline every hour, just as the operations handoff starts.|Check lease timings against monitoring|Reserve a temporary stable work area
The visitor VLAN order|A demo device is on the visitor segment and cannot reach its approved demo service.|Check its approved network assignment|Run the demo from an authorized lab workstation
The silent lobby playlist|The lobby speaker is online but buffers only during the morning rush.|Check congestion against a known good endpoint|Switch to the approved offline playlist
A patch cable named Decorative|A cable labeled Decorative runs to the only working desk in a pod.|Trace it to its port, then relabel both ends|Move urgent staff to labeled spare ports
The café hotspot collision|The office and the café across the street have the same shared network name.|Verify the official network identity before connecting|Hand out a known-good wired option
The wrong building on the map|Monitoring places a failing access point in a building that was sold two years ago.|Match the asset serial to the current floor plan|Have Facilities verify the affected location
The last Ethernet jack|An important call depends on a single working jack in a room with four people needing internet.|Confirm the jack and reserve it for the call host|Move the call to an already wired room`],
["Finance annex","▦","Rae, Finance",`The workbook that totals Tuesday|An import made the annual revenue column look like a list of weekdays.|Inspect the raw values and restore the number format|Rebuild the report from the approved export
The disappeared chart legend|The board deck chart contains five series. Nobody knows which one is sales.|Trace the series labels back to the source headings|Use the validated numeric table in the deck
The circular apology|The summary total now references a subtotal that references the summary total.|Trace dependencies and restore the intended range|Use yesterday's signed snapshot for the briefing
The merged revenue column|A teammate merged the full revenue column into one beautiful, useless cell.|Restore the data from version history into a copy|Combine the raw ledger and approval notes in a new tab
The filter that hides a division|The quarterly total dropped after someone applied a personal filter to the shared view.|Clear the saved filter and compare row counts|Build a clean rollup from all divisions
The negative zero|A report lists negative zero as the largest expense category.|Check rounding before formatting the display|Export results with fixed decimal precision
The invisible exchange rate|The expense sheet converts everything using a rate from a cell marked Read Me.|Confirm the approved rate and document its source|Leave foreign entries unconverted for Finance review
The missing invoice separator|A supplier changed its invoice export delimiter, turning every row into one long cell.|Import with the confirmed delimiter and validate a row|Ask for a fresh copy in the approved format
The midnight time zone|A date filter buckets half of Friday's payments into Saturday.|Compare source timestamps to the reporting time zone|Manually reconcile the boundary rows
The year-end purple cell|A locked purple cell is the only thing keeping the workbook balanced. The explanation is missing.|Find its last documented change|Freeze the current report and escalate for sign-off`],
["Mailroom","✉","Beck, Comms",`The reply-all storm|A request to stop replying all has generated thirty more replies.|Ask the list owner to turn on moderation|Post a single approved update in the official channel
The archive that got everything|The inbox looks clean because a new rule files every incoming message under Old.|Disable the bad rule and recover its recent moves|Set up a temporary view for today's high-priority mail
The giant apology attachment|An apology GIF is blocking legitimate mail behind a size warning.|Send the update as plain text and link the approved file|Ask the list owner to send a compact replacement
The out-of-office loop|Two automatic replies are responding to each other every five minutes.|Correct the automatic reply scope|Quarantine that thread while both owners check settings
The dead unsubscribe link|The link creates a reply to the full list, not a removal request.|Replace it in the authorized template|Ask the list administrator to process removals manually
The mystery meeting cancellation|An old invite update canceled the event for only half the attendees.|Check the organizer's current invite and attendee state|Send a verified one-time schedule confirmation
The forwarding detour|A shared request mailbox forwards urgent messages to someone's old team.|Audit its approved routing and remove the stale rule|Assign a monitor to the mailbox while routing is corrected
The nonexistent distribution group|The newsletter address resolves to a person whose surname matches the group.|Verify the group alias in the directory|Send the announcement through the approved portal
The subject line that lied|The urgent subject says Friday, but the approved change is Saturday.|Confirm the schedule owner and correct it once|Publish an annotated copy of the schedule
The vacation draft surprise|A message saved as a draft yesterday appears scheduled for midnight tonight.|Confirm the sender and pause the schedule|Have the sender publish a corrected draft now`],
["Facilities","▧","Mina, Facilities",`The badge reader forgets you|A lobby reader rejects an active badge but the next door accepts it.|Check the reader status with the badge desk|Provide an escorted route through the staffed door
The thermostat turf war|Two teams keep changing the same thermostat. Nobody agrees which zone it serves.|Check the actual zone map and log temperatures|Move affected meetings to a comfortable room
The phantom desk booking|One desk shows booked every day by a retired shared account.|Verify and clear the account's recurring booking|Assign a confirmed open desk for today
The borrowed whiteboard|The training room has pens but its rolling whiteboard is three floors away.|Locate the board owner and arrange its return|Set up the meeting-room display for notes
The leaning standing desk|One motor lags when the desk moves. The laptop is migrating toward an edge.|Stop use and record the asset fault|Move the user to a working desk
The elevator floor button|The lobby panel labels the new suite as the old storage floor.|Verify the approved tenant directory update|Place temporary signs by the staffed reception desk
The card access handoff|A contractor has arrived early, but the badge is only valid starting tomorrow.|Confirm the approved access window with their sponsor|Arrange an escorted handoff today
The persistent light sensor|The lights switch off during seated work in a quiet corner.|Check sensor coverage with Facilities|Temporarily assign a brighter work area
The ceiling tile drip|A slow drip lands one tile away from a power strip.|Move people away and call building maintenance|Relocate the affected desk and mark the area off-limits
The mislabeled recycling bins|After a floor move, every bin has its neighbor's label.|Verify the collection plan and relabel the station|Use one staffed sorting point for the event`],
["Service desk","✚","Jules, IT",`The expired Monday password|A returning employee cannot sign in and the old workstation still has a cached session.|Use the verified recovery process|Arrange an alternate workstation after identity verification
The mouse that scrolls sideways|A trackball maps vertical movement to horizontal scrolling across all apps.|Restore the approved device profile|Swap in a standard mouse for the afternoon
The battery is always 8 percent|A laptop display reports eight percent whether plugged in or not.|Run the approved battery diagnostic|Issue a loaner while hardware inspects the laptop
The blue screen before payroll|A payroll workstation restarts when it opens its usual client.|Collect the crash signature without modifying payroll data|Use a verified spare workstation and notify Payroll
The absent docking monitor|Only the left monitor wakes when the laptop docks.|Test the approved port and cable one at a time|Use one verified monitor and a laptop stand
The driver for a museum piece|A legacy reader needs a driver no longer approved on new machines.|Document the supported replacement recommendation|Use the approved legacy workstation
The keyboard in a new country|The layout switched unexpectedly; familiar keys now enter different symbols.|Restore its approved regional layout|Use a loaner keyboard with matching keycaps
The backup with no timestamp|An important export exists but nobody can verify when it was made.|Compare its contents to the last signed inventory|Regenerate a verified export from the current system
The vanished desktop shortcut|The app is still installed. One team thinks it was uninstalled because the icon is gone.|Restore the trusted shortcut and verify it opens|Send users the approved app launcher route
The ticket assigned to Nobody|A routing rule sent two days of urgent tickets to a retired queue.|Audit the rule and reassign verified urgent tickets|Set a temporary staffed triage queue`],
["Onboarding","▣","Sol, People Ops",`The upside-down org chart|The orientation slides list the teams correctly but swap all the leads.|Verify reporting lines with the directory owner|Give attendees a corrected one-page handout
The empty welcome kit|A new hire's welcome box holds a power cable and someone else's mug.|Check the inventory and assemble a correct kit|Borrow an unopened kit with the coordinator's permission
The invite for last year|A hire opens the welcome message and lands in an expired orientation session.|Replace it with the current calendar link|Escort the hire to the session in progress
The desk with two names|Two hires have paperwork assigning them the same seat.|Check the confirmed allocation roster|Set one up at a fully equipped spare desk
The room that isn't accessible|The assigned onboarding room is downstairs behind a broken elevator.|Move the whole orientation to an accessible room|Set up an equivalent remote option with the organizer
The missing training captions|A required training video has no captions in the loaded player.|Find and verify the captioned version|Arrange an equivalent approved transcript
The wrong time zone welcome|Remote hires received different start times for the same session.|Check the source calendar and send correct local times|Offer a verified recording and a live follow-up
The expired paperwork link|The form returns an expired-link notice for the entire cohort.|Request fresh links from the form owner|Arrange an approved alternate completion workflow
The buddy on vacation|A new starter's assigned buddy is out of office for two weeks.|Confirm a temporary buddy with the team lead|Send a guided first-day checklist and staffed contact
The orientation group photo|Everyone got a photo calendar invite, but nobody knows whether it's optional.|Verify permission and consent with the organizer|Reschedule with clear opt-in language`],
["Incident desk","⚑","Dev, Shift Lead",`The dashboard that cries wolf|One obsolete monitor is paging every hour for a service that was intentionally retired.|Verify the retirement and mute the approved stale alert|Route the obsolete alert to a review queue
The status page from yesterday|The internal status page shows red even though the service was restored this morning.|Validate service recovery and post a timestamped update|Ask the incident lead to reconcile the record
The surge of duplicate tickets|A broken button created 86 identical incidents in one minute.|Group duplicates and keep a single verified incident|Pause that intake button and give users the official route
The blurry screenshot report|An alert is real, but the only screenshot is too blurry to read.|Collect exact text and the observed time|Ask the reporter to walk through the issue with you
The rollback with no owner|A change was reverted successfully, but nobody recorded how to repeat the rollback.|Check the approved change record and add the missing steps|Schedule a short handoff with the operator
The incident with three titles|Different teams describe the same event under three different names.|Reconcile timestamps and attach related tickets|Name a shared incident point of contact
The broken after-hours roster|The paging roster lists two names, both out this week.|Confirm coverage with the shift lead|Use the documented backup escalation channel
The duplicate maintenance windows|Two teams planned separate changes for the same narrow window.|Check dependencies and reschedule one with its owner|Hold both changes until ownership is aligned
The all-clear sent too early|The issue seems fixed from one desktop, but remote users still see errors.|Verify service from both locations before closing|Post a partial recovery update and keep the issue open
The next shift has no notes|Your replacement arrives to an empty handover document and several active issues.|Write the current state and next safe step for each|Conduct an oral handoff and request a written readback`]
];
export const bank=Object.freeze(desks.flatMap(([desk,icon,lead,rows],group)=>rows.split('\n').map((line,index)=>{
 const [title,brief,safe,bold]=line.split('|');
 return Object.freeze({id:`d${group+1}-${index+1}`,desk,icon,lead,title,brief,safe,bold,difficulty:10+((group*3+index*2)%5)});
})));
