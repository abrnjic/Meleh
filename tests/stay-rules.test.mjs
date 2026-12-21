import test from 'node:test';
import assert from 'node:assert/strict';
import defaults from '../server/default-site.json' with {type:'json'};
import {clone} from '../dist/model.js';
import {readSiteData} from '../server/destination.js';
import {publicSiteRecord} from '../server/site-record.js';
import {stayRulesRevision} from '../server/stay-rules.js';
import {memoryDb} from './memory-db.mjs';

test('confirmed minimum stays and bed layouts migrate once while rates and unpublished edits survive',async()=>{
 const data=clone(defaults),a=data.apartments.find(a=>a.slug==='a-4');
 a.guests='4';a.minNights=1;a.seasons[0].minNights=1;a.seasons[0].nightly=123;
 a.description.hr='Na raspolaganju su 4 osnovna ležaja. Posebna napomena domaćina.';
 a.description.en='4 standard beds. Host note.';a.description.de='4 reguläre Schlafplätze. Hinweis.';a.description.cs='4 základní lůžka. Poznámka.';
 const record=publicSiteRecord(data,50);delete record.stayRulesRevision;
 const draft=clone(data);draft.aboutText.hr='Unpublished host edit';
 const db=memoryDb({'site/public':record,'site/cmsDraft':{data:draft,revision:90,baseRevision:50,trash:[{id:'keep'}]},'site/calendar':{bookings:[{id:'keep'}]},'inquiries/keep':{status:'new'}});
 const result=await readSiteData(db,defaults),unit=result.data.apartments.find(a=>a.slug==='a-4');
 assert.equal(result.stayRulesRevision,stayRulesRevision);assert.equal(result.revision,51);
 for(const a of result.data.apartments){assert.equal(a.minNights,7);assert.ok(a.seasons.every(s=>s.minNights===7));}
 assert.equal(unit.guests,'2 + 2');assert.equal(unit.seasons[0].nightly,123);
 assert.equal(unit.description.hr,'Na raspolaganju su 2 osnovna ležaja i 2 dodatna ležaja. Posebna napomena domaćina.');
 assert.match(unit.description.en,/2 standard beds plus 2 extra beds/);assert.match(unit.description.de,/2 reguläre Schlafplätze sowie 2 Zusatzbetten/);assert.match(unit.description.cs,/2 základní lůžka a 2 přistýlky/);
 const savedDraft=db.data.get('site/cmsDraft');assert.equal(savedDraft.data.aboutText.hr,'Unpublished host edit');assert.equal(savedDraft.baseRevision,51);assert.equal(savedDraft.revision,91);assert.deepEqual(savedDraft.trash,[{id:'keep'}]);
 assert.deepEqual(db.data.get('site/calendar'),{bookings:[{id:'keep'}]});assert.deepEqual(db.data.get('inquiries/keep'),{status:'new'});
 assert.equal((await readSiteData(db,defaults)).revision,51);
 const edited=clone(result.data);edited.apartments[0].minNights=10;db.data.set('site/public',publicSiteRecord(edited,52));
 assert.equal((await readSiteData(db,defaults)).data.apartments[0].minNights,10);
});
