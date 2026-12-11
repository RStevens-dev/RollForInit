import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptsDeskCode,libraryTicketHash,qaReport} from '../dist/qa-mode.mjs';
import {tickets} from '../dist/content-library/data.mjs';

test('the local QA phrase tolerates case and keyboard whitespace but rejects other codes',()=>{
 for(const value of ['DEV DESK 37',' dev  desk\t37  '])assert.equal(acceptsDeskCode(value),true);
 for(const value of ['',null,'DEV DESK 3','DEV DESK 37 EXTRA'])assert.equal(acceptsDeskCode(value),false);
});
test('every ticket deep-link matches its Content Library record, including trial variants',()=>{
 for(const row of tickets)assert.equal(libraryTicketHash(row.card.id,row.mode),'#tickets/'+encodeURIComponent(row.id));
 assert.equal(libraryTicketHash(null,'full'),'');
});
test('diagnostics explain the sandbox state without including player data or a shareable result',()=>{
 const run={seed:'123456789ABC',config:{mode:'full',rules:5,intro:'PRIVATE CALLBACK'},deck:['one','two'],entries:[{id:'one',face:4}],strikes:1};
 const report=qaReport(run,'ticket','two',20);
 for(const value of ['Ticket: two','Mode: full','Attempted: 1/2','Last roll: 4','Next roll: 20','Probation warnings: 1'])assert.ok(report.includes(value));
 assert.doesNotMatch(report,/PRIVATE CALLBACK|https:/);
 assert.match(qaReport({...run,ended:true},'ticket','one',null),/View: review/);
});
