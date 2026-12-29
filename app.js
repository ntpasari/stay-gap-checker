"use strict";
const byId = id => document.getElementById(id);
const stays = byId("stays"), result = byId("result");
const first = byId("first"), last = byId("last");
const nights = n => n + (n === 1 ? " night" : " nights");
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
});
const show = date => dateFormat.format(new Date(date + "T00:00:00Z"));
function element(tag, value, style = "") {
  const el = document.createElement(tag);
  el.textContent = value;
  el.className = style;
  return el;
}

function render() {
  result.replaceChildren();
  byId("print").disabled = true;
  const bookings = Array.from(stays.children, (row, index) => {
    row.querySelector("legend").textContent = "Stay " + (index + 1);
    const [name, arrival, departure] = row.querySelectorAll("input");
    return {name: name.value, arrival: arrival.value, departure: departure.value};
  });
  if (!first.value || !last.value) {
    result.append(element("p","Enter your trip dates or load the example to see a breakdown."));
    return;
  }
  const incomplete = bookings.findIndex(b => !b.arrival || !b.departure);
  if (incomplete !== -1) {
    result.append(element("p","Fill in both dates for stay " + (incomplete + 1) + " or remove it."));
    return;
  }
  let report;
  try {
    report = StayCheck.check(first.value, last.value, bookings);
  } catch (error) {
    result.append(element("p",error.message,"warning"));
    return;
  }
  byId("print").disabled = false;
  const {total, gap, overlap, periods} = report;
  result.append(element("h3",gap + overlap ? nights(gap + overlap) + " to review" : "All nights covered"));
  result.append(element("p",nights(total) + " total · " + gap + " missing · " + overlap + " overlapping"));
  const labels = {gap: "No stay", overlap: "Overlap", covered: "Covered"};
  for (const p of periods) {
    const block = element("div","", "period " + p.status);
    block.append(element("strong",labels[p.status] + " · " + nights(p.nights)));
    block.append(element("div",show(p.start) + " – " + show(p.end)));
    if (p.stays.length) block.append(element("div",p.stays.join(" + "),"names"));
    result.append(block);
  }
}

function add(name = "", arrival = "", departure = "") {
  const row = byId("row").content.firstElementChild.cloneNode(true);
  const fields = row.querySelectorAll("input");
  [name,arrival,departure].forEach((value,i) => { fields[i].value = value; });
  row.querySelector("button").onclick = () => {
    row.remove();
    render();
    byId("add").focus();
  };
  stays.append(row);
  return fields[0];
}

function reset(example) {
  stays.replaceChildren();
  first.value = example ? "2027-04-10" : "";
  last.value = example ? "2027-04-17" : "";
  if (example) {
    add("Lisbon","2027-04-10","2027-04-13");
    add("Coimbra","2027-04-14","2027-04-16");
    add("Porto","2027-04-15","2027-04-17");
  } else add();
  render();
}

function replace(example) {
  const dirty = [...document.querySelectorAll("input")].some(input => input.value);
  if (!dirty || window.confirm("Replace all current entries?")) reset(example);
}
byId("add").onclick = () => { add().focus(); render(); };
byId("example").onclick = () => replace(true);
byId("clear").onclick = () => replace(false);
byId("print").onclick = () => window.print();
document.addEventListener("input",render);
reset(false);
