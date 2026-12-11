import {countsFor} from './desk-unlocks.mjs';

export const visitorBadgeKey='roll-for-init.visitor-badge.v1';
export const badgeTicketLimit=15;
export const returnStory='Jules catches you coming back from lunch wearing your Visitor Badge. “Visitors are supposed to leave once,” she says. “You’ve left for lunch three times.” She takes the badge, hands you a very official receipt, and asks if you brought her fries.';

export function isInterview(run){
 return run?.config?.mode==='trial'&&run.config.trialReplay!==true;
}

export function awardVisitorBadge(badge,run,{testing=false}={}){
 if(badge||testing||!isInterview(run)||run.deck.length!==1||run.entries.length!==1)return badge;
 return {tickets:[]};
}

export function retireTrialOffer(save){
 return save?.run?.config?.mode==='trial'&&save.run.entries.length===1&&save.phase!=='result';
}

export function badgeState(raw){
 if(!raw||typeof raw!=='object'||!Array.isArray(raw.tickets))return null;
 return {tickets:[...new Set(raw.tickets.filter(id=>typeof id==='string'&&/^[0-9a-f]{12}:[1-9][0-9]?$/i.test(id)))].slice(0,badgeTicketLimit)};
}
export function readVisitorBadge(storage,trialSave){
 let badge=null;
 try{badge=badgeState(JSON.parse(storage.getItem(visitorBadgeKey)));}catch{}
 return awardVisitorBadge(badge,trialSave?.run);
}

const rollId=run=>run.seed+':'+run.entries.length;
export const badgeReturned=badge=>badge?.tickets.length===badgeTicketLimit;

export function recordBadgeRoll(badge,run,{testing=false}={}){
 if(!badge||badgeReturned(badge)||testing||!countsFor(run)||!run.entries.length)return badge;
 const id=rollId(run);
 return badge.tickets.includes(id)?badge:{tickets:[...badge.tickets,id]};
}

export function badgeReturnMatches(badge,run,{testing=false}={}){
 return !testing&&countsFor(run)&&badgeReturned(badge)&&badge.tickets.at(-1)===rollId(run);
}
