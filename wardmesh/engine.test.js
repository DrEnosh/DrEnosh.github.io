const test=require('node:test'),assert=require('node:assert/strict');const {score}=require('./engine');
const team=[{name:"A",skill:4,load:5,continuity:.9},{name:"B",skill:3,load:3,continuity:.8},{name:"C",skill:2,load:2,continuity:.7},{name:"D",skill:2,load:2,continuity:.6}];
test("enumerates every one-to-one assignment",()=>{const r=score(team);assert.equal(r.alternatives,24);assert.equal(new Set(r.ranked.map(x=>x.assignment.join(""))).size,24);});
test("prefers lower objective and returns a distinct runner-up",()=>{const r=score(team);assert.ok(r.best.total<=r.runnerUp.total);assert.notDeepEqual(r.best.assignment,r.runnerUp.assignment);});
test("weights change the objective transparently",()=>{const a=score(team,[1,1,1]),b=score(team,[5,.2,.1]);assert.notEqual(a.best.total,b.best.total);});
test("rejects malformed staff inputs",()=>{assert.throws(()=>score(team.slice(1)),TypeError);assert.throws(()=>score(team.map(x=>({...x,load:NaN}))),TypeError);});
