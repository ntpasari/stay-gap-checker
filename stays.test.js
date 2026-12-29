const test = require("node:test");
const assert = require("node:assert/strict");
const {check} = require("./stays.js");
const d = n => "2027-01-" + String(n).padStart(2,"0");
const stay = (a,b,name) => ({arrival:d(a), departure:d(b), name});
const trip = (...stays) => check(d(1), d(10), stays);

test("same-day change of hotels is seamless", () => {
  const r = trip(stay(4,10),stay(1,4));
  assert.deepEqual([r.total,r.gap,r.overlap], [9,0,0]);
  assert.deepEqual(r.periods.map(p=>p.nights), [3,6]);
});
test("gaps before, between and after bookings", () => {
  const r = trip(stay(2,4),stay(6,9));
  assert.equal(r.gap, 4);
  assert.deepEqual(r.periods.filter(p=>p.status==="gap").map(p=>p.start), [d(1),d(4),d(9)]);
});
test("triple overlaps count each affected night once", () => {
  const r = trip(stay(1,10,"A"),stay(2,6,"B"),stay(4,8,"C"));
  assert.equal(r.overlap,6);
  assert.deepEqual(r.periods[2].stays,["A","B","C"]);
});
test("identical labels still count as separate bookings", () => {
  assert.equal(trip(stay(1,10,"A"),stay(1,10,"A")).overlap,9);
});
test("empty itinerary", () => assert.equal(trip().gap,9));
test("leap day", () => assert.equal(check("2028-02-28","2028-03-01",[]).total,2));
test("invalid dates", () => {
  for (const value of ["2027-02-29","2027-04-31","", "2027-1-1",null]) {
    assert.throws(()=>check(value,"2028-01-01",[]));
  }
});
test("invalid stays", () => {
  assert.throws(()=>trip(stay(1,11)),/outside/);
  assert.throws(()=>trip(stay(2,2)),/after/);
  assert.throws(()=>trip(stay(8,2)),/after/);
});
test("daylight saving and year boundaries", () => {
  assert.equal(check("2027-03-13","2027-03-16",[]).total,3);
  assert.equal(check("2026-12-31","2027-01-01",[]).total,1);
});
test("all pairs of stays in a nine-night trip match a nightly count", () => {
  const ranges = [];
  for(let a=1; a<10; a++) for(let b=a+1; b<=10; b++) ranges.push([a,b]);
  for (const x of ranges) for (const y of ranges) {
    const r = trip(stay(...x),stay(...y));
    const counts = Array.from({length:9}, (_,i)=>[x,y].filter(([a,b])=>a<=i+1 && i+1<b).length);
    assert.equal(r.gap,counts.filter(n=>!n).length);
    assert.equal(r.overlap,counts.filter(n=>n>1).length);
    assert.equal(r.periods.reduce((n,p)=>n+p.nights,0),9);
  }
});
