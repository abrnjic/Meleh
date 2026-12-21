import test from 'node:test';
import assert from 'node:assert/strict';
import {bedCapacity} from '../dist/apartment-copy.js';

test('bed capacity follows saved bed configuration and language-specific plurals',()=>{
 assert.equal(bedCapacity({guests:'2+2'}),'Kapacitet: 2 osnovna ležaja + 2 dodatna ležaja.');
 assert.equal(bedCapacity({guests:'2 + 1'}),'Kapacitet: 2 osnovna ležaja + 1 dodatni ležaj.');
 assert.equal(bedCapacity({guests:'4'}),'Kapacitet: 4 osnovna ležaja.');
 assert.equal(bedCapacity({guests:'12+11'}),'Kapacitet: 12 osnovnih ležajeva + 11 dodatnih ležajeva.');
 assert.equal(bedCapacity({guests:'2+2'},'en'),'Capacity: 2 standard beds + 2 extra beds.');
 assert.equal(bedCapacity({guests:'2+2'},'de'),'Kapazität: 2 reguläre Schlafplätze + 2 Zusatzbetten.');
 assert.equal(bedCapacity({guests:'2+2'},'cs'),'Kapacita: 2 základní lůžka + 2 přistýlky.');
});
