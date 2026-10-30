import { test } from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  createTicket,
  changeTicket,
  toggleStation,
  decode,
} from "../src/lib/kitchen.ts";
const draft = {
  table: "21",
  guest: "Demo guest",
  items: "Roasted sea bass",
  quantity: 1,
  station: "Grill",
  priority: "Standard",
  allergy: "",
  note: "",
};
test("complete journey creates one event per transition and supports recall", () => {
  let s = createTicket(seed(1000), draft, 2000);
  const id = s.tickets[0].id;
  for (let i = 0; i < 4; i++) s = changeTicket(s, id, "advance", 3000 + i);
  assert.equal(s.tickets[0].stage, "Completed");
  assert.equal(s.tickets[0].completed, 3003);
  assert.equal(s.events.length, 6);
  assert.throws(() => changeTicket(s, id, "advance"));
  s = changeTicket(s, id, "recall", 4000);
  assert.equal(s.tickets[0].stage, "Ready");
  assert.equal(s.tickets[0].completed, undefined);
});
test("held tickets cannot advance or complete, and leave no false event", () => {
  for (const stage of ["Cooking", "Ready"]) {
    let s = seed(1000);
    const t = s.tickets.find((t) => t.stage === stage);
    s = changeTicket(s, t.id, "hold");
    const before = JSON.stringify(s);
    assert.throws(() => changeTicket(s, t.id, "advance"), /Release/);
    assert.equal(JSON.stringify(s), before);
    s = changeTicket(s, t.id, "hold");
    assert.doesNotThrow(() => changeTicket(s, t.id, "advance"));
  }
});
test("intake rejects whitespace, invalid quantities and paused stations", () => {
  const s = seed();
  assert.throws(() => createTicket(s, { ...draft, table: "  " }));
  assert.throws(() => createTicket(s, { ...draft, items: "  " }));
  for (const quantity of [0, -1, 1.5, 31, NaN])
    assert.throws(() => createTicket(s, { ...draft, quantity }));
  const paused = toggleStation(s, "Grill");
  assert.throws(() => createTicket(paused, draft), /available/);
  assert.doesNotThrow(() =>
    createTicket(toggleStation(paused, "Grill"), draft),
  );
});
test("serialization preserves changes and rejects incompatible schemas", () => {
  let s = createTicket(seed(), draft);
  s = changeTicket(s, s.tickets[0].id, "hold");
  assert.deepEqual(decode(JSON.stringify(s)), s);
  assert.throws(() => decode('{"version":1}'));
  assert.throws(() => decode("invalid"));
});
test("new tickets have distinct identifiers and timestamp-based promise", () => {
  const s = createTicket(createTicket(seed(1000), draft, 2000), draft, 2000);
  assert.notEqual(s.tickets[0].id, s.tickets[1].id);
  assert.equal(s.tickets[0].due, 1202000);
  assert.equal(s.tickets[0].created, 2000);
});
