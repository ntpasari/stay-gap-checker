/* Civil dates only. Using UTC here avoids daylight-saving shifts at midnight. */
"use strict";
const StayCheck = (() => {
  const DAY = 86400000;

  function parse(date) {
    if (typeof date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(date) || date.startsWith("0000")) {
      throw new Error("Enter all dates using a four-digit year.");
    }
    const time = Date.parse(date + "T00:00:00Z");
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date) {
      throw new Error("Invalid calendar date: " + date);
    }
    return time / DAY;
  }

  function range(start, end, label) {
    const a = parse(start), b = parse(end);
    if (a >= b) throw new Error(label + " must end after it starts.");
    return [a, b];
  }

  // A checkout is exclusive. Count distinct nights even with triple bookings.
  function check(start, end, bookings) {
    const [first, last] = range(start, end, "Trip");
    const events = new Map([[first, []], [last, []]]);
    function add(day, change) {
      if (!events.has(day)) events.set(day, []);
      events.get(day).push(change);
    }
    bookings.forEach(({name, arrival, departure}, i) => {
      const label = (name || "").trim() || "Stay " + (i + 1);
      const [a, b] = range(arrival, departure, label);
      if (a < first || b > last) throw new Error(label + " falls outside the trip. Check the dates.");
      add(a, {id: i, label});
      add(b, {id: i});
    });

    const active = new Map(), periods = [];
    const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
    let previous = first, gap = 0, overlap = 0;
    for (const day of [...events.keys()].sort((a, b) => a - b)) {
      const nights = day - previous;
      if (nights) {
        const status = active.size === 0 ? "gap" : active.size === 1 ? "covered" : "overlap";
        if (status === "gap") gap += nights;
        if (status === "overlap") overlap += nights;
        periods.push({start: iso(previous), end: iso(day), nights, status, stays: [...active.values()]});
      }
      for (const {id, label} of events.get(day)) {
        if (label === undefined) active.delete(id);
        else active.set(id, label);
      }
      previous = day;
    }
    return {total: last - first, gap, overlap, periods};
  }
  return {check};
})();
if (typeof module !== "undefined") module.exports = StayCheck;
