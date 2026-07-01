"use client";

import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarClock,
  CheckCircle2,
  ChefHat,
  Clock3,
  Flame,
  Gauge,
  HandPlatter,
  LayoutDashboard,
  ListChecks,
  Minus,
  MoreHorizontal,
  PackageCheck,
  PackagePlus,
  PanelRightOpen,
  Plus,
  Power,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  TimerReset,
  Truck,
  UsersRound,
  Utensils,
  Warehouse,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

type View = "Command" | "Intake" | "Prep" | "Inventory" | "Insights" | "Crew";
type OrderStatus = "New" | "Fire" | "Plating" | "Ready";
type Priority = "Normal" | "Rush" | "VIP";
type StationName = "Grill" | "Saute" | "Garde Manger" | "Pastry";

type KitchenOrder = {
  id: string;
  table: string;
  guest: string;
  channel: "Dining room" | "Patio" | "Pickup" | "Delivery";
  station: StationName;
  chef: string;
  status: OrderStatus;
  priority: Priority;
  elapsed: number;
  promised: string;
  course: string;
  notes: string;
  allergy?: string;
  held?: boolean;
  items: Array<{ name: string; qty: number; modifier?: string }>;
};

type PrepTask = {
  id: string;
  title: string;
  station: StationName;
  detail: string;
  eta: string;
  done: boolean;
};

type InventoryItem = {
  name: string;
  station: StationName;
  qty: number;
  par: number;
  unit: string;
  supplier: string;
};

type StationState = {
  name: StationName;
  chef: string;
  load: number;
  temp: string;
  accent: string;
  open: boolean;
};

const statusOrder: OrderStatus[] = ["New", "Fire", "Plating", "Ready"];
const stationOptions: Array<"All stations" | StationName> = ["All stations", "Grill", "Saute", "Garde Manger", "Pastry"];
const priorityOptions: Array<"All priority" | Priority> = ["All priority", "Normal", "Rush", "VIP"];

const chefByStation: Record<StationName, string> = {
  Grill: "Mateo",
  Saute: "Nora",
  "Garde Manger": "Elena",
  Pastry: "Simone",
};

const initialOrders: KitchenOrder[] = [
  {
    id: "KF-1048",
    table: "Table 12",
    guest: "Avery Chen",
    channel: "Dining room",
    station: "Grill",
    chef: "Mateo",
    status: "Fire",
    priority: "VIP",
    elapsed: 18,
    promised: "07:42 PM",
    course: "Mains",
    allergy: "Tree nut",
    notes: "Anniversary table. Fire steak last, sauce on side.",
    items: [
      { qty: 2, name: "Ribeye", modifier: "medium rare" },
      { qty: 1, name: "Charred broccolini" },
      { qty: 1, name: "Truffle jus", modifier: "side" },
    ],
  },
  {
    id: "KF-1049",
    table: "Table 4",
    guest: "Priya Shah",
    channel: "Patio",
    station: "Saute",
    chef: "Nora",
    status: "New",
    priority: "Rush",
    elapsed: 4,
    promised: "07:33 PM",
    course: "Mains",
    notes: "Guest is pacing to theater reservation.",
    items: [
      { qty: 1, name: "Wild mushroom risotto", modifier: "no parmesan" },
      { qty: 1, name: "Seared scallops" },
    ],
  },
  {
    id: "KF-1050",
    table: "Pickup 7",
    guest: "Noah Williams",
    channel: "Pickup",
    station: "Garde Manger",
    chef: "Elena",
    status: "Plating",
    priority: "Normal",
    elapsed: 11,
    promised: "07:29 PM",
    course: "Cold",
    notes: "Package dressing separately.",
    items: [
      { qty: 2, name: "Harvest salad" },
      { qty: 1, name: "Burrata", modifier: "extra basil" },
    ],
  },
  {
    id: "KF-1051",
    table: "Table 19",
    guest: "Marcus Lee",
    channel: "Dining room",
    station: "Pastry",
    chef: "Simone",
    status: "Ready",
    priority: "Normal",
    elapsed: 7,
    promised: "07:25 PM",
    course: "Dessert",
    notes: "Hold candle until runner arrives.",
    items: [
      { qty: 1, name: "Chocolate souffle" },
      { qty: 2, name: "Espresso" },
    ],
  },
  {
    id: "KF-1052",
    table: "Delivery 3",
    guest: "UrbanEats",
    channel: "Delivery",
    station: "Grill",
    chef: "Mateo",
    status: "New",
    priority: "Rush",
    elapsed: 2,
    promised: "07:37 PM",
    course: "Mains",
    notes: "Courier arriving early.",
    items: [
      { qty: 1, name: "Smash burger", modifier: "no onion" },
      { qty: 1, name: "Sea salt fries" },
    ],
  },
  {
    id: "KF-1053",
    table: "Table 8",
    guest: "Sofia Garcia",
    channel: "Dining room",
    station: "Saute",
    chef: "Nora",
    status: "Fire",
    priority: "Normal",
    elapsed: 13,
    promised: "07:39 PM",
    course: "Mains",
    allergy: "Shellfish",
    notes: "Confirm separate pan before plate.",
    items: [
      { qty: 1, name: "Lemon chicken" },
      { qty: 1, name: "Pommes puree" },
      { qty: 1, name: "Seasonal greens" },
    ],
  },
  {
    id: "KF-1054",
    table: "Table 15",
    guest: "Mina Patel",
    channel: "Dining room",
    station: "Garde Manger",
    chef: "Elena",
    status: "Plating",
    priority: "VIP",
    elapsed: 16,
    promised: "07:31 PM",
    course: "Starters",
    notes: "Send with sommelier pairing.",
    items: [
      { qty: 2, name: "Tuna crudo" },
      { qty: 1, name: "Citrus salad" },
    ],
  },
];

