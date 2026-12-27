const assert=require('node:assert/strict'),P=require('./progression-validator.js');
const req={},temples={},actions=[];
for(const b of P.books){req[b]=['done:'+b];temples[b]={verified:true};actions.push({id:b,verified:true,grants:['done:'+b],requires:['start']});}
const model={initial:['start'],actions},ok=P.assess(model,{bookRequirements:req,temples,shrine:{verified:true},finalVerified:true});assert.ok(ok.allIndependent&&ok.finale);
const blocked=structuredClone(model);blocked.actions[0].requires=['seal:Handwerksbuch'];const cross=P.assess(blocked,{bookRequirements:req,temples,shrine:{verified:true},finalVerified:true});assert.equal(cross.independent[0].complete,false);assert.equal(cross.finale,false);
const absent=P.assess(model,{bookRequirements:{},temples,shrine:{verified:true},finalVerified:true});assert.equal(absent.jointSeals.length,0);assert.equal(absent.finale,false);
const cyc=P.solve({actions:[{id:'a',verified:true,requires:['b'],grants:['a']},{id:'b',verified:true,requires:['a'],grants:['b']},{id:'fake',verified:false,grants:['c']}]});assert.equal(cyc.flags.size,0);assert.equal(cyc.diagnostics.length,3);
const alternatives=P.solve({initial:['purchased'],actions:[{id:'produce',verified:true,requiresAny:[['harvested'],['purchased']],grants:['item']}]});assert.ok(alternatives.flags.has('item'));assert.ok(!alternatives.flags.has('harvested'));
assert.throws(()=>P.solve({actions:[{id:'duplicate',grants:['a']},{id:'duplicate',grants:['b']}]}));
console.log('PASS five independent paths, cross-seal cycle rejected, missing catalogs never pass, alternative ingredient sourcing, unverified actions rejected');
