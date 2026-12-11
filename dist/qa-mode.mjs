// This phrase reveals local test tools. It grants no access or privileges.
export const acceptsDeskCode=value=>typeof value==='string'&&value.trim().replace(/\s+/g,' ').toUpperCase()==='DEV DESK 37';
export const libraryTicketHash=(id,mode)=>id?'#tickets/'+encodeURIComponent((mode==='trial'?'interview-':'')+id):'';
export function qaReport(run,phase,ticketId,forcedFace){
 const last=run.entries.at(-1);
 return [
  'No Experience Preferred / QA',
  'Ticket: '+(ticketId??'none'),
  'View: '+(phase==='ticket'&&run.entries.length>=run.deck.length||run.ended&&phase!=='result'?'review':phase),
  'Mode: '+run.config.mode,
  'Rules: '+run.config.rules,
  'Seed: '+run.seed,
  'Attempted: '+run.entries.length+'/'+run.deck.length,
  'Probation warnings: '+(run.strikes??0),
  'Last roll: '+(last?.face??'none'),
  'Next roll: '+(forcedFace??'normal')
 ].join('\n');
}