const initialStations: StationState[] = [
  { name: "Grill", chef: "Mateo", load: 82, temp: "Hot", accent: "from-orange-400 to-red-500", open: true },
  { name: "Saute", chef: "Nora", load: 68, temp: "Balanced", accent: "from-emerald-300 to-cyan-400", open: true },
  { name: "Garde Manger", chef: "Elena", load: 54, temp: "Calm", accent: "from-sky-300 to-indigo-400", open: true },
  { name: "Pastry", chef: "Simone", load: 41, temp: "Clear", accent: "from-fuchsia-300 to-rose-400", open: true },
];

const crew = [
  { name: "Mateo", role: "Grill lead", state: "Firing mains", score: 96 },
  { name: "Nora", role: "Saute", state: "Two pans active", score: 91 },
  { name: "Elena", role: "Cold station", state: "Plating starters", score: 88 },
  { name: "Simone", role: "Pastry", state: "Dessert pass", score: 94 },
];

const initialPrepTasks: PrepTask[] = [
  { id: "prep-1", title: "Sauce reset", station: "Saute", detail: "Top mushroom stock and mount two pans.", eta: "7 min", done: false },
  { id: "prep-2", title: "VIP amuse", station: "Garde Manger", detail: "Send citrus crudo bite for table 15.", eta: "4 min", done: false },
  { id: "prep-3", title: "Dessert fire", station: "Pastry", detail: "Start souffle for table 19 when runner clears mains.", eta: "11 min", done: true },
  { id: "prep-4", title: "Protein pull", station: "Grill", detail: "Bring two ribeyes to pass temperature.", eta: "5 min", done: false },
];

const initialInventory: InventoryItem[] = [
  { name: "Ribeye portions", station: "Grill", qty: 7, par: 12, unit: "cuts", supplier: "Prime House" },
  { name: "Sea scallops", station: "Saute", qty: 9, par: 10, unit: "orders", supplier: "Harbor Direct" },
  { name: "Burrata", station: "Garde Manger", qty: 4, par: 8, unit: "balls", supplier: "Luna Dairy" },
  { name: "Chocolate souffle base", station: "Pastry", qty: 11, par: 10, unit: "cups", supplier: "In-house prep" },
];

const navItems: Array<{ label: View; icon: typeof LayoutDashboard }> = [
  { label: "Command", icon: LayoutDashboard },
  { label: "Intake", icon: HandPlatter },
  { label: "Prep", icon: ListChecks },
  { label: "Inventory", icon: Warehouse },
  { label: "Insights", icon: Gauge },
  { label: "Crew", icon: UsersRound },
];

