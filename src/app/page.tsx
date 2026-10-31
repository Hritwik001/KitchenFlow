"use client";
import { useEffect, useState, useRef, useMemo, type FormEvent } from "react";
import {
  ChefHat,
  LayoutDashboard,
  Flame,
  Plus,
  ArrowRight,
  Search,
  Clock3,
  Check,
  CheckCheck,
  Pause,
  Play,
  ArrowUpRight,
  Leaf,
  Package,
  Users,
  BarChart3,
  ClipboardList,
  X,
  RotateCcw,
  Command,
  Download,
  AlertTriangle,
  ChevronRight,
  CheckCircle2,
  UtensilsCrossed,
  History,
  Menu,
  Home,
} from "lucide-react";
import Welcome from "@/components/Welcome";
import {
  seed,
  decode,
  stages,
  stations,
  supplies,
  prepTasks,
  changeTicket,
  createTicket,
  toggleStation,
  togglePrep,
  restock,
  type Kitchen,
  type Ticket,
  type Draft,
  type Station,
} from "@/lib/kitchen";
const KEY = "kitchenflow-atelier-v2";
const nav = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Live tickets", icon: Flame },
  { name: "Mise en place", icon: ClipboardList },
  { name: "Pantry", icon: Package },
  { name: "The brigade", icon: Users },
  { name: "Service insights", icon: BarChart3 },
];
const team = [
  { name: "Mateo", role: "Grill lead", initial: "M", station: "Grill" },
  { name: "Nora", role: "Sauté chef", initial: "N", station: "Sauté" },
  {
    name: "Elena",
    role: "Garde manger",
    initial: "E",
    station: "Cold kitchen",
  },
  { name: "Simone", role: "Pastry chef", initial: "S", station: "Pastry" },
];
const age = (t: Ticket, now: number) =>
  Math.max(0, Math.floor((now - t.created) / 60000));
const clock = (n: number) =>
  new Date(n).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
