export const stages = ["Queued", "Cooking", "Plating", "Ready"] as const;
export const stations = ["Grill", "Sauté", "Cold kitchen", "Pastry"] as const;
export type Stage = (typeof stages)[number] | "Completed";
export type Station = (typeof stations)[number];
export type Ticket = {
  id: string;
  table: string;
  guest: string;
  items: string;
  quantity: number;
  station: Station;
  stage: Stage;
  priority: "Standard" | "Rush" | "VIP";
  allergy: string;
  note: string;
  held: boolean;
  created: number;
  due: number;
  completed?: number;
};
export type Kitchen = {
  version: 2;
  revision: number;
  tickets: Ticket[];
  paused: Station[];
  prep: string[];
  stock: Record<string, number>;
  events: { id: string; text: string; at: number }[];
};
export type Draft = Pick<
  Ticket,
  | "table"
  | "guest"
  | "items"
  | "quantity"
  | "station"
  | "priority"
  | "allergy"
  | "note"
>;
export const supplies = [
  { name: "Ribeye portions", station: "Grill", par: 12, unit: "portions" },
  { name: "Wild mushrooms", station: "Sauté", par: 10, unit: "kg" },
  { name: "Burrata", station: "Cold kitchen", par: 8, unit: "portions" },
  { name: "Chocolate base", station: "Pastry", par: 10, unit: "portions" },
];
export const prepTasks = [
  {
    id: "stock",
    title: "Finish the mushroom stock",
    station: "Sauté",
    detail: "Strain, season and hold at the pass.",
  },
  {
    id: "herbs",
    title: "Pick herbs for evening service",
    station: "Cold kitchen",
    detail: "Chervil, dill and micro basil. Four trays.",
  },
  {
    id: "beef",
    title: "Portion the dry-aged ribeye",
    station: "Grill",
    detail: "Twelve portions. Label and chill.",
  },
  {
    id: "souffle",
    title: "Prepare chocolate soufflé base",
    station: "Pastry",
    detail: "Ten ramekins, buttered and sugared.",
  },
];
export function seed(now = Date.now()): Kitchen {
  const rows: [
    string,
    string,
    string,
    Station,
    Stage,
    Ticket["priority"],
    number,
    string,
  ][] = [
    [
      "12",
      "Avery Chen",
      "Dry-aged ribeye · Charred broccolini",
      "Grill",
      "Cooking",
      "VIP",
      18,
      "Tree nuts",
    ],
    [
      "04",
      "Priya Shah",
      "Wild mushroom risotto · Seared scallops",
      "Sauté",
      "Queued",
      "Rush",
      4,
      "",
    ],
    [
      "08",
      "Sofia Garcia",
      "Lemon chicken · Pommes purée",
      "Sauté",
      "Cooking",
      "Standard",
      13,
      "Shellfish",
    ],
    [
      "07",
      "Noah Williams",
      "Harvest salad · Burrata",
      "Cold kitchen",
      "Plating",
      "Standard",
      11,
      "",
    ],
    [
      "19",
      "Marcus Lee",
      "Chocolate soufflé · Espresso",
      "Pastry",
      "Ready",
      "Standard",
      7,
      "",
    ],
    [
      "15",
      "Mina Patel",
      "Tuna crudo · Citrus salad",
      "Cold kitchen",
      "Plating",
      "VIP",
      16,
      "",
    ],
    [
      "03",
      "Urban Eats",
      "Smash burger · Sea salt fries",
      "Grill",
      "Queued",
      "Rush",
      2,
      "",
    ],
  ];
  return {
    version: 2,
    revision: 0,
    tickets: rows.map((r, i) => ({
      id: `KF-${1048 + i}`,
      table: r[0],
      guest: r[1],
      items: r[2],
      station: r[3],
      stage: r[4],
      priority: r[5],
      created: now - r[6] * 60000,
      due: now + (i === 0 ? 2 : 8 + i) * 60000,
      allergy: r[7],
      quantity: 2,
      note: i === 0 ? "Anniversary table. Sauce on the side." : "",
      held: false,
    })),
    paused: [],
    prep: ["souffle"],
    stock: {
      "Ribeye portions": 7,
      "Wild mushrooms": 9,
      Burrata: 4,
      "Chocolate base": 11,
    },
    events: [
      {
        id: "start",
        text: "Dinner service opened. Your kitchen is ready.",
        at: now,
      },
    ],
  };
}
function log(s: Kitchen, text: string, now: number): Kitchen {
  return {
    ...s,
    revision: s.revision + 1,
    events: [{ id: crypto.randomUUID(), text, at: now }, ...s.events].slice(
      0,
      100,
    ),
  };
}
export function changeTicket(
  s: Kitchen,
  id: string,
  action: "advance" | "hold" | "recall" | "priority",
  now = Date.now(),
): Kitchen {
  const t = s.tickets.find((t) => t.id === id);
  if (!t) throw Error("This ticket no longer exists.");
  let next = { ...t },
    text = "";
  if (action === "hold") {
    if (t.stage === "Completed")
      throw Error("Recall this ticket before placing it on hold.");
    next.held = !t.held;
    text = next.held ? "placed on hold" : "released from hold";
  }
  if (action === "advance") {
    if (t.held) throw Error("Release the hold before advancing this ticket.");
    if (t.stage === "Completed")
      throw Error("This ticket is already completed.");
    const i = stages.indexOf(t.stage);
    next.stage = i === 3 ? "Completed" : stages[i + 1];
    if (next.stage === "Completed") next.completed = now;
    text = `moved to ${next.stage.toLowerCase()}`;
  }
  if (action === "recall") {
    if (t.stage !== "Completed")
      throw Error("Only completed tickets can be recalled.");
    next = { ...t, stage: "Ready", completed: undefined, held: false };
    text = "recalled to the pass";
  }
  if (action === "priority") {
    next.priority =
      t.priority === "Standard"
        ? "Rush"
        : t.priority === "Rush"
          ? "VIP"
          : "Standard";
    text = `marked ${next.priority}`;
  }
  return log(
    { ...s, tickets: s.tickets.map((x) => (x.id === id ? next : x)) },
    `${id} ${text}.`,
    now,
  );
}
export function createTicket(
  s: Kitchen,
  draft: Draft,
  now = Date.now(),
): Kitchen {
  if (!draft.table.trim() || !draft.items.trim())
    throw Error("Add a table or pickup reference and at least one dish.");
  if (
    draft.table.length > 40 ||
    draft.items.length > 240 ||
    draft.note.length > 500 ||
    draft.guest.length > 100 ||
    draft.allergy.length > 120
  )
    throw Error("Please shorten the ticket details.");
  if (
    !Number.isInteger(draft.quantity) ||
    draft.quantity < 1 ||
    draft.quantity > 30
  )
    throw Error("Quantity must be between 1 and 30.");
  if (!stations.includes(draft.station) || s.paused.includes(draft.station))
    throw Error("Choose an available station.");
  if (!["Standard", "Rush", "VIP"].includes(draft.priority))
    throw Error("Choose a valid priority.");
  const id = `KF-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const ticket: Ticket = {
    ...draft,
    table: draft.table.trim(),
    items: draft.items.trim(),
    guest: draft.guest.trim(),
    id,
    stage: "Queued",
    held: false,
    created: now,
    due: now + 20 * 60000,
  };
  return log(
    { ...s, tickets: [ticket, ...s.tickets] },
    `${id} opened for ${ticket.table}.`,
    now,
  );
}
export function toggleStation(
  s: Kitchen,
  station: Station,
  now = Date.now(),
): Kitchen {
  const paused = s.paused.includes(station);
  return log(
    {
      ...s,
      paused: paused
        ? s.paused.filter((x) => x !== station)
        : [...s.paused, station],
    },
    `${station} ${paused ? "is accepting tickets" : "paused new tickets"}.`,
    now,
  );
}
export function togglePrep(s: Kitchen, id: string, now = Date.now()): Kitchen {
  const done = s.prep.includes(id);
  return log(
    { ...s, prep: done ? s.prep.filter((x) => x !== id) : [...s.prep, id] },
    `${prepTasks.find((x) => x.id === id)?.title} ${done ? "reopened" : "completed"}.`,
    now,
  );
}
export function restock(s: Kitchen, name: string, now = Date.now()): Kitchen {
  const item = supplies.find((x) => x.name === name);
  if (!item) throw Error("Unknown ingredient.");
  return log(
    { ...s, stock: { ...s.stock, [name]: (s.stock[name] ?? 0) + 5 } },
    `Received 5 ${item.unit} of ${name.toLowerCase()}.`,
    now,
  );
}
export function decode(raw: string): Kitchen {
  const s = JSON.parse(raw);
  if (
    s.version !== 2 ||
    !Number.isInteger(s.revision) ||
    !Array.isArray(s.tickets) ||
    !Array.isArray(s.events) ||
    !Array.isArray(s.paused) ||
    !Array.isArray(s.prep) ||
    typeof s.stock !== "object" ||
    !s.stock
  )
    throw Error("Unsupported saved workspace.");
  for (const t of s.tickets) {
    if (
      typeof t.id !== "string" ||
      typeof t.table !== "string" ||
      typeof t.items !== "string" ||
      !stations.includes(t.station) ||
      ![...stages, "Completed"].includes(t.stage) ||
      !Number.isFinite(t.created) ||
      !Number.isFinite(t.due)
    )
      throw Error("Invalid saved ticket.");
  }
  return s;
}