const statusStyles: Record<OrderStatus, string> = {
  New: "border-sky-300/30 bg-sky-300/10 text-sky-100",
  Fire: "border-orange-300/40 bg-orange-300/10 text-orange-100",
  Plating: "border-fuchsia-300/40 bg-fuchsia-300/10 text-fuchsia-100",
  Ready: "border-emerald-300/40 bg-emerald-300/10 text-emerald-100",
};

const priorityStyles: Record<Priority, string> = {
  Normal: "bg-white/8 text-white/70",
  Rush: "bg-amber-300/14 text-amber-100 ring-1 ring-amber-300/25",
  VIP: "bg-rose-300/14 text-rose-100 ring-1 ring-rose-300/30",
};

function getNextStatus(status: OrderStatus) {
  const index = statusOrder.indexOf(status);
  return statusOrder[Math.min(index + 1, statusOrder.length - 1)];
}

function getNextPriority(priority: Priority): Priority {
  if (priority === "Normal") return "Rush";
  if (priority === "Rush") return "VIP";
  return "Normal";
}

export default function Home() {
  const [orders, setOrders] = useState(initialOrders);
  const [activeOrderId, setActiveOrderId] = useState(initialOrders[0].id);
  const [activeView, setActiveView] = useState<View>("Command");
  const [station, setStation] = useState<(typeof stationOptions)[number]>("All stations");
  const [priority, setPriority] = useState<(typeof priorityOptions)[number]>("All priority");
  const [query, setQuery] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);
  const [completedOrders, setCompletedOrders] = useState(18);
  const [serviceLog, setServiceLog] = useState<string[]>([
    "Pastry marked KF-1051 ready for runner.",
    "Saute confirmed shellfish pan separation.",
  ]);
  const [prepTasks, setPrepTasks] = useState(initialPrepTasks);
  const [inventory, setInventory] = useState(initialInventory);
  const [stations, setStations] = useState(initialStations);
  const [intakeDraft, setIntakeDraft] = useState({
    table: "Table 21",
    guest: "New guest",
    item: "Chef tasting course",
    station: "Grill" as StationName,
    priority: "Normal" as Priority,
    notes: "Fire with next mains wave.",
  });

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStation = station === "All stations" || order.station === station;
      const matchesPriority = priority === "All priority" || order.priority === priority;
      const text = `${order.id} ${order.table} ${order.guest} ${order.items
        .map((item) => item.name)
        .join(" ")}`.toLowerCase();

      return matchesStation && matchesPriority && text.includes(query.toLowerCase());
    });
  }, [orders, priority, query, station]);

  const activeOrder = orders.find((order) => order.id === activeOrderId) ?? orders[0];
  const rushCount = orders.filter((order) => order.priority !== "Normal").length;
  const readyCount = orders.filter((order) => order.status === "Ready").length;
  const heldCount = orders.filter((order) => order.held).length;
  const averageTime = orders.length
    ? Math.round(orders.reduce((sum, order) => sum + order.elapsed, 0) / orders.length)
    : 0;
  const lowStockCount = inventory.filter((item) => item.qty < item.par).length;

  const pushLog = (message: string) => {
    setServiceLog((current) => [message, ...current].slice(0, 5));
  };

  const selectView = (view: View) => {
    setActiveView(view);
    window.history.replaceState(null, "", `#${view.toLowerCase()}`);
  };

  const endService = () => {
    setShowWelcome(true);
    setActiveView("Command");
    window.history.replaceState(null, "", "#welcome");
  };

  const advanceOrder = (id: string) => {
    setOrders((current) =>
      current.map((order) =>
        order.id === id && !order.held
          ? { ...order, status: getNextStatus(order.status), elapsed: order.elapsed + 1 }
          : order,
      ),
    );
    const order = orders.find((item) => item.id === id);
    if (order) pushLog(`${order.id} moved to ${getNextStatus(order.status)}.`);
  };

  const toggleHold = (id: string) => {
    setOrders((current) => current.map((order) => (order.id === id ? { ...order, held: !order.held } : order)));
    const order = orders.find((item) => item.id === id);
    if (order) pushLog(`${order.id} ${order.held ? "released from hold" : "placed on hold"}.`);
  };

  const cyclePriority = (id: string) => {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, priority: getNextPriority(order.priority) } : order)),
    );
    const order = orders.find((item) => item.id === id);
    if (order) pushLog(`${order.id} priority changed to ${getNextPriority(order.priority)}.`);
  };

  const completeOrder = (id: string) => {
    const order = orders.find((item) => item.id === id);
    setOrders((current) => current.filter((item) => item.id !== id));
    setCompletedOrders((count) => count + 1);
    if (order) pushLog(`${order.id} completed and cleared from the pass.`);
  };

  const createOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextNumber = 1055 + orders.length + completedOrders;
    const newOrder: KitchenOrder = {
      id: `KF-${nextNumber}`,
      table: intakeDraft.table,
      guest: intakeDraft.guest,
      channel: "Dining room",
      station: intakeDraft.station,
      chef: chefByStation[intakeDraft.station],
      status: "New",
      priority: intakeDraft.priority,
      elapsed: 0,
      promised: "08:05 PM",
      course: "Mains",
      notes: intakeDraft.notes,
      items: [{ qty: 1, name: intakeDraft.item }],
    };

    setOrders((current) => [newOrder, ...current]);
    setActiveOrderId(newOrder.id);
    setActiveView("Command");
    pushLog(`${newOrder.id} opened for ${newOrder.table}.`);
  };

  const togglePrep = (id: string) => {
    setPrepTasks((current) => current.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
    const task = prepTasks.find((item) => item.id === id);
    if (task) pushLog(`${task.title} marked ${task.done ? "open" : "done"}.`);
  };

  const restockItem = (name: string) => {
    setInventory((current) => current.map((item) => (item.name === name ? { ...item, qty: item.par + 4 } : item)));
    pushLog(`${name} restocked above par.`);
  };

  const toggleStation = (name: StationName) => {
    setStations((current) => current.map((item) => (item.name === name ? { ...item, open: !item.open } : item)));
    pushLog(`${name} station availability updated.`);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#090a0b] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(245,158,11,0.18),transparent_28rem),radial-gradient(circle_at_82%_12%,rgba(34,211,238,0.13),transparent_30rem),linear-gradient(135deg,rgba(255,255,255,0.045),transparent_38%)]" />
      <div className="pointer-events-none fixed inset-0 soft-grid opacity-[0.16]" />

      {showWelcome ? (
        <section className="welcome-gate">
          <div className="welcome-card">
            <div className="brand-mark mx-auto">
              <ChefHat size={25} />
            </div>
            <span className="pill pill-warm mt-8">
              <Sparkles size={14} />
              Premium service console
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">Welcome to KitchenFlow.</h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/58 sm:text-base">
              A calm, high-performance command layer for kitchens that move fast and still care about every plate.
            </p>
            <button className="primary-button mx-auto mt-8 min-w-52" type="button" onClick={() => setShowWelcome(false)}>
              Enter service
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      ) : null}

      <div className="relative flex min-h-screen">
        <aside className="hidden w-24 shrink-0 border-r border-white/10 bg-black/30 px-4 py-6 backdrop-blur-xl lg:block">
          <div className="flex h-full flex-col items-center justify-between">
            <div className="space-y-8">
              <button className="brand-mark" type="button" onClick={() => selectView("Command")} aria-label="KitchenFlow home">
                <ChefHat size={24} />
              </button>

              <nav className="flex flex-col gap-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      className={`nav-icon ${activeView === item.label ? "nav-icon-active" : ""}`}
                      key={item.label}
                      type="button"
                      aria-label={item.label}
                      title={item.label}
                      onClick={() => selectView(item.label)}
                    >
                      <Icon size={19} />
                    </button>
                  );
                })}
              </nav>
            </div>

            <button className="nav-icon" type="button" aria-label="Kitchen alerts" onClick={() => selectView("Insights")}>
              <Bell size={18} />
            </button>
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090a0b]/82 px-5 py-4 backdrop-blur-xl sm:px-7 lg:px-9">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div className="animate-rise">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="pill pill-warm">
                    <Flame size={14} />
                    Dinner service live
                  </span>
                  <span className="text-sm text-white/50">Friday, 7:24 PM</span>
                </div>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                  {activeView === "Command" ? "Welcome to KitchenFlow." : activeView}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
                  {activeView === "Command"
                    ? "The calm command center for every ticket, station, chef, and promise time."
                    : "Every module is wired into the same live service state, so the product feels like a real kitchen tool."}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 xl:w-[520px]">
                {[
                  { label: "Open tickets", value: orders.length, icon: Utensils },
                  { label: "Rush / VIP", value: rushCount, icon: AlertTriangle },
                  { label: "Ready now", value: readyCount, icon: PackageCheck },
                ].map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <div className="metric-tile animate-rise" key={item.label} style={{ animationDelay: `${index * 80}ms` }}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-[0.18em] text-white/40">{item.label}</span>
                        <Icon className="text-amber-200" size={17} />
                      </div>
                      <p className="mt-4 text-3xl font-semibold">{item.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <nav className="mobile-nav lg:hidden" aria-label="KitchenFlow modules">
                {navItems.map((item) => (
                  <button
                    className={`tab-button ${activeView === item.label ? "tab-button-active" : ""}`}
                    key={item.label}
                    type="button"
                    onClick={() => selectView(item.label)}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              <button className="exit-service-button lg:ml-auto" type="button" onClick={endService}>
                <Power size={15} />
                End service
              </button>
            </div>
          </header>

          <div className="flex-1 p-5 sm:p-7 lg:p-9">
            {activeView === "Command" ? renderCommandView() : null}
            {activeView === "Intake" ? renderIntakeView() : null}
            {activeView === "Prep" ? renderPrepView() : null}
            {activeView === "Inventory" ? renderInventoryView() : null}
            {activeView === "Insights" ? renderInsightsView() : null}
            {activeView === "Crew" ? renderCrewView() : null}
          </div>
        </section>
      </div>
    </main>
  );

  function renderCommandView() {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <section className="min-w-0 space-y-5">
          <div className="control-bar animate-rise">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={18} />
              <input
                className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.06] pl-11 pr-4 text-sm text-white outline-none transition focus:border-amber-200/50 focus:bg-white/[0.08]"
                placeholder="Search ticket, guest, table, dish"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <select className="select-field" value={station} onChange={(event) => setStation(event.target.value as typeof station)}>
                {stationOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <select className="select-field" value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}>
                {priorityOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <button className="icon-button" type="button" aria-label="Create ticket" onClick={() => selectView("Intake")}>
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-4">
            {statusOrder.map((status, index) => {
              const columnOrders = filteredOrders.filter((order) => order.status === status);

              return (
                <div className="status-column animate-rise" key={status} style={{ animationDelay: `${index * 70}ms` }}>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{status}</p>
                      <p className="mt-1 text-xs text-white/40">{columnOrders.length} tickets</p>
                    </div>
                    <span className={`status-badge ${statusStyles[status]}`}>{status}</span>
                  </div>

                  <div className="space-y-3">
                    {columnOrders.map((order) => (
                      <button
                        className={`ticket-card ${activeOrder?.id === order.id ? "ticket-card-active" : ""}`}
                        key={order.id}
                        type="button"
                        onClick={() => setActiveOrderId(order.id)}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{order.table}</p>
                            <p className="mt-1 text-xs text-white/45">
                              {order.id} - {order.guest}
                            </p>
                          </div>
                          <span className={`priority-pill ${priorityStyles[order.priority]}`}>{order.priority}</span>
                        </div>

                        <div className="mt-4 space-y-2">
                          {order.items.slice(0, 2).map((item) => (
                            <div className="flex items-center justify-between gap-3 text-sm" key={`${order.id}-${item.name}`}>
                              <span className="text-white/76">{item.name}</span>
                              <span className="rounded-full bg-white/8 px-2 py-1 text-xs text-white/55">x{item.qty}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between text-xs text-white/45">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 size={13} />
                            {order.held ? "Held" : `${order.elapsed} mins`}
                          </span>
                          <span>{order.station}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            {renderStationPulse()}
            {renderServiceIntelligence()}
          </div>
        </section>

        <aside className="space-y-5">
          {activeOrder ? renderOrderDetail(activeOrder) : renderEmptyDetail()}
          {renderServiceLog()}
        </aside>
      </div>
    );
  }

  function renderIntakeView() {
    return (
      <div className="module-shell">
        <section className="panel animate-rise">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">Order intake</p>
              <p className="mt-1 text-sm text-white/45">Create a new live ticket and send it straight to the right station.</p>
            </div>
            <span className="pill pill-warm">
              <PackagePlus size={14} />
              POS simulation
            </span>
          </div>

          <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={createOrder}>
            <label className="form-field">
              <span>Table or channel</span>
              <input value={intakeDraft.table} onChange={(event) => setIntakeDraft({ ...intakeDraft, table: event.target.value })} />
            </label>
            <label className="form-field">
              <span>Guest</span>
              <input value={intakeDraft.guest} onChange={(event) => setIntakeDraft({ ...intakeDraft, guest: event.target.value })} />
            </label>
            <label className="form-field md:col-span-2">
              <span>Main item</span>
              <input value={intakeDraft.item} onChange={(event) => setIntakeDraft({ ...intakeDraft, item: event.target.value })} />
            </label>
            <label className="form-field">
              <span>Station</span>
              <select value={intakeDraft.station} onChange={(event) => setIntakeDraft({ ...intakeDraft, station: event.target.value as StationName })}>
                {stationOptions.slice(1).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Priority</span>
              <select value={intakeDraft.priority} onChange={(event) => setIntakeDraft({ ...intakeDraft, priority: event.target.value as Priority })}>
                {priorityOptions.slice(1).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="form-field md:col-span-2">
              <span>Kitchen note</span>
              <input value={intakeDraft.notes} onChange={(event) => setIntakeDraft({ ...intakeDraft, notes: event.target.value })} />
            </label>
            <button className="primary-button md:col-span-2" type="submit">
              Open live ticket
              <ArrowRight size={17} />
            </button>
          </form>
        </section>

        <section className="panel animate-rise">
          <p className="text-sm font-semibold">Recent ticket actions</p>
          <div className="mt-5 space-y-3">
            {orders.slice(0, 5).map((order) => (
              <button className="timeline-row" key={order.id} type="button" onClick={() => { setActiveOrderId(order.id); selectView("Command"); }}>
                <span className={`status-badge ${statusStyles[order.status]}`}>{order.status}</span>
                <div>
                  <p className="text-sm font-medium">{order.table} - {order.items[0].name}</p>
                  <p className="mt-1 text-xs text-white/42">{order.station} with {order.chef}</p>
                </div>
                <ArrowRight className="ml-auto text-white/35" size={16} />
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderPrepView() {
    return (
      <div className="module-shell">
        <section className="panel animate-rise">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Prep planner</p>
              <p className="mt-1 text-sm text-white/45">Small operational tasks that keep service from drifting.</p>
            </div>
            <span className="text-sm text-emerald-200">{prepTasks.filter((task) => task.done).length}/{prepTasks.length} done</span>
          </div>

          <div className="mt-5 space-y-3">
            {prepTasks.map((task) => (
              <button className={`timeline-row ${task.done ? "timeline-row-done" : ""}`} key={task.id} type="button" onClick={() => togglePrep(task.id)}>
                <span className="icon-button h-10 min-w-10">{task.done ? <CheckCircle2 size={17} /> : <TimerReset size={17} />}</span>
                <div>
                  <p className="text-sm font-medium">{task.title}</p>
                  <p className="mt-1 text-xs text-white/42">{task.station} - {task.detail}</p>
                </div>
                <span className="ml-auto text-xs text-white/48">{task.eta}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel animate-rise">
          <p className="text-sm font-semibold">Course pacing</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {["Starters", "Mains", "Dessert", "Pickup"].map((course, index) => (
              <div className="station-card" key={course}>
                <div className="flex items-center justify-between">
                  <p className="font-medium">{course}</p>
                  <span className="text-xs text-white/48">{index + 2} active</span>
                </div>
                <div className="mt-5 h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-200 to-cyan-200" style={{ width: `${76 - index * 13}%` }} />
                </div>
                <p className="mt-3 text-xs text-white/45">{index === 0 ? "Ready to send" : "Pacing inside target"}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderInventoryView() {
    return (
      <div className="module-shell">
        <section className="panel animate-rise">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">Inventory control</p>
              <p className="mt-1 text-sm text-white/45">Track station-critical ingredients and simulate restock actions.</p>
            </div>
            <span className="pill pill-warm">
              <AlertTriangle size={14} />
              {lowStockCount} below par
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {inventory.map((item) => {
              const percent = Math.min(100, Math.round((item.qty / item.par) * 100));
              const low = item.qty < item.par;
              return (
                <div className="inventory-row" key={item.name}>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{item.name}</p>
                      <span className={`priority-pill ${low ? priorityStyles.Rush : priorityStyles.Normal}`}>{low ? "Low" : "Healthy"}</span>
                    </div>
                    <p className="mt-1 text-xs text-white/42">{item.station} - {item.supplier}</p>
                    <div className="progress-rail mt-4">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{item.qty}/{item.par} {item.unit}</p>
                    <button className="ghost-button mt-3" type="button" onClick={() => restockItem(item.name)}>
                      Restock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {renderServiceLog()}
      </div>
    );
  }

  function renderInsightsView() {
    const completionTarget = Math.min(100, Math.round((completedOrders / 32) * 100));

    return (
      <div className="module-shell">
        <section className="panel animate-rise">
          <p className="text-sm font-semibold">Service analytics</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Completed", value: completedOrders, icon: CheckCircle2 },
              { label: "Held", value: heldCount, icon: Minus },
              { label: "Avg time", value: `${averageTime}m`, icon: Clock3 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div className="metric-tile" key={item.label}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.18em] text-white/40">{item.label}</span>
                    <Icon className="text-cyan-200" size={17} />
                  </div>
                  <p className="mt-4 text-3xl font-semibold">{item.value}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-3xl border border-white/10 bg-black/24 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Dinner service target</p>
              <span className="text-sm text-emerald-200">{completionTarget}%</span>
            </div>
            <div className="progress-rail mt-4">
              <span style={{ width: `${completionTarget}%` }} />
            </div>
          </div>
        </section>

        {renderServiceIntelligence()}
      </div>
    );
  }

  function renderCrewView() {
    return (
      <div className="module-shell">
        <section className="panel animate-rise">
          <p className="text-sm font-semibold">Station controls</p>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {stations.map((item) => (
              <div className="station-card" key={item.name}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-1 text-xs text-white/45">{item.chef} on lead</p>
                  </div>
                  <button className={`toggle-switch ${item.open ? "toggle-switch-on" : ""}`} type="button" onClick={() => toggleStation(item.name)}>
                    <span />
                  </button>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full bg-gradient-to-r ${item.accent}`} style={{ width: `${item.open ? item.load : 18}%` }} />
                </div>
                <p className="mt-3 text-xs text-white/45">{item.open ? `${item.load}% station load` : "Temporarily offline"}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel animate-rise">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Chef board</p>
              <p className="mt-1 text-sm text-white/45">Crew readiness and live ownership.</p>
            </div>
            <UsersRound className="text-cyan-200" size={18} />
          </div>

          <div className="mt-5 space-y-3">
            {crew.map((member) => (
              <div className="crew-row" key={member.name}>
                <div className="flex items-center gap-3">
                  <div className="avatar">{member.name.slice(0, 1)}</div>
                  <div>
                    <p className="text-sm font-medium">{member.name}</p>
                    <p className="text-xs text-white/42">{member.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/50">{member.state}</p>
                  <p className="mt-1 text-sm font-semibold text-emerald-200">{member.score}%</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderOrderDetail(order: KitchenOrder) {
    return (
      <section className="detail-panel animate-rise">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className={`status-badge ${statusStyles[order.status]}`}>{order.held ? "Held" : order.status}</span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight">{order.table}</h2>
            <p className="mt-1 text-sm text-white/45">
              {order.id} - {order.guest}
            </p>
          </div>
          <button className="icon-button" type="button" aria-label="Change priority" onClick={() => cyclePriority(order.id)}>
            <MoreHorizontal size={18} />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="mini-card">
            <CalendarClock size={16} />
            <span>{order.promised}</span>
          </div>
          <div className="mini-card">
            <TimerReset size={16} />
            <span>{order.elapsed} mins</span>
          </div>
          <div className="mini-card">
            <ChefHat size={16} />
            <span>{order.chef}</span>
          </div>
          <div className="mini-card">
            <Truck size={16} />
            <span>{order.channel}</span>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-black/24 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-white/35">Ticket items</p>
          <div className="mt-4 space-y-3">
            {order.items.map((item) => (
              <div className="flex items-start justify-between gap-3" key={`${order.id}-${item.name}`}>
                <div>
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  {item.modifier ? <p className="mt-1 text-xs text-amber-100/70">{item.modifier}</p> : null}
                </div>
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-xs text-white/60">x{item.qty}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {order.allergy ? (
            <div className="alert-strip">
              <AlertTriangle size={16} />
              Allergy: {order.allergy}
            </div>
          ) : null}
          <div className="note-strip">
            <PanelRightOpen size={16} />
            {order.notes}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-[1fr_auto] gap-3">
          {order.status === "Ready" ? (
            <button className="primary-button" type="button" onClick={() => completeOrder(order.id)}>
              Complete order
              <CheckCircle2 size={17} />
            </button>
          ) : (
            <button className="primary-button" type="button" onClick={() => advanceOrder(order.id)}>
              Advance ticket
              <CheckCircle2 size={17} />
            </button>
          )}
          <button className="icon-button h-12 w-12" type="button" aria-label="Hold active ticket" onClick={() => toggleHold(order.id)}>
            <Minus size={18} />
          </button>
        </div>
      </section>
    );
  }

  function renderEmptyDetail() {
    return (
      <section className="detail-panel animate-rise">
        <ShieldCheck className="text-emerald-200" size={26} />
        <h2 className="mt-5 text-2xl font-semibold">The pass is clear.</h2>
        <p className="mt-3 text-sm leading-6 text-white/50">Open a new ticket from Intake to keep testing the workflow.</p>
        <button className="primary-button mt-6" type="button" onClick={() => selectView("Intake")}>
          Create ticket
          <Plus size={17} />
        </button>
      </section>
    );
  }

  function renderStationPulse() {
    return (
      <section className="panel animate-rise">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Station pulse</p>
            <p className="mt-1 text-sm text-white/45">Load, ownership, and pressure by station.</p>
          </div>
          <button className="ghost-button" type="button" onClick={() => selectView("Crew")}>
            Balance crew
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {stations.map((item) => (
            <div className="station-card" key={item.name}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="mt-1 text-xs text-white/45">{item.chef} on lead</p>
                </div>
                <span className="text-xs text-white/50">{item.open ? item.temp : "Offline"}</span>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full bg-gradient-to-r ${item.accent}`} style={{ width: `${item.open ? item.load : 18}%` }} />
              </div>
              <p className="mt-3 text-xs text-white/45">{item.open ? `${item.load}% station load` : "Receiving paused"}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  function renderServiceIntelligence() {
    return (
      <section className="panel animate-rise">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Service intelligence</p>
            <p className="mt-1 text-sm text-white/45">Tonight&apos;s pace and risk signals.</p>
          </div>
          <Sparkles className="text-amber-200" size={19} />
        </div>

        <div className="mt-5 space-y-4">
          {[
            { label: "Average ticket time", value: `${averageTime} mins`, tone: "text-emerald-200" },
            { label: "Promised in next 8 mins", value: `${Math.min(5, orders.length)} tickets`, tone: "text-amber-200" },
            { label: "Allergy-sensitive orders", value: `${orders.filter((order) => order.allergy).length} active`, tone: "text-rose-200" },
          ].map((item) => (
            <div className="intel-row" key={item.label}>
              <span>{item.label}</span>
              <strong className={item.tone}>{item.value}</strong>
            </div>
          ))}
        </div>
      </section>
    );
  }

  function renderServiceLog() {
    return (
      <section className="panel animate-rise">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Service log</p>
            <p className="mt-1 text-sm text-white/45">Actions taken in this session.</p>
          </div>
          <Settings2 className="text-cyan-200" size={18} />
        </div>

        <div className="mt-5 space-y-3">
          {serviceLog.map((message) => (
            <div className="note-strip" key={message}>
              <CheckCircle2 size={16} />
              {message}
            </div>
          ))}
        </div>
      </section>
    );
  }
}