export default function KitchenFlow() {
  const [s, setS] = useState<Kitchen | null>(null),
    [welcome, setWelcome] = useState(true),
    [view, setView] = useState("Overview"),
    [now, setNow] = useState(0),
    [selected, setSelected] = useState<string | null>(null),
    [query, setQuery] = useState(""),
    [station, setStation] = useState("All stations"),
    [showForm, setShowForm] = useState(false),
    [toast, setToast] = useState(""),
    [saveError, setSaveError] = useState(""),
    [tour, setTour] = useState(-1),
    [menu, setMenu] = useState(false),
    [history, setHistory] = useState(false),
    [command, setCommand] = useState(false),
    [reset, setReset] = useState(false),
    [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const stateRef = useRef<Kitchen | null>(null),
    dialogRef = useRef<HTMLDialogElement>(null),
    detailRef = useRef<HTMLDialogElement>(null);
  // Hydrate the versioned browser-only workspace once after the server-rendered welcome screen.
  /* eslint-disable react-hooks/set-state-in-effect -- One-time browser storage hydration after SSR. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const next = raw ? decode(raw) : seed();
      stateRef.current = next;
      setS(next);
      setWelcome(sessionStorage.getItem("kf-entered") !== "yes");
    } catch {
      const next = seed();
      stateRef.current = next;
      setS(next);
      setSaveError(
        "Saved data could not be opened. Reset the demo to start fresh.",
      );
    }
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 15000);
    const sync = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try {
          const next = decode(e.newValue);
          stateRef.current = next;
          setS(next);
          setToast("Workspace updated from another tab.");
        } catch {
          setSaveError("Another tab saved an unreadable workspace.");
        }
      }
    };
    window.addEventListener("storage", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", sync);
    };
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommand((x) => !x);
      }
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, []);
  const modal = showForm || command || reset;
  useEffect(() => {
    if (!profileOpen) return;
    const dismiss = (event: PointerEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        profileButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [profileOpen]);
  useEffect(() => {
    if (modal) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [modal]);
  useEffect(() => {
    if (selected) detailRef.current?.showModal();
    else detailRef.current?.close();
  }, [selected]);
  function enter() {
    setWelcome(false);
    try {
      sessionStorage.setItem("kf-entered", "yes");
    } catch {}
    setView("Overview");
  }
  function returnHome() {
    setProfileOpen(false);
    setMenu(false);
    setTour(-1);
    setWelcome(true);
    try {
      sessionStorage.removeItem("kf-entered");
    } catch {}
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function save(next: Kitchen) {
    localStorage.setItem(KEY, JSON.stringify(next));
    stateRef.current = next;
    setS(next);
    setSaveError("");
  }
  function mutate(fn: (current: Kitchen) => Kitchen) {
    try {
      const current = stateRef.current;
      if (!current) return false;
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const stored = decode(raw);
        if (stored.revision > current.revision) {
          stateRef.current = stored;
          setS(stored);
          throw Error(
            "This workspace changed in another tab. Review the update, then try again.",
          );
        }
      }
      const next = fn(current);
      save(next);
      setToast(next.events[0]?.text ?? "Saved");
      return true;
    } catch (e) {
      setToast(e instanceof Error ? e.message : "Could not save this change.");
      if (e instanceof DOMException)
        setSaveError(
          "Browser storage is unavailable. Your last saved state is unchanged. Allow storage and retry.",
        );
      return false;
    }
  }
  function go(name: string) {
    setView(name);
    setMenu(false);
    setSelected(null);
    setHistory(false);
  }
  function exportData() {
    if (!s) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(s, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "kitchenflow-service.json";
    a.click();
    URL.revokeObjectURL(url);
    setToast("Service data exported.");
  }
  const active = useMemo(
    () => s?.tickets.filter((t) => t.stage !== "Completed") ?? [],
    [s],
  );
  const complete = s?.tickets.filter((t) => t.stage === "Completed") ?? [],
    filtered = (history ? complete : active).filter(
      (t) =>
        (station === "All stations" || t.station === station) &&
        `${t.table} ${t.guest} ${t.items} ${t.id}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    ),
    picked = s?.tickets.find((t) => t.id === selected),
    ready = active.filter((t) => t.stage === "Ready").length,
    overdue = active.filter((t) => t.due < now).length,
    average = complete.length
      ? Math.round(
          complete.reduce(
            (sum, t) => sum + ((t.completed ?? now) - t.created) / 60000,
            0,
          ) / complete.length,
        )
      : null;
  if (welcome)
    return (
      <Welcome
        enter={enter}
        tour={() => {
          enter();
          setTour(0);
        }}
      />
    );
  if (!s)
    return (
      <main className="loading">
        <ChefHat size={36} />
        <p>Setting your table…</p>
      </main>
    );
  const metrics = [
    {
      name: "On the pass",
      value: active.length,
      detail: "Tickets in this service",
      icon: UtensilsCrossed,
    },
    {
      name: "Ready to serve",
      value: ready,
      detail: "Waiting for a runner",
      icon: CheckCheck,
    },
    {
      name: "Needs attention",
      value: overdue,
      detail: "Past the promised time",
      icon: Clock3,
    },
    {
      name: "Completed",
      value: complete.length,
      detail:
        average === null
          ? "Your first plate awaits"
          : `${average} min average completion`,
      icon: CheckCircle2,
    },
  ];
  return (
    <div className="app-shell">
      <a href="#workspace" className="skip-link">
        Skip to workspace
      </a>
      <aside className={`sidebar ${menu ? "mobile-open" : ""}`}>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setWelcome(true);
          }}
          className="brand"
        >
          <span className="brand-icon">
            <ChefHat size={23} />
          </span>
          KitchenFlow
        </a>
        <div className="restaurant">
          <span className="restaurant-mark">a.</span>
          <div>
            <strong>Atelier & Co.</strong>
            <small>THE DEMO KITCHEN</small>
          </div>
          <ChevronRight size={15} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={view === name ? "active" : ""}
              onClick={() => go(name)}
              aria-current={view === name ? "page" : undefined}
            >
              <Icon size={18} />
              {name}
              {name === "Live tickets" && <b>{active.length}</b>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="shift-note">
            <span className="live-dot" /> Dinner service
            <p>
              A good evening
              <br />
              starts with a great team.
            </p>
            <button onClick={() => setTour(0)}>
              Explore your workspace <ArrowUpRight size={14} />
            </button>
          </div>
          <button className="sidebar-utility" onClick={() => setCommand(true)}>
            <Command size={16} /> Quick actions <kbd>⌘ K</kbd>
          </button>
          <button className="profile" onClick={() => go("The brigade")}>
            <span className="avatar">M</span>
            <span>
              <strong>Mateo Laurent</strong>
              <small>Head chef · Demo</small>
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </aside>
      {menu && (
        <button
          className="menu-scrim"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="app-main">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMenu(!menu)}
            >
              <Menu size={20} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>{view}</strong>
          </div>
          <div className="topbar-actions">
            <span className="saved">
              <span className="live-dot" />
              {saveError ? "Save needs attention" : "Local demo workspace"}
            </span>
            <button
              className="icon-button"
              aria-label="Open quick actions"
              onClick={() => setCommand(true)}
            >
              <Search size={18} />
            </button>
            <div
              className="profile-control"
              ref={profileRef}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setProfileOpen(false);
              }}
            >
              <button
                className="topbar-avatar profile-trigger"
                ref={profileButtonRef}
                aria-label="Profile options"
                aria-expanded={profileOpen}
                aria-controls="profile-options"
                onClick={() => setProfileOpen((open) => !open)}
              >M</button>
              {profileOpen && (
                <div className="profile-popover" id="profile-options">
                  <strong>Mateo Laurent</strong>
                  <span>Head chef · Demo workspace</span>
                  <button onClick={returnHome}>
                    <Home size={17} aria-hidden="true" /> Return to home
                  </button>
                  <small>Your kitchen progress stays saved.</small>
                </div>
              )}
            </div>
          </div>
        </header>
        <main id="workspace" className="workspace">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                ATELIER & CO. <span className="divider">/</span> DINNER SERVICE
              </p>
              <h1>
                {view === "Overview" ? (
                  <>
                    Good evening, <em>Chef.</em>
                  </>
                ) : view === "Live tickets" ? (
                  <>
                    Every ticket. <em>In flow.</em>
                  </>
                ) : view === "Mise en place" ? (
                  <>
                    Before the <em>first plate.</em>
                  </>
                ) : view === "Pantry" ? (
                  <>
                    A well-stocked <em>kitchen.</em>
                  </>
                ) : view === "The brigade" ? (
                  <>
                    One kitchen. <em>One team.</em>
                  </>
                ) : (
                  <>
                    The story of <em>service.</em>
                  </>
                )}
              </h1>
              <p className="subheading">
                {view === "Overview"
                  ? "Your kitchen at a glance. Let’s make tonight exceptional."
                  : view === "Live tickets"
                    ? "From first fire to final flourish. Keep every course moving."
                    : view === "Mise en place"
                      ? "Small preparations. A smoother service."
                      : view === "Pantry"
                        ? "Stay ahead of the ingredients your stations depend on."
                        : view === "The brigade"
                          ? "Give every station the room to do its best work."
                          : "Understand the pace. Find the moments that matter."}
              </p>
            </div>
            <button className="primary" onClick={() => setShowForm(true)}>
              <Plus size={17} /> New ticket
            </button>
          </div>
          {saveError && (
            <div className="error-banner" role="alert">
              {saveError}
              <button onClick={exportData}>Export backup</button>
            </div>
          )}
          {view === "Overview" && (
            <>
              <section className="service-banner">
                <div>
                  <p className="eyebrow">
                    <span className="live-dot" /> THE PASS IS YOURS
                  </p>
                  <h2>
                    Find your rhythm.
                    <br />
                    <em>We’ll keep the flow.</em>
                  </h2>
                  <p>
                    {active.length} tickets on the pass. {ready} ready for their
                    moment.
                  </p>
                  <button
                    className="light-button"
                    onClick={() => go("Live tickets")}
                  >
                    Open service board <ArrowRight size={16} />
                  </button>
                </div>
                <div className="banner-art">
                  <div className="plate">
                    <div className="plate-inner">
                      <Leaf size={56} strokeWidth={1} />
                      <span>CRAFTED WITH CARE</span>
                    </div>
                  </div>
                  <span className="orbit orbit-one" />
                  <span className="orbit orbit-two" />
                  <span className="banner-caption">
                    THE BEAUTY IS IN THE DETAILS.
                  </span>
                </div>
              </section>
              <section className="metrics" aria-label="Service summary">
                {metrics.map(({ name, value, detail, icon: Icon }) => (
                  <div className="metric" key={name}>
                    <span>
                      {name}
                      <Icon size={17} />
                    </span>
                    <strong>{String(value).padStart(2, "0")}</strong>
                    <small>{detail}</small>
                  </div>
                ))}
              </section>
              <div className="overview-grid">
                <section className="surface">
                  <div className="section-heading">
                    <div>
                      <h2>
                        At the pass{" "}
                        <span className="count">{active.length}</span>
                      </h2>
                      <p>A little attention goes a long way.</p>
                    </div>
                    <button
                      className="text-button"
                      onClick={() => go("Live tickets")}
                    >
                      View board <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <div className="ticket-table">
                    <div className="table-head">
                      <span>TICKET / TABLE</span>
                      <span>THE ORDER</span>
                      <span>STATION</span>
                      <span>STATUS</span>
                      <span>AGE</span>
                    </div>
                    {[...active]
                      .sort((a, b) => a.due - b.due)
                      .slice(0, 5)
                      .map((t) => (
                        <button
                          className="ticket-row"
                          key={t.id}
                          onClick={() => setSelected(t.id)}
                        >
                          <span>
                            <strong>Table {t.table}</strong>
                            <small>{t.id}</small>
                          </span>
                          <span>
                            <strong>{t.items.split(" · ")[0]}</strong>
                            <small>
                              {t.guest}
                              {t.allergy ? " · Allergy noted" : ""}
                            </small>
                          </span>
                          <span>{t.station}</span>
                          <span className={`badge ${t.stage.toLowerCase()}`}>
                            {t.held ? "On hold" : t.stage}
                          </span>
                          <span className={t.due < now ? "late" : ""}>
                            {age(t, now)}m
                          </span>
                        </button>
                      ))}
                    {!active.length && (
                      <Empty
                        title="A beautifully clear pass."
                        text="Open a new ticket to begin the next course."
                      />
                    )}
                  </div>
                </section>
                <section className="surface station-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Station pulse</h2>
                      <p>A brigade, in balance.</p>
                    </div>
                    <span className="live-dot" />
                  </div>
                  {team.map((m, i) => {
                    const count = active.filter(
                      (t) => t.station === m.station,
                    ).length;
                    return (
                      <button
                        className="station-row"
                        key={m.name}
                        onClick={() => {
                          go("Live tickets");
                          setStation(m.station);
                        }}
                      >
                        <span className={`avatar tone-${i}`}>{m.initial}</span>
                        <div>
                          <strong>
                            {m.station}
                            <span>
                              {s.paused.includes(m.station as Station)
                                ? "Paused"
                                : `${count} tickets`}
                            </span>
                          </strong>
                          <div className="load-track">
                            <span
                              style={{
                                transform: `scaleX(${Math.min(count / 6, 1)})`,
                              }}
                            />
                          </div>
                          <small>
                            {m.name} ·{" "}
                            {s.paused.includes(m.station as Station)
                              ? "New tickets paused"
                              : count > 3
                                ? "Busy station"
                                : "Taking it in stride"}
                          </small>
                        </div>
                      </button>
                    );
                  })}
                  <p className="panel-footnote">
                    Load against a demo capacity of 6 tickets.
                  </p>
                </section>
              </div>
              <div className="bottom-grid">
                <section className="surface prep-preview">
                  <div>
                    <span className="icon-tile">
                      <ClipboardList size={22} />
                    </span>
                    <h2>
                      A little prep.
                      <br />A better evening.
                    </h2>
                    <p>
                      {s.prep.length} of {prepTasks.length} prep tasks complete.
                    </p>
                    <button
                      className="text-button"
                      onClick={() => go("Mise en place")}
                    >
                      Finish the mise en place <ArrowRight size={16} />
                    </button>
                  </div>
                  <div
                    className="progress-ring"
                    style={{
                      background: `conic-gradient(var(--olive) ${(s.prep.length / prepTasks.length) * 100}%, #e9e8df 0)`,
                    }}
                  >
                    <span>
                      {Math.round((s.prep.length / prepTasks.length) * 100)}
                      <small>% READY</small>
                    </span>
                  </div>
                </section>
                <section className="surface">
                  <div className="section-heading">
                    <div>
                      <h2>Service notes</h2>
                      <p>The latest from your kitchen.</p>
                    </div>
                    <History size={18} />
                  </div>
                  <Events events={s.events.slice(0, 3)} />
                </section>
              </div>
            </>
          )}
          {view === "Live tickets" && (
            <>
              <div className="board-toolbar">
                <div className="segmented">
                  <button
                    className={!history ? "selected" : ""}
                    onClick={() => setHistory(false)}
                  >
                    Live board <b>{active.length}</b>
                  </button>
                  <button
                    className={history ? "selected" : ""}
                    onClick={() => setHistory(true)}
                  >
                    Completed <b>{complete.length}</b>
                  </button>
                </div>
                <div className="filters">
                  <label className="search-field">
                    <Search size={16} />
                    <input
                      aria-label="Search tickets"
                      placeholder="Search tickets, dishes…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  <select
                    aria-label="Filter by station"
                    value={station}
                    onChange={(e) => setStation(e.target.value)}
                  >
                    <option>All stations</option>
                    {stations.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
              </div>
              {history ? (
                <section className="completed-grid">
                  {filtered.map((t) => (
                    <TicketCard
                      key={t.id}
                      ticket={t}
                      now={now}
                      open={() => setSelected(t.id)}
                    />
                  ))}
                  {!filtered.length && (
                    <Empty
                      title="Nothing here just yet."
                      text="Completed tickets appear here, ready to review or recall."
                    />
                  )}
                </section>
              ) : (
                <div className="kanban">
                  {stages.map((stage, i) => (
                    <section className={`lane lane-${i}`} key={stage}>
                      <header>
                        <span className="stage-dot" />
                        <h2>{stage}</h2>
                        <b>
                          {filtered.filter((t) => t.stage === stage).length}
                        </b>
                      </header>
                      <div className="lane-description">
                        {
                          [
                            "The next great plate starts here",
                            "A little heat. A lot of craft.",
                            "Every detail, in its place",
                            "Their moment has arrived",
                          ][i]
                        }
                      </div>
                      {filtered
                        .filter((t) => t.stage === stage)
                        .map((t) => (
                          <TicketCard
                            key={t.id}
                            ticket={t}
                            now={now}
                            open={() => setSelected(t.id)}
                          />
                        ))}
                      {!filtered.some((t) => t.stage === stage) && (
                        <div className="lane-empty">
                          <Check size={22} />
                          <span>
                            {query ? "No matching tickets" : "All clear here"}
                          </span>
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </>
          )}
          {view === "Mise en place" && (
            <div className="split-layout">
              <section className="surface">
                <div className="section-heading">
                  <div>
                    <h2>Tonight’s preparation</h2>
                    <p>
                      {s.prep.length} of {prepTasks.length} complete
                    </p>
                  </div>
                  <ClipboardList size={20} />
                </div>
                {prepTasks.map((t) => (
                  <button
                    className={`prep-task ${s.prep.includes(t.id) ? "done" : ""}`}
                    key={t.id}
                    onClick={() => mutate((x) => togglePrep(x, t.id))}
                    aria-pressed={s.prep.includes(t.id)}
                  >
                    <span className="checkbox">
                      {s.prep.includes(t.id) && <Check size={16} />}
                    </span>
                    <div>
                      <span className="eyebrow">{t.station}</span>
                      <h3>{t.title}</h3>
                      <p>{t.detail}</p>
                    </div>
                    <ChevronRight size={17} />
                  </button>
                ))}
              </section>
              <section className="editorial-card">
                <Leaf size={36} strokeWidth={1} />
                <p className="eyebrow">MISE EN PLACE</p>
                <h2>
                  Everything
                  <br />
                  in its place.
                </h2>
                <p>
                  When the preparation is thoughtful, service feels effortless.
                  Give the small things their moment.
                </p>
                <span className="signature">The KitchenFlow philosophy</span>
              </section>
            </div>
          )}
          {view === "Pantry" && (
            <>
              <div className="inline-note">
                <Package size={19} />
                <p>
                  <strong>
                    {
                      supplies.filter((x) => (s.stock[x.name] ?? 0) < x.par)
                        .length
                    }{" "}
                    ingredients below par.
                  </strong>{" "}
                  Receive stock to keep tonight’s menu moving. Demo quantities;
                  no automatic recipe deductions.
                </p>
              </div>
              <div className="pantry-grid">
                {supplies.map((item, i) => {
                  const qty = s.stock[item.name] ?? 0;
                  return (
                    <section className="surface ingredient" key={item.name}>
                      <div className={`ingredient-art ingredient-${i}`}>
                        <span>{["🥩", "🍄", "🧀", "🍫"][i]}</span>
                        <span className="ingredient-number">0{i + 1}</span>
                      </div>
                      <div className="ingredient-body">
                        <p className="eyebrow">{item.station}</p>
                        <h2>{item.name}</h2>
                        <div className="stock-count">
                          <strong>{qty}</strong>
                          <span>
                            / {item.par} {item.unit} par
                          </span>
                          <span
                            className={`badge ${qty < item.par ? "queued" : "ready"}`}
                          >
                            {qty < item.par ? "Below par" : "Stocked"}
                          </span>
                        </div>
                        <div className="load-track">
                          <span
                            style={{
                              transform: `scaleX(${Math.min(qty / item.par, 1)})`,
                            }}
                          />
                        </div>
                        <button
                          className="secondary"
                          onClick={() => mutate((x) => restock(x, item.name))}
                        >
                          <Plus size={16} /> Receive 5 {item.unit}
                        </button>
                      </div>
                    </section>
                  );
                })}
              </div>
            </>
          )}
          {view === "The brigade" && (
            <>
              <div className="crew-intro">
                <div>
                  <p className="eyebrow">THE PEOPLE BEHIND THE PLATE</p>
                  <h2>
                    Different crafts.
                    <br />
                    <em>A shared rhythm.</em>
                  </h2>
                  <p>
                    Pause new intake when a station needs a moment.
                    <br />
                    Existing tickets stay visible and can still be completed.
                  </p>
                </div>
                <ChefHat size={140} strokeWidth={0.6} />
              </div>
              <div className="crew-grid">
                {team.map((m, i) => {
                  const paused = s.paused.includes(m.station as Station);
                  return (
                    <section className="surface crew-card" key={m.name}>
                      <span className={`crew-avatar tone-${i}`}>
                        {m.initial}
                      </span>
                      <span className="eyebrow">{m.role}</span>
                      <h2>{m.name}</h2>
                      <p>
                        {active.filter((t) => t.station === m.station).length}{" "}
                        active tickets · {m.station}
                      </p>
                      <button
                        className={`station-toggle ${paused ? "paused" : ""}`}
                        onClick={() =>
                          mutate((x) => toggleStation(x, m.station as Station))
                        }
                        aria-pressed={!paused}
                      >
                        {paused ? (
                          <Pause size={15} />
                        ) : (
                          <span className="live-dot" />
                        )}
                        {paused
                          ? "Paused · Resume station"
                          : "Accepting tickets · Pause"}
                      </button>
                    </section>
                  );
                })}
              </div>
            </>
          )}
          {view === "Service insights" && (
            <>
              <section className="metrics">
                <Metric
                  title="Completed this service"
                  value={complete.length}
                  detail="Excludes recalled tickets"
                />
                <Metric
                  title="Average completion"
                  value={average === null ? "—" : `${average} min`}
                  detail="Creation to completion"
                />
                <Metric
                  title="Due in 8 minutes"
                  value={
                    active.filter((t) => t.due >= now && t.due <= now + 480000)
                      .length
                  }
                  detail="Based on promise timestamps"
                />
                <Metric
                  title="Allergy notes"
                  value={active.filter((t) => t.allergy).length}
                  detail="Require kitchen attention"
                />
              </section>
              <div className="split-layout">
                <section className="surface">
                  <div className="section-heading">
                    <div>
                      <h2>Work across the brigade</h2>
                      <p>Current open tickets, grouped by station.</p>
                    </div>
                    <BarChart3 size={20} />
                  </div>
                  <div className="chart">
                    {stations.map((st) => {
                      const n = active.filter((t) => t.station === st).length;
                      return (
                        <div key={st}>
                          <span>{st}</span>
                          <div>
                            <i
                              style={{
                                width: `${(n / Math.max(1, active.length)) * 100}%`,
                              }}
                            />
                          </div>
                          <strong>{n}</strong>
                        </div>
                      );
                    })}
                  </div>
                  <div className="insight-note">
                    <Leaf size={22} />
                    <p>
                      {overdue
                        ? `${overdue} tickets are past their promise time. Review the pass before starting the next wave.`
                        : "No tickets are past their promise time. Keep checking the pass as service progresses."}
                    </p>
                  </div>
                  <button className="secondary" onClick={exportData}>
                    <Download size={16} /> Export service data
                  </button>
                </section>
                <section className="surface">
                  <div className="section-heading">
                    <div>
                      <h2>Service journal</h2>
                      <p>Recorded actions in this demo workspace.</p>
                    </div>
                    <History size={20} />
                  </div>
                  <Events events={s.events} />
                </section>
              </div>
            </>
          )}
          <footer className="workspace-footer">
            <span>
              <ChefHat size={15} /> Crafted for a calmer kitchen.
            </span>
            <span>
              Demo · Data stays in this browser{" "}
              <button onClick={() => setReset(true)}>Reset demo</button>
            </span>
          </footer>
        </main>
      </div>
      <dialog
        ref={detailRef}
        className="ticket-drawer"
        onCancel={() => setSelected(null)}
        aria-label="Ticket details"
      >
        {picked && (
          <>
            <div className="drawer-top">
              <span className="eyebrow">AT THE PASS · {picked.id}</span>
              <button
                className="icon-button"
                aria-label="Close ticket details"
                onClick={() => setSelected(null)}
              >
                <X size={21} />
              </button>
            </div>
            <span className={`badge ${picked.stage.toLowerCase()}`}>
              {picked.held ? "On hold" : picked.stage}
            </span>
            <h2>
              Table <em>{picked.table}</em>
            </h2>
            <p className="guest">
              {picked.guest || "Guest"} · {picked.station}
            </p>
            <div className="drawer-stats">
              <div>
                <Clock3 size={17} />
                <strong>{age(picked, now)} min</strong>
                <small>Since opened</small>
              </div>
              <div>
                <Flame size={17} />
                <strong>{clock(picked.due)}</strong>
                <small>Promised by</small>
              </div>
            </div>
            <div className="order-dishes">
              <p className="eyebrow">ON THE MENU</p>
              {picked.items.split(" · ").map((item, i) => (
                <div key={i}>
                  <span>{picked.quantity}×</span>
                  <strong>{item}</strong>
                  <Check size={16} />
                </div>
              ))}
            </div>
            {picked.allergy && (
              <div className="allergy">
                <AlertTriangle size={20} />
                <div>
                  <strong>Allergy: {picked.allergy}</strong>
                  <p>Confirm ingredients and preparation with the team.</p>
                </div>
              </div>
            )}
            {picked.note && <blockquote>{picked.note}</blockquote>}
            <button
              className="priority-control"
              onClick={() =>
                mutate((x) => changeTicket(x, picked.id, "priority"))
              }
            >
              Priority{" "}
              <strong>
                {picked.priority} <RotateCcw size={13} />
              </strong>
            </button>
            <div className="drawer-actions">
              {picked.stage === "Completed" ? (
                <button
                  className="primary"
                  onClick={() =>
                    mutate((x) => changeTicket(x, picked.id, "recall"))
                  }
                >
                  <RotateCcw size={16} /> Recall to pass
                </button>
              ) : (
                <>
                  <button
                    className="primary"
                    disabled={picked.held}
                    onClick={() =>
                      mutate((x) => changeTicket(x, picked.id, "advance"))
                    }
                  >
                    {picked.stage === "Ready"
                      ? "Complete & serve"
                      : `Move to ${stages[stages.indexOf(picked.stage) + 1]}`}
                    <ArrowRight size={17} />
                  </button>
                  <button
                    className="secondary"
                    onClick={() =>
                      mutate((x) => changeTicket(x, picked.id, "hold"))
                    }
                  >
                    {picked.held ? <Play size={16} /> : <Pause size={16} />}{" "}
                    {picked.held ? "Release hold" : "Hold ticket"}
                  </button>
                </>
              )}
              {picked.held && (
                <p className="helper">
                  Release the hold to continue this ticket.
                </p>
              )}
            </div>
          </>
        )}
      </dialog>
      <dialog
        ref={dialogRef}
        className="modal"
        onCancel={() => {
          setShowForm(false);
          setCommand(false);
          setReset(false);
        }}
        aria-label={
          showForm ? "Create ticket" : reset ? "Reset demo" : "Quick actions"
        }
      >
        <button
          className="modal-close icon-button"
          aria-label="Close dialog"
          onClick={() => {
            setShowForm(false);
            setCommand(false);
            setReset(false);
          }}
        >
          <X size={20} />
        </button>
        {showForm && (
          <TicketForm
            paused={s.paused}
            submit={(draft) => {
              const ok = mutate((x) => createTicket(x, draft));
              if (ok) {
                setShowForm(false);
                go("Live tickets");
                setStation("All stations");
                setQuery("");
              }
              return ok;
            }}
          />
        )}
        {command && (
          <>
            <p className="eyebrow">YOUR KITCHEN, AT YOUR FINGERTIPS</p>
            <h2>Where to, Chef?</h2>
            <div className="command-list">
              {nav.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  onClick={() => {
                    go(name);
                    setCommand(false);
                  }}
                >
                  <Icon size={18} />
                  {name}
                  <ArrowRight size={16} />
                </button>
              ))}
              <button
                onClick={() => {
                  setCommand(false);
                  setWelcome(true);
                }}
              >
                <Home size={18} />
                Return to welcome
                <ArrowRight size={16} />
              </button>
            </div>
          </>
        )}
        {reset && (
          <>
            <p className="eyebrow">START A FRESH SERVICE</p>
            <h2>Reset this demo?</h2>
            <p className="subheading">
              This replaces your browser’s demo tickets, prep and stock with the
              original sample data. Export a backup first if you want to keep
              them.
            </p>
            <div className="modal-actions">
              <button className="secondary" onClick={exportData}>
                <Download size={16} /> Export backup
              </button>
              <button
                className="primary"
                onClick={() => {
                  try {
                    save(seed());
                    setReset(false);
                    setSelected(null);
                    setToast("A fresh service is ready.");
                  } catch {
                    setSaveError("Reset could not be saved.");
                  }
                }}
              >
                Reset demo <RotateCcw size={16} />
              </button>
            </div>
          </>
        )}
      </dialog>
      {tour >= 0 && (
        <div className="tour-card" role="region" aria-label="Guided tour">
          <button
            className="icon-button"
            aria-label="Close guided tour"
            onClick={() => setTour(-1)}
          >
            <X size={17} />
          </button>
          <p className="eyebrow">YOUR FIRST SERVICE · {tour + 1} / 4</p>
          <h3>
            {
              [
                "Welcome to your kitchen.",
                "Every ticket has a journey.",
                "Preparation is part of the craft.",
                "See the story behind service.",
              ][tour]
            }
          </h3>
          <p>
            {
              [
                "Your overview brings the pass, stations and preparation together. This is your calm before the rush.",
                "Open a ticket to hold, advance or complete it. Allergy notes stay with the order. Changes are saved on this device.",
                "Check off preparation as you go. The overview reflects your progress, so nothing gets lost between stations.",
                "Track completed orders, review the journal and export your service. Now make this kitchen your own.",
              ][tour]
            }
          </p>
          <button
            className="primary"
            onClick={() => {
              if (tour === 3) {
                setTour(-1);
                go("Overview");
              } else {
                const n = tour + 1;
                setTour(n);
                go(
                  [
                    "Overview",
                    "Live tickets",
                    "Mise en place",
                    "Service insights",
                  ][n],
                );
              }
            }}
          >
            {tour === 3 ? "Start exploring" : "Next chapter"}
            <ArrowRight size={15} />
          </button>
        </div>
      )}
      <div
        className={`toast ${toast ? "visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 size={18} />
        {toast}
      </div>
    </div>
  );
}
function Metric({
  title,
  value,
  detail,
}: {
  title: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="metric">
      <span>
        {title}
        <BarChart3 size={17} />
      </span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
function Events({ events }: { events: Kitchen["events"] }) {
  return (
    <div className="event-list">
      {events.map((e) => (
        <div key={e.id}>
          <span className="event-dot" />
          <p>
            {e.text}
            <small>{clock(e.at)}</small>
          </p>
        </div>
      ))}
    </div>
  );
}
function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <Leaf size={30} />
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
function TicketCard({
  ticket: t,
  now,
  open,
}: {
  ticket: Ticket;
  now: number;
  open: () => void;
}) {
  return (
    <button className={`ticket-card ${t.held ? "held" : ""}`} onClick={open}>
      <div className="ticket-card-top">
        <span>{t.id}</span>
        <span className={`priority ${t.priority.toLowerCase()}`}>
          {t.held
            ? "ON HOLD"
            : t.priority === "Standard"
              ? "DINE IN"
              : t.priority}
        </span>
      </div>
      <h3>
        Table {t.table}
        <ChevronRight size={17} />
      </h3>
      <p className="ticket-guest">{t.guest || "Guest"}</p>
      <div className="card-dishes">
        {t.items.split(" · ").map((x, i) => (
          <p key={i}>
            <span>{t.quantity}×</span>
            {x}
          </p>
        ))}
      </div>
      {t.allergy && (
        <div className="card-allergy">
          <AlertTriangle size={13} /> {t.allergy} allergy
        </div>
      )}
      <footer>
        <span className={t.due < now ? "late" : ""}>
          <Clock3 size={13} />
          {age(t, now)} min
        </span>
        <span>{t.station}</span>
      </footer>
    </button>
  );
}
function TicketForm({
  paused,
  submit,
}: {
  paused: Station[];
  submit: (d: Draft) => boolean;
}) {
  const [error, setError] = useState("");
  function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const d = {
      table: String(f.get("table") ?? ""),
      guest: String(f.get("guest") ?? ""),
      items: String(f.get("items") ?? ""),
      station: String(f.get("station")) as Station,
      priority: String(f.get("priority")) as Draft["priority"],
      quantity: Number(f.get("quantity")),
      allergy: String(f.get("allergy") ?? ""),
      note: String(f.get("note") ?? ""),
    };
    if (!d.table.trim() || !d.items.trim()) {
      setError("Add a table or pickup reference and at least one dish.");
      return;
    }
    if (!submit(d))
      setError(
        "The ticket was not saved. Check the notification and try again.",
      );
  }
  return (
    <>
      <p className="eyebrow">A NEW MOMENT AT THE PASS</p>
      <h2>
        Let’s make something <em>great.</em>
      </h2>
      <p className="subheading">
        Add the details. We’ll find its place in the flow.
      </p>
      <form className="ticket-form" onSubmit={handle}>
        <label>
          Table / pickup reference
          <input
            name="table"
            placeholder="e.g. 21 or Pickup 4"
            required
            maxLength={40}
            autoFocus
          />
        </label>
        <label>
          Guest name <span>optional</span>
          <input
            name="guest"
            placeholder="Who are we cooking for?"
            maxLength={100}
          />
        </label>
        <label className="full">
          Dishes
          <input
            name="items"
            placeholder="e.g. Roasted sea bass · Garden vegetables"
            required
            maxLength={240}
          />
        </label>
        <label>
          Station
          <select
            name="station"
            defaultValue={stations.find((st) => !paused.includes(st)) ?? ""}
          >
            {stations.map((st) => (
              <option key={st} disabled={paused.includes(st)}>
                {st}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity per dish
          <input
            name="quantity"
            type="number"
            min="1"
            max="30"
            defaultValue="1"
            required
          />
        </label>
        <label>
          Priority
          <select name="priority">
            <option>Standard</option>
            <option>Rush</option>
            <option>VIP</option>
          </select>
        </label>
        <label>
          Allergy notes
          <input name="allergy" placeholder="e.g. Tree nuts" maxLength={120} />
        </label>
        <label className="full">
          Kitchen note <span>optional</span>
          <textarea
            name="note"
            placeholder="The little details that matter…"
            maxLength={500}
          />
        </label>
        {error && (
          <p className="form-error full" role="alert">
            {error}
          </p>
        )}
        <p className="helper full">
          Demo promise time: 20 minutes from creation. New tickets start in
          Queued.
        </p>
        <button className="primary full" type="submit">
          Send to the kitchen <ArrowRight size={17} />
        </button>
      </form>
    </>
  );
}
