import test from 'node:test';import assert from 'node:assert/strict';
import {deliverInquiry,messages} from '../server/mail.js';
const record={id:'12345678-1234-1234-1234-123456789012',name:'Example Guest',email:'guest@example.test',phone:'',apartment:'maslina',arrival:'2027-07-01',departure:'2027-07-05',adults:2,children:0,language:'hr',message:'Hello',delivery:{}};
const site={name:'Meleh',apartments:[{slug:'maslina',name:'Maslina'}]};
function fakeDb(value){let current=structuredClone(value);return {collection(){return {doc(){return {get:async()=>({data:()=>structuredClone(current)}),update:async patch=>{current={...current,...patch}}}}}},get value(){return current}}}
test('independent mail states prevent resending successful messages after a partial failure',async()=>{const db=fakeDb(record),calls=[];let failGuest=true;const fetcher=async(_url,options)=>{const payload=JSON.parse(options.body);calls.push({payload,key:options.headers['Idempotency-Key']});const ok=!(payload.to[0]===record.email&&failGuest);return {ok,json:async()=>({id:'provider-id'})}};process.env.MAIL_FROM='Meleh <host@example.test>';process.env.INQUIRY_TO='owner@example.test';let result=await deliverInquiry(db,record.id,site,fetcher);assert.equal(result.host.status,'sent');assert.equal(result.guest.status,'failed');failGuest=false;result=await deliverInquiry(db,record.id,site,fetcher);assert.equal(calls.length,3);assert.equal(result.guest.status,'sent');assert.equal(calls[1].key,calls[2].key);assert.ok(!calls[2].payload.text.includes('Hello'));await deliverInquiry(db,record.id,site,fetcher);assert.equal(calls.length,3)});
test('guest acknowledgement is explicitly not a booking confirmation',()=>{assert.match(messages(record,site).guest.text,/nije potvrda rezervacije/)});

test('email replies reach the guest for host notices and the existing owner inbox for guest acknowledgements',()=>{
 const previous=process.env.INQUIRY_TO;
 try{process.env.INQUIRY_TO='owner@example.test';const payloads=messages(record,site);assert.equal(payloads.host.reply_to,record.email);assert.equal(payloads.guest.reply_to,'owner@example.test');assert.deepEqual(payloads.host.to,['owner@example.test']);assert.deepEqual(payloads.guest.to,[record.email]);}
 finally{if(previous===undefined)delete process.env.INQUIRY_TO;else process.env.INQUIRY_TO=previous;}
});
