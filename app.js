(function () {
  const C = window.GW_CONFIG;
  const S = window.GW_STORE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const $app = $("#app");
  const $tabs = $("#tabs");
  const DAY = 86400000;
  const START = new Date(C.startDate + "T00:00:00");
  const SESSION = "gwwlc-session";

  let state = { me: null, tab: "me", users: [], weighins: [], shouts: [], situps: [], situpsReady: true, admin: false, boardWeek: null, boardTrack: null, quiet: false };

  // ---------- icons (stroke icons, 24px grid) ----------
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    trophy: '<path d="M8 21h8M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    feed: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5.4A8 8 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    down: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    up: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4M12 2v13"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
    thumbs: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    scale: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8.5a6 6 0 0 1 8 0l-2.5 3a2 2 0 0 0-3 0L8 8.5Z"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    eye: '<path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8Z"/><circle cx="12" cy="12" r="3"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    caretUp: '<path d="m7 14 5-5 5 5"/>',
    caretDown: '<path d="m7 10 5 5 5-5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    eyeOff: '<path d="M9.9 4.24A9 9 0 0 1 12 4c7 0 10 8 10 8a13.2 13.2 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3 8 10 8a9.7 9.7 0 0 0 5.39-1.61"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24M2 2l20 20"/>',
  };
  const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  const MARK = `<svg viewBox="0 0 64 64" class="mark" aria-hidden="true"><defs><linearGradient id="gwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3ee6c1"/><stop offset=".55" stop-color="#52b6ff"/><stop offset="1" stop-color="#9d8cff"/></linearGradient></defs><rect width="64" height="64" rx="18" fill="#0a1b23"/><g fill="none" stroke="url(#gwg)" stroke-linecap="round"><circle cx="32" cy="32" r="20" stroke-width="3.2" stroke-dasharray="104 22" transform="rotate(-40 32 32)"/><circle cx="32" cy="32" r="13" stroke-width="3.2" stroke-dasharray="60 22" transform="rotate(130 32 32)"/><circle cx="32" cy="32" r="6" stroke-width="3.2"/></g></svg>`;

  // Reactions are stored under their original keys; shown as icons.
  const REACTIONS = [
    { key: "👏", icon: "thumbs", label: "Props" },
    { key: "🔥", icon: "flame", label: "Fire" },
    { key: "💪", icon: "zap", label: "Strong" },
    { key: "😂", icon: "smile", label: "Ha" },
  ];

  // ---------- helpers ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
  const sign = (n) => (n > 0.04 ? "+" : n < -0.04 ? "−" : "");
  const signed = (n, unit = "") => sign(n) + fmt1(Math.abs(n)) + unit;
  const weekDate = (w) => new Date(START.getTime() + w * 7 * DAY);
  const shortDate = (d) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const weekLabel = (w) => (w === 0 ? "Start" : "Week " + w);
  const initials = (name) => name.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const hue = (name) => { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const avatar = (u, cls = "") => `<span class="av ${cls}" style="--h:${hue(u ? u.name : "?")}">${esc(u ? initials(u.name) : "?")}</span>`;
  // Color class for a change: accent if toward the goal, red if away, neutral if ~0.
  const tone = (score, pct) => (Math.abs(pct) < 0.05 ? "muted" : score > 0 ? "up" : "down");
  const trackName = (t) => (t === "gain" ? "Gain" : "Lose");
  const ago = (iso) => {
    const s = (Date.now() - new Date(iso)) / 1000;
    if (s < 60) return "now";
    if (s < 3600) return Math.floor(s / 60) + "m";
    if (s < 86400) return Math.floor(s / 3600) + "h";
    if (s < 604800) return Math.floor(s / 86400) + "d";
    return shortDate(new Date(iso));
  };

  // Testing: add ?today=2026-12-21 to the URL to pretend it's another date.
  const TODAY_OVERRIDE = new URLSearchParams(location.search).get("today");
  const today = () => (TODAY_OVERRIDE ? new Date(TODAY_OVERRIDE + "T12:00:00") : new Date());
  // Day 0 is the start date (baseline). Week N covers the 7 days that end on
  // its weigh-in day, weekDate(N): days 1-7 are Week 1, 8-14 Week 2, and so on.
  // Any weigh-in inside that window counts toward the week; the latest one is
  // the week's result.
  const midnight = (d) => { const t = new Date(d); t.setHours(0, 0, 0, 0); return t; };
  const dayIndex = (d) => Math.round((midnight(d) - START) / DAY);
  const weekOfDay = (n) => (n <= 0 ? 0 : Math.ceil(n / 7));
  function currentWeek(now = today()) { return Math.min(C.weeks, weekOfDay(dayIndex(now))); }
  const seasonClosed = (now = today()) => dayIndex(now) > C.weeks * 7;
  const sameDay = (a, b) => midnight(a).getTime() === midnight(b).getTime();
  const entryDate = (e) => (e.week === 0 ? "Start" : new Date(e.at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }));

  function toast(msg, kind = "ok") {
    const t = $("#toast");
    t.className = "toast show" + (kind === "err" ? " err" : "");
    t.innerHTML = icon(kind === "err" ? "alert" : "check") + `<span>${esc(msg)}</span>`;
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function haptic() { if (navigator.vibrate) navigator.vibrate(8); }

  async function busy(btn, fn) {
    if (!btn) return fn();
    const html = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span>';
    try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = html; }
  }

  // ---------- sheet (replaces prompt/confirm) ----------
  function sheet({ title, desc = "", body = "", actions = [], onMount }) {
    return new Promise((resolve) => {
      const scrim = document.createElement("div"); scrim.className = "scrim";
      const el = document.createElement("form"); el.className = "sheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
      el.innerHTML = `<div class="grab"></div><h3>${title}</h3>${desc ? `<p class="desc">${desc}</p>` : ""}${body ? `<div class="body">${body}</div>` : ""}
        <div class="actions ${actions.length === 2 ? "two" : ""}">${actions.map((a, i) => `<button type="${a.submit ? "submit" : "button"}" data-i="${i}" class="btn block ${a.kind || ""}">${a.label}</button>`).join("")}</div>`;
      document.body.append(scrim, el);
      requestAnimationFrame(() => { scrim.classList.add("open"); el.classList.add("open"); });
      const close = (val) => {
        scrim.classList.remove("open"); el.classList.remove("open");
        setTimeout(() => { scrim.remove(); el.remove(); }, 300);
        resolve(val);
      };
      const data = () => Object.fromEntries(new FormData(el));
      scrim.onclick = () => close(null);
      el.onsubmit = (e) => { e.preventDefault(); const a = actions.find((x) => x.submit); close(a ? { action: a.value, ...data() } : data()); };
      $$("button[data-i]", el).forEach((b) => { const a = actions[+b.dataset.i]; if (!a.submit) b.onclick = () => close(a.value == null ? null : { action: a.value, ...data() }); });
      if (onMount) onMount(el, close);
      const first = $("input", el); if (first) setTimeout(() => first.focus(), 320);
    });
  }
  const confirmSheet = (title, desc, label = "Confirm", kind = "primary") =>
    sheet({ title, desc, actions: [{ label: "Cancel" }, { label, kind, value: "ok", submit: true }] }).then((r) => !!r);

  // ---------- data ----------
  async function refresh() {
    let su;
    [state.users, state.weighins, state.shouts, su] = await Promise.all([S.listUsers(), S.listWeighins(), S.listShouts(), S.listSitups ? S.listSitups() : []]);
    // An older database (before the sit-up update) sends no sit-up list.
    state.situpsReady = Array.isArray(su);
    state.situps = state.situpsReady ? su : [];
    if (state.me) state.me = state.users.find((u) => u.id === state.me.id) || null;
  }
  const userById = (id) => state.users.find((u) => u.id === id);
  const activeUsers = () => state.users.filter((u) => u.active !== false);

  // ---------- stats ----------
  // Every weigh-in counts. Entries are in time order; the baseline is the
  // week-0 entry (or the first one, for someone who joined late), and the
  // latest entry is where they stand now.
  const byTime = (a, b) => a.week - b.week || String(a.at || "").localeCompare(String(b.at || ""));
  const entriesFor = (userId) => state.weighins.filter((w) => w.userId === userId).sort(byTime);
  function weightAt(entries, w) { let v = null; for (const e of entries) { if (e.week <= w) v = e.weight; else break; } return v; }
  const lastInWeek = (es, w) => { let r = null; for (const e of es) if (e.week === w) r = e; return r; };
  const baselineOf = (es) => es.filter((e) => e.week === 0).pop() || es[0] || null;
  const goalSign = (u) => (u.track === "gain" ? 1 : -1);
  // Chart position in weeks: the baseline sits at 0, others by their date, kept inside their week.
  function xOf(e) {
    if (e.week === 0) return 0;
    const x = e.at ? dayIndex(new Date(e.at)) / 7 : e.week;
    return Math.max(e.week - 6 / 7, Math.min(e.week, x));
  }

  function personStats(u) {
    const es = entriesFor(u.id);
    const base = baselineOf(es);
    if (!base) return { user: u, entries: es, hasStart: false };
    const g = goalSign(u);
    const latest = es[es.length - 1];
    const prior = es.length > 1 ? es[es.length - 2] : null;
    const change = latest.weight - base.weight;
    const pct = (change / base.weight) * 100;
    const logged = new Set(es.map((e) => e.week));
    let streak = 0;
    const cw = currentWeek();
    for (let w = cw; w >= 0; w--) { if (logged.has(w)) streak++; else if (w !== cw) break; }
    return {
      user: u, entries: es, hasStart: true, base, start: base.weight, latestEntry: latest, latest: latest.weight, latestWeek: latest.week,
      change, pct, score: pct * g, lbsScore: change * g, streak,
      // Most recent single step (latest vs. the weigh-in before it), in goal direction.
      step: prior ? (latest.weight - prior.weight) * g : null,
    };
  }

  // A week's result: the latest weigh-in in the week vs. where they stood before it.
  function weekStats(u, w) {
    const es = entriesFor(u.id);
    const cur = lastInWeek(es, w);
    if (!cur) return null;
    let prev = weightAt(es, w - 1);
    if (prev == null) { const b = baselineOf(es); if (b && b !== cur && b.week === w) prev = b.weight; }
    if (prev == null) return null;
    const change = cur.weight - prev;
    const pct = (change / prev) * 100;
    return { user: u, change, pct, score: pct * goalSign(u), lbsScore: change * goalSign(u), count: es.filter((e) => e.week === w).length };
  }

  const weeksWithData = () => [...new Set(state.weighins.map((w) => w.week))].filter((w) => w > 0).sort((a, b) => a - b);

  function ranked(track, wk) {
    const people = activeUsers().filter((u) => u.track === track);
    const rows = wk === "all"
      ? people.map(personStats).filter((p) => p.hasStart).map((p) => ({ user: p.user, pct: p.pct, change: p.change, score: p.score }))
      : people.map((u) => weekStats(u, wk)).filter(Boolean);
    return rows.sort((a, b) => b.score - a.score);
  }

  function groupStats(track) {
    const all = activeUsers().filter((u) => u.track === track);
    const people = all.map(personStats).filter((p) => p.hasStart);
    const totalLbs = people.reduce((s, p) => s + p.lbsScore, 0);
    const avgPct = people.length ? people.reduce((s, p) => s + p.score, 0) / people.length : 0;
    const cw = currentWeek();
    const loggedThisWeek = all.filter((u) => entriesFor(u.id).some((e) => e.week === cw)).length;
    const series = [];
    for (let w = 0; w <= cw; w++) {
      const vals = people.map((p) => { const v = weightAt(p.entries, w); return v == null ? null : ((v - p.start) / p.start) * 100 * goalSign(p.user); }).filter((v) => v != null);
      series.push(vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null);
    }
    return { people, totalLbs, avgPct, loggedThisWeek, series, count: all.length };
  }

  function highlights(w) {
    if (w < 1) return [];
    const out = [];
    for (const track of ["lose", "gain"]) {
      const top = ranked(track, w)[0];
      if (top && top.score > 0) out.push({ icon: track === "lose" ? "flame" : "dumbbell", tone: track === "lose" ? "lime" : "blue", title: `<b>${esc(top.user.name)}</b> ${track === "lose" ? "was the top loser" : "was the top gainer"}`, sub: `${signed(top.pct, "%")} · ${signed(top.change, " lb")} in ${weekLabel(w)}` });
    }
    for (const u of activeUsers()) {
      const es = entriesFor(u.id);
      const base = baselineOf(es);
      const now = lastInWeek(es, w);
      if (!base || !now || now === base) continue;
      const g = goalSign(u);
      const score = (e) => ((e.weight - base.weight) / base.weight) * 100 * g;
      // Best point reached before this week, so a dip and recovery doesn't re-award a milestone.
      const best = Math.max(0, ...es.filter((e) => e.week < w).map(score));
      const hit = C.milestones.filter((m) => best < m && score(now) >= m).pop();
      if (hit) out.push({ icon: "target", tone: "gold", title: `<b>${esc(u.name)}</b> crossed ${hit}% ${u.track === "gain" ? "gained" : "lost"}`, sub: "Milestone unlocked" });
    }
    // Comebacks: moved away from their goal last week, back toward it this week.
    const back = activeUsers().filter((u) => { const a = weekStats(u, w), b = weekStats(u, w - 1); return a && b && b.lbsScore < -0.05 && a.lbsScore > 0.05; });
    if (back.length) {
      const first = (u) => esc(u.name.split(/\s+/)[0]);
      out.push({ icon: "up", tone: "", title: `${back.length <= 3 ? back.map((u) => `<b>${first(u)}</b>`).join(", ") : `<b>${back.length} members</b>`} bounced back`, sub: "Back on track after a tough week" });
    }
    const perfect = activeUsers().filter((u) => { const wk = new Set(entriesFor(u.id).map((e) => e.week)); for (let i = 0; i <= w; i++) if (!wk.has(i)) return false; return true; });
    if (perfect.length && w >= 2) {
      const first = (u) => esc(u.name.split(/\s+/)[0]);
      const names = perfect.length <= 3 ? perfect.map((u) => `<b>${first(u)}</b>`).join(", ") : `<b>${perfect.length} members</b>`;
      out.push({ icon: "calendar", tone: "", title: `${names} ${perfect.length === 1 ? "has" : "have"} perfect attendance`, sub: perfect.length > 3 ? perfect.map(first).join(", ") : `Every weigh-in through ${weekLabel(w)}` });
    }
    return out;
  }

  // ---------- charts ----------
  // points: values by week index (null = gap). proj: optional value at index projI, drawn dashed from the last point.
  // points can also be [{ i, v }] with fractional i (one per weigh-in); span sets the x range.
  // goal (+1/-1): steps that move away from the goal get a hollow marker, so a bad day reads honestly but quietly.
  function areaChart(points, { unit = "", height = 150, id = "c", proj = null, projI = null, span = null, goal = 0 } = {}) {
    const xy = points.some((p) => p && typeof p === "object");
    const pts = xy ? points.filter((p) => p && p.v != null).sort((a, b) => a.i - b.i) : points.map((v, i) => ({ i, v })).filter((p) => p.v != null);
    if (pts.length < 2) return `<div class="empty"><span class="icon-btn">${icon("up")}</span>The trend line appears after the second weigh-in.</div>`;
    const W = 340, H = height, L = 34, R = 12, T = 20, B = 22;
    const vs = pts.map((p) => p.v).concat(proj != null ? [proj] : []);
    let lo = Math.min(...vs), hi = Math.max(...vs);
    const pad = Math.max((hi - lo) * 0.15, 0.5); lo -= pad; hi += pad;
    const maxI = Math.max(span != null ? span : xy ? 0 : points.length - 1, pts[pts.length - 1].i, projI || 0, 1);
    const x = (i) => L + (i / maxI) * (W - L - R);
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
    let len = 0;
    pts.forEach((p, k) => { if (k) len += Math.hypot(x(p.i) - x(pts[k - 1].i), y(p.v) - y(pts[k - 1].v)); });
    const line = pts.map((p, k) => (k ? "L" : "M") + x(p.i).toFixed(1) + " " + y(p.v).toFixed(1)).join(" ");
    const area = line + ` L${x(pts[pts.length - 1].i).toFixed(1)} ${H - B} L${x(pts[0].i).toFixed(1)} ${H - B} Z`;
    const grid = [0, 0.5, 1].map((f) => lo + (hi - lo) * f);
    const n = Math.floor(maxI) + 1, step = Math.ceil(n / 7);
    const last = pts[pts.length - 1];
    const projPath = proj != null && projI > last.i ? `<path d="M${x(last.i).toFixed(1)} ${y(last.v).toFixed(1)} L${x(projI).toFixed(1)} ${y(proj).toFixed(1)}" class="proj"/><circle cx="${x(projI)}" cy="${y(proj)}" r="3" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".7"/>` : "";
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Trend chart">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".26"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      ${grid.map((g) => `<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${L - 8}" y="${y(g) + 3}" class="tick" text-anchor="end">${fmt1(g)}</text>`).join("")}
      ${Array.from({ length: n }, (_, i) => (i % step === 0 || i === n - 1 ? `<text x="${x(i)}" y="${H - 4}" class="tick" text-anchor="middle">${i === 0 ? "S" : "W" + i}</text>` : "")).join("")}
      <path d="${area}" fill="url(#${id})" style="animation:fade .9s .3s both"/>
      ${projPath}
      <path d="${line}" class="line" style="--len:${Math.ceil(len) + 2}"/>
      <circle cx="${x(last.i)}" cy="${y(last.v)}" r="5" class="halo"/>
      ${pts.map((p, k) => { const away = goal && k && (p.v - pts[k - 1].v) * goal < -0.05; return `<circle cx="${x(p.i)}" cy="${y(p.v)}" r="${p === last ? 4.5 : 3}" class="pt ${p === last ? "last" : ""} ${away ? "away" : ""}"/>`; }).join("")}
      <text x="${Math.min(Math.max(x(last.i), L + 20), W - R - 4)}" y="${Math.max(y(last.v) - 13, 11)}" class="val" text-anchor="${x(last.i) > W - 60 ? "end" : "middle"}">${fmt1(last.v)}${unit}</text>
    </svg>`;
  }

  const animateRings = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    $$(".orb .arc").forEach((b) => (b.style.strokeDashoffset = b.dataset.off));
  }));

  // ---------- orb: a living signal (blurred color fields + three progress arcs) ----------
  // arcs: [{ color: "--sky", p: 0..1 }]; blobs follow the same colors, sized by progress.
  const ORB_SLOTS = [-90, 30, 150];
  function arcPath(cx, cy, r, a0, a1) {
    const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
    const s = p(a0), e = p(a1);
    return `M${s[0].toFixed(1)} ${s[1].toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)}`;
  }
  function orbHTML(arcs, center, label = "Progress") {
    let svg = `<circle cx="170" cy="170" r="128" fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="1 6"/>`;
    arcs.forEach((a, i) => {
      if (a.hide) return;
      const a0 = ORB_SLOTS[i] - 48, a1 = ORB_SLOTS[i] + 48, d = arcPath(170, 170, 154, a0, a1);
      const L = (Math.PI * 154 * 96) / 180, p = Math.max(0, Math.min(1, a.p || 0));
      svg += `<path d="${d}" fill="none" stroke="var(--line)" stroke-width="5" stroke-linecap="round"/>`;
      if (p > 0.01) svg += `<path d="${d}" class="arc" fill="none" stroke="var(${a.color})" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${L.toFixed(1)}" data-off="${(L * (1 - p)).toFixed(1)}"/>`;
    });
    return `<div class="orb" data-orb='${JSON.stringify(arcs.map((a) => [a.color, a.p || 0]))}'>
      <canvas width="560" height="560" aria-hidden="true"></canvas>
      <svg viewBox="0 0 340 340" role="img" aria-label="${esc(label)}">${svg}</svg>
      <div class="orbmid">${center}</div></div>`;
  }
  let orbRaf = 0;
  function startOrbs() {
    cancelAnimationFrame(orbRaf);
    const el = $(".orb[data-orb]"); if (!el) return;
    const cv = $("canvas", el), cx = cv.getContext("2d");
    const cs = getComputedStyle(el);
    const rgb = (v) => { v = (v || "").trim(); if (v[0] !== "#") return [120, 200, 210]; if (v.length === 4) v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3]; return [1, 3, 5].map((k) => parseInt(v.slice(k, k + 2), 16)); };
    const parts = JSON.parse(el.dataset.orb).map(([c, p]) => ({ c: rgb(cs.getPropertyValue(c)), p }));
    const mid = rgb(cs.getPropertyValue("--accent"));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (ms) => {
      const t = ms / 1000, W = cv.width, c = W / 2, R = W * 0.25;
      cx.clearRect(0, 0, W, W); cx.globalCompositeOperation = "screen";
      const blob = (q, x, y, r, al) => { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${q},${al})`); g.addColorStop(0.55, `rgba(${q},${al * 0.45})`); g.addColorStop(1, `rgba(${q},0)`); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); };
      parts.forEach((pt, i) => {
        const a = ((ORB_SLOTS[i] + t * 6 + Math.sin(t * 0.5 + i * 2) * 10) * Math.PI) / 180, dist = R * (0.5 + 0.12 * Math.sin(t * 0.7 + i));
        blob(pt.c, c + Math.cos(a) * dist, c + Math.sin(a) * dist, R * (0.8 + 0.6 * pt.p) * (1 + 0.04 * Math.sin(t * 1.1 + i)), 0.4 + 0.4 * pt.p);
      });
      blob(mid, c, c, R * 0.75, 0.32);
    };
    const loop = (ms) => { if (!el.isConnected) return; draw(ms); orbRaf = requestAnimationFrame(loop); };
    if (still || document.hidden) draw(4000); else orbRaf = requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) startOrbs(); else cancelAnimationFrame(orbRaf); });

  // ---------- calendar reminder (.ics file, no server needed) ----------
  function downloadReminders() {
    const p2 = (n) => String(n).padStart(2, "0");
    const stamp = (dt, h, m = 0) => `${dt.getFullYear()}${p2(dt.getMonth() + 1)}${p2(dt.getDate())}T${p2(h)}${p2(m)}00`;
    const cw = currentWeek();
    const firstWeek = today() < START ? 0 : cw;
    const first = weekDate(firstWeek);
    const count = Math.max(1, C.weeks - firstWeek + 1);
    const url = location.href.split(/[?#]/)[0];
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Good Wood//Weigh-ins//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      `UID:gwwlc-weighin-${C.startDate}@goodwood`, `DTSTAMP:${stamp(new Date(), 0)}`, `DTSTART:${stamp(first, 7)}`, `DTEND:${stamp(first, 7, 15)}`,
      `RRULE:FREQ=WEEKLY;COUNT=${count}`, "SUMMARY:Good Wood weigh-in", `DESCRIPTION:Step on the scale and log it: ${url}`, `URL:${url}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Good Wood weigh-in", "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    link.download = "good-wood-weigh-ins.ics"; document.body.append(link); link.click();
    setTimeout(() => link.parentNode && link.parentNode.removeChild(link), 1000);
    toast("Calendar file ready. Open it to add the reminders.");
  }

  // ---------- shell ----------
  const TABS = [["me", "home", "Home"], ["board", "trophy", "Ranks"], ["situps", "pulse", "Sit-ups"], ["group", "users", "Group"], ["shout", "feed", "Feed"]];

  function render() {
    const inApp = !!state.me && !state.admin;
    document.body.classList.toggle("no-tabs", !inApp);
    document.body.classList.toggle("track-gain", !!state.me && state.me.track === "gain" && !state.admin);
    $tabs.classList.toggle("hidden", !inApp);
    $("#brand").innerHTML = MARK + "<span>Good Wood</span>";
    $("#topRight").innerHTML = state.admin
      ? `<span class="pill warn">${icon("shield", "sm")}Commissioner</span>`
      : state.me ? `<div class="top-r">${statusPill()}<button class="me-btn" id="meBtn" aria-label="Account">${avatar(state.me, "sm")}</button></div>` : "";
    const mb = $("#meBtn"); if (mb) mb.onclick = accountSheet;
    $tabs.style.setProperty("--n", TABS.length);
    $tabs.innerHTML = TABS.map(([k, ic, l]) => `<button data-tab="${k}" class="${state.tab === k ? "active" : ""}" aria-label="${l}">${icon(ic)}<span>${l}</span></button>`).join("");
    $$("button", $tabs).forEach((b) => (b.onclick = () => { if (state.tab !== b.dataset.tab) { haptic(); state.tab = b.dataset.tab; render(); window.scrollTo({ top: 0 }); } }));

    if (state.admin) renderAdmin();
    else if (!state.me) renderLogin();
    else ({ me: renderMe, board: renderBoard, situps: renderSitups, group: renderGroup, shout: renderFeed }[state.tab] || renderMe)();
    $app.classList.toggle("quiet", state.quiet);
    if (!state.quiet) countUp();
    state.quiet = false;
    animateRings();
    startOrbs();
  }

  // Weigh-in timing for the signed-in person.
  // The current week closes on its weigh-in day; any weigh-in before then counts toward it.
  function weighInfo() {
    const cw = currentWeek();
    const before = today() < START;
    const count = state.me ? entriesFor(state.me.id).filter((e) => e.week === cw).length : 0;
    const logged = count > 0;
    const over = seasonClosed();
    const next = weekDate(cw);
    const days = Math.round((next - midnight(today())) / DAY);
    return { cw, before, logged, count, over, next, days };
  }
  const dayWord = (n) => (n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
  const longDate = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  function statusPill() {
    const w = weighInfo();
    if (w.before) { const n = Math.max(0, Math.ceil((START - today()) / DAY)); return `<span class="status"><i></i>Starts ${n <= 1 ? "tomorrow" : "in " + n + " days"}</span>`; }
    if (w.over) return `<span class="status live"><i></i>Season complete</span>`;
    if (w.logged) return `<span class="status live"><i></i>${w.cw === 0 ? "Baseline locked" : weekLabel(w.cw) + " logged"}</span>`;
    if (w.cw === 0) return `<span class="status due"><i></i>Weigh-in open</span>`;
    return `<span class="status due"><i></i>${w.days <= 0 ? "Weigh-in due today" : weekLabel(w.cw) + " due " + w.next.toLocaleDateString(undefined, { weekday: "short" })}</span>`;
  }

  async function accountSheet() {
    const u = state.me;
    await sheet({
      title: `<div class="row" style="gap:14px">${avatar(u, "lg")}<div><div>${esc(u.name)}</div><div class="eyebrow" style="margin-top:4px">${trackName(u.track)} track</div></div></div>`,
      body: `${switchRow(!!u.showWeight, "Share my weight", privacySub(!!u.showWeight))}
        <button type="button" class="menu-item" id="mPin">${icon("key")}Change PIN</button><button type="button" class="menu-item danger" id="mOut">${icon("logout")}Log out</button>`,
      actions: [{ label: "Close" }],
      onMount: (el, close) => {
        bindPrivacySwitch(el);
        $("#mPin", el).onclick = () => { close(null); setTimeout(changePin, 320); };
        $("#mOut", el).onclick = () => { close(null); localStorage.removeItem(SESSION); S.logout && S.logout(); state.me = null; state.tab = "me"; render(); };
      },
    });
  }

  // ---------- weight privacy ----------
  const canSeeWeight = (u) => !!u && (u.showWeight || (state.me && u.id === state.me.id) || state.admin);
  const switchRow = (checked, title, sub) => `<label class="switch-row"><div><div class="sw-title">${title}</div><div class="sw-sub">${sub}</div></div><span class="switch"><input type="checkbox" name="show" ${checked ? "checked" : ""}><i></i></span></label>`;
  const privacySub = (on) => on ? "Everyone can see your actual weight on your profile and in Ranks." : "Others see only your % and lbs changed. Your actual weight stays with you and the commissioner.";

  function bindPrivacySwitch(el) {
    const cb = $("input[name=show]", el); if (!cb) return;
    cb.onchange = async () => {
      haptic();
      const on = cb.checked;
      $(".sw-sub", el).textContent = privacySub(on);
      try { await S.setPrivacy(state.me.id, on); await refresh(); toast(on ? "Your weight is now visible to the group" : "Your weight is now private"); render(); }
      catch (e) { cb.checked = !on; $(".sw-sub", el).textContent = privacySub(!on); toast(e.message, "err"); }
    };
  }

  function privacySheet() {
    const on = !!state.me.showWeight;
    return sheet({
      title: "Weight privacy",
      desc: "Choose whether the group can see your actual weight. Rankings always use % change either way.",
      body: switchRow(on, "Share my weight", privacySub(on)),
      actions: [{ label: "Done" }],
      onMount: bindPrivacySwitch,
    });
  }

  function personSheet(u) {
    const p = personStats(u);
    const see = canSeeWeight(u);
    const first = esc(u.name.split(/\s+/)[0]);
    const span = Math.max(currentWeek(), p.latestWeek || 0);
    const weights = p.entries.map((e) => ({ i: xOf(e), v: e.weight }));
    const pcts = p.hasStart ? p.entries.map((e) => ({ i: xOf(e), v: ((e.weight - p.start) / p.start) * 100 })) : [];
    const board = ranked(u.track, "all");
    const rk = board.findIndex((x) => x.user.id === u.id);
    return sheet({
      title: `<div class="row" style="gap:14px">${avatar(u, "lg")}<div><div>${esc(u.name)}</div><div class="eyebrow" style="margin-top:4px">${trackName(u.track)} track${rk >= 0 ? ` · Rank ${rk + 1} of ${board.length}` : ""}</div></div></div>`,
      body: p.hasStart ? `
        <div class="tiles">
          <div class="tile"><div class="eyebrow">Total</div><b class="num ${tone(p.score, p.pct)}">${signed(p.pct)}<small>%</small></b></div>
          <div class="tile"><div class="eyebrow">Change</div><b class="num">${signed(p.change)}<small>lb</small></b></div>
          <div class="tile"><div class="eyebrow">Streak</div><b class="num">${p.streak}<small>wk</small></b></div>
        </div>
        ${see ? `<div class="tiles" style="grid-template-columns:1fr 1fr;margin-top:10px">
          <div class="tile"><div class="eyebrow">Start</div><b class="num">${fmt1(p.start)}<small>lb</small></b></div>
          <div class="tile"><div class="eyebrow">Current</div><b class="num">${fmt1(p.latest)}<small>lb</small></b></div>
        </div>` : ""}
        <div class="eyebrow" style="margin:18px 0 8px">${see ? "Weight trend" : "% change trend"}</div>
        <div class="${u.track === "gain" ? "scope-gain" : "scope-lose"}">${see ? areaChart(weights, { id: "ps", span, goal: goalSign(u) }) : areaChart(pcts, { id: "ps", unit: "%", span, goal: goalSign(u) })}</div>
        ${see ? "" : `<p class="note">${icon("lock", "sm")}${first} keeps their actual weight private.</p>`}`
        : `<div class="empty"><span class="icon-btn">${icon("scale")}</span>${first} hasn't logged a starting weight yet.</div>`,
      actions: [{ label: "Close" }],
    });
  }

  async function changePin() {
    const r = await sheet({
      title: "Change PIN", desc: "Use at least 4 digits. You'll use it next time you log in.",
      body: `<label class="field"><span>New PIN</span><input class="input" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" required autocomplete="new-password"></label>`,
      actions: [{ label: "Cancel" }, { label: "Save PIN", kind: "primary", value: "ok", submit: true }],
    });
    if (!r) return;
    try { await S.updateUser(state.me.id, { pin: r.pin }); toast("PIN updated"); } catch (e) { toast(e.message, "err"); }
  }

  // ---------- login ----------
  function renderLogin() {
    const before = today() < START;
    const cw = currentWeek();
    const startTxt = START.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    const arcs = [
      { color: "--mint", p: before ? 0.15 : Math.max(0.15, cw / C.weeks) },
      { color: "--sky", p: 0.55 },
      { color: "--violet", p: 0.4 },
    ].map((a) => ({ ...a, hide: true }));
    $app.innerHTML = `
      <section class="login-hero">
        ${orbHTML(arcs, MARK, "Good Wood")}
        <div class="when">${before ? `Starts ${startTxt}` : `${weekLabel(cw)} of ${C.weeks} · in progress`}</div>
        <h1>Good Wood<span>Weight Loss Challenge</span></h1>
        <p>${C.weeks} weeks. Weekly weigh-ins. Ranked by percent, so every body competes evenly.</p>
        ${before ? `<div class="countdown" id="cd"></div>` : ""}
      </section>
      <form id="loginForm" class="card lit stack" style="--i:2; margin-top:22px" autocomplete="on">
        <label class="field"><span>Name</span><input class="input" name="name" autocomplete="username" autocapitalize="words" required placeholder="Your name"></label>
        <label class="field"><span>PIN</span><input class="input" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="current-password" required placeholder="4+ digits"></label>
        <button class="btn primary block">Log in</button>
        <p class="dim" style="font-size:12.5px;text-align:center">Your PIN comes from the commissioner.</p>
      </form>
      ${installCard()}
      <p style="text-align:center;margin:18px 0 8px"><a href="#" id="adminLink" class="link">${icon("shield", "sm")}Commissioner access</a></p>`;
    if (before) tickCountdown();
    $("#loginForm").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      await busy($("button", e.target), async () => {
        try {
          const u = await S.login(f.get("name"), f.get("pin"));
          localStorage.setItem(SESSION, u.id); state.me = u; state.tab = "me"; await refresh(); haptic(); render(); toast(`Welcome back, ${u.name.split(/\s+/)[0]}`);
        } catch (err) { toast(err.message, "err"); }
      });
    };
    $("#adminLink").onclick = (e) => { e.preventDefault(); adminGate(); };
  }

  function tickCountdown() {
    const el = $("#cd"); if (!el) return;
    const ms = Math.max(0, START - new Date());
    const d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
    el.innerHTML = [[d, "days"], [h, "hours"], [m, "min"], [s, "sec"]].map(([v, l]) => `<div><b>${String(v).padStart(2, "0")}</b><small>${l}</small></div>`).join("");
    clearTimeout(tickCountdown._t); tickCountdown._t = setTimeout(tickCountdown, 1000);
  }

  function installCard() {
    if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) return "";
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    return `<section class="card install" style="--i:3">
      <span class="icon-btn">${icon("share")}</span>
      <div><b>Install on your phone</b><p>${ios ? "In Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>." : "In your browser menu, tap <b>Install app</b> or <b>Add to Home screen</b>."}</p></div>
    </section>`;
  }

  // ---------- home ----------
  // Derived, read-only insights for one person (no extra data stored).
  function insights(p) {
    if (!p.hasStart) return null;
    const g = goalSign(p.user);
    const weekly = [];
    const weeks = [...new Set(p.entries.map((e) => e.week))].filter((w) => w >= 1);
    weeks.forEach((w) => { const s = weekStats(p.user, w); if (s) weekly.push({ week: w, lbs: s.change * g }); });
    const best = weekly.length ? weekly.reduce((a, b) => (b.lbs > a.lbs ? b : a)) : null;
    const lastWk = weekly.length ? weekly[weekly.length - 1] : null;
    const span = xOf(p.latestEntry);
    const perWeek = span >= 1 ? p.lbsScore / span : null;
    // Only project a finish when the trend points toward the goal.
    const projPct = span >= 2 && p.latestWeek < C.weeks && p.score > 0 ? (p.pct / span) * C.weeks : null;
    const projWeight = projPct != null ? p.start * (1 + projPct / 100) : null;
    const nextM = C.milestones.find((m) => m > p.score + 1e-9);
    const prevM = C.milestones.filter((m) => m <= p.score + 1e-9).pop() || 0;
    const toNext = nextM != null ? Math.max(0, (p.start * nextM) / 100 - p.lbsScore) : null;
    const mFrac = nextM != null ? Math.max(0, Math.min(1, (p.score - prevM) / (nextM - prevM))) : 1;
    return { weekly, best, lastWk, perWeek, projPct, projWeight, nextM, prevM, toNext, mFrac };
  }

  // Supportive line for a step away from the goal. Honest number, no shame words.
  const awayWord = (u) => (u.track === "gain" ? "down" : "up");
  const swingNote = "Water, salt, sleep and training can swing the scale a few pounds in a day";

  function renderMe() {
    const u = state.me;
    const p = personStats(u);
    const ins = insights(p);
    const wi = weighInfo();
    const cw = wi.cw;
    const g = goalSign(u);
    // Start week: saving again corrects the baseline. After that, a second
    // save on the same day fixes that day's entry; any other day adds one.
    const editing = cw === 0 ? p.entries.find((e) => e.week === 0) || null
      : p.entries.filter((e) => e.week === cw && e.at && sameDay(new Date(e.at), today())).pop() || null;
    const ref = p.entries.filter((e) => e !== editing).pop() || null;
    const goalWord = u.track === "gain" ? "gained" : "lost";
    const dirWord = u.track === "gain" ? "Up" : "Down";
    const span = Math.max(cw, p.latestWeek || 0);
    const points = p.entries.map((e) => ({ i: xOf(e), v: e.weight }));
    const board = ranked(u.track, "all");
    const rankIdx = board.findIndex((x) => x.user.id === u.id);
    const rankTxt = rankIdx >= 0 ? `rank ${rankIdx + 1} of ${board.length} on the ${trackName(u.track).toLowerCase()} track` : "";
    const first = esc(u.name.split(/\s+/)[0]);
    const attended = new Set(p.entries.map((e) => e.week)).size;
    const stepAway = p.step != null && p.step < -0.05;

    // Signal copy: lead with what is working, then the next step. No shame words.
    let head, read;
    if (!p.hasStart) {
      head = `Lock in your starting weight, ${first}.`;
      read = "It sets your baseline for all " + C.weeks + " weeks. Only you and the commissioner see the number; everyone else sees percent change.";
    } else if (p.entries.length === 1) {
      head = `Baseline locked at <em class="num">${fmt1(p.start)} lb</em>.`;
      read = `Weigh in as often as you like from here. Every weigh-in updates your progress, and ${weekLabel(Math.max(1, cw)).toLowerCase()} closes ${longDate(weekDate(Math.max(1, cw)))}.`;
    } else if (p.lbsScore > 0.05) {
      head = `${dirWord} <em class="num">${fmt1(p.lbsScore)} lb</em> since the start.`;
      read = `That is ${fmt1(Math.abs(p.pct))}% ${goalWord}${rankTxt ? ", " + rankTxt : ""}.` +
        (p.step == null ? "" : p.step > 0.05 ? ` Your latest weigh-in moved ${fmt1(p.step)} lb the right way.`
          : stepAway ? ` Your latest was ${awayWord(u)} ${fmt1(-p.step)} lb, which is normal day-to-day noise. The trend is what counts.`
          : " Your latest weigh-in held steady.");
    } else if (p.lbsScore < -0.05) {
      head = p.step != null && p.step > 0.05 ? `Climbing back, ${first}.` : `Tough stretch. It happens, ${first}.`;
      read = `You are ${awayWord(u)} ${fmt1(-p.lbsScore)} lb (${signed(p.pct, "%")}) from your baseline${rankTxt ? ", " + rankTxt : ""}. ` +
        `${swingNote}, so one reading is not a verdict. Your next weigh-in counts just as much as this one.`;
    } else {
      head = "Holding right at your baseline.";
      read = `Every weigh-in updates your progress, and weekly ranks reset each week, so one good week puts you on the board.`;
    }
    let focus;
    if (wi.over) focus = ["Season complete", "The final weigh-in window has closed. Check Ranks for the final standings."];
    else if (cw === 0) focus = !p.hasStart ? ["Next move", "Log your starting weight below to get on the board."]
      : ["Next weigh-in", `Week 1 closes ${longDate(weekDate(1))}. Weigh in any day before then; your latest one sets your week.`];
    else if (!wi.logged) focus = ["Next move", `Weigh in for ${weekLabel(cw)} by ${longDate(wi.next)}${wi.days > 0 ? ", " + dayWord(wi.days) : ""}. Your latest weigh-in that week sets your weekly result.`];
    else if (ins && ins.nextM != null && p.entries.length > 1) focus = ["Next milestone", `${fmt1(ins.toNext)} lb to ${ins.nextM}% ${goalWord}. ${weekLabel(cw)} closes ${longDate(wi.next)}, ${dayWord(wi.days)}.`];
    else focus = ["This week", `${weekLabel(cw)} closes ${longDate(wi.next)}, ${dayWord(wi.days)}.`];

    const arcs = [
      { color: "--sky", p: cw / C.weeks },
      { color: "--accent", p: attended / (cw + 1) },
      { color: "--violet", p: ins ? ins.mFrac : 0 },
    ];
    const center = p.hasStart
      ? `<b class="num ${tone(p.score, p.pct)}" style="color:${Math.abs(p.pct) < 0.05 ? "var(--ink)" : ""}">${sign(p.pct)}${fmt1(Math.abs(p.pct))}<small>%</small></b><span>total change</span>`
      : `<b class="num">${cw === 0 ? "W0" : "W" + cw}</b><span>of ${C.weeks} weeks</span>`;
    const showMile = ins && ins.nextM != null && p.entries.length > 1;
    const gauges = [
      ["--sky", "Season", cw === 0 ? "Start" : "Wk " + cw, `of ${C.weeks}`],
      ["--accent", "Rank", rankIdx >= 0 ? rankIdx + 1 : "–", rankIdx >= 0 ? `of ${board.length}` : ""],
      ["--violet", showMile ? `To ${ins.nextM}%` : "Streak", showMile ? fmt1(ins.toNext) : p.streak, showMile ? "lb" : p.streak === 1 ? "wk" : "wks"],
    ];
    const weekCount = p.entries.filter((e) => e.week === cw).length;
    const pill = cw === 0
      ? (editing ? `<span class="pill accent">${icon("check", "sm")}Logged</span>` : `<span class="pill warn live"><span class="dot"></span>Due</span>`)
      : weekCount ? `<span class="pill accent">${icon("check", "sm")}${weekCount} this week</span>`
      : `<span class="pill warn live"><span class="dot"></span>${wi.days <= 0 ? "Due today" : "Due " + wi.next.toLocaleDateString(undefined, { weekday: "short" })}</span>`;

    const form = wi.over ? "" : `
      <form id="wForm" class="card lit" style="--i:1">
        <div class="card-head">
          <div><div class="card-title">${cw === 0 ? "Starting weigh-in" : "Log a weigh-in"}</div><div class="sub">${cw === 0 ? longDate(START) : `${weekLabel(cw)} · closes ${longDate(wi.next)}`}</div></div>
          ${pill}
        </div>
        <div class="weigh">
          <button type="button" class="step" data-step="-0.2" aria-label="Decrease">${icon("minus")}</button>
          <div class="weigh-input"><input name="weight" type="number" step="0.1" min="50" max="700" inputmode="decimal" placeholder="${ref ? fmt1(ref.weight) : "000.0"}" value="${editing ? fmt1(editing.weight) : ""}" aria-label="Weight in pounds"><span>lb</span></div>
          <button type="button" class="step" data-step="0.2" aria-label="Increase">${icon("plus")}</button>
        </div>
        <div class="weigh-live num" id="wLive" aria-live="polite"></div>
        <button class="btn primary block">${editing ? (cw === 0 ? "Update starting weight" : "Update today's weigh-in") : "Save weigh-in"}</button>
        ${ref ? `<p class="hint">Last: <span class="num">${fmt1(ref.weight)} lb</span> (${entryDate(ref)})${cw > 0 ? ". Weigh in as often as you like; every one counts." : ""}</p>` : ""}
      </form>`;

    $app.innerHTML = `<div class="stack">
      <section class="signal">
        ${orbHTML(arcs, center, "Season, attendance and milestone progress")}
        <div class="say">
          <div class="when">${longDate(today())} · ${cw === 0 ? "Starting week" : weekLabel(cw) + " of " + C.weeks}</div>
          <h1>${head}</h1>
          <p class="read">${read}</p>
          <div class="focus">${icon("target")}<div><small>${focus[0]}</small><span>${focus[1]}</span></div></div>
          <div class="gauges">${gauges.map(([c, k, v, sfx], i) => `<div class="gauge" style="--i:${i}"><div class="k"><i style="background:var(${c})"></i>${k}</div><div class="v num">${v} <span>${sfx}</span></div></div>`).join("")}</div>
        </div>
      </section>

      ${form}

      ${situpMini()}

      ${p.hasStart ? `
      <div class="sech" style="--i:2"><h2>Your trend</h2><p>${trackName(u.track)} track · ${u.showWeight ? "weight shared" : "weight private"}</p></div>
      <section class="card glow" style="--i:3">
        <div class="kv" style="margin-bottom:16px">
          <div><div class="k">Avg per week</div><div class="v num">${ins.perWeek != null ? signed(ins.perWeek * g) + " lb" : "–"}</div></div>
          <div><div class="k">Best week</div><div class="v num">${ins.best && ins.best.lbs > 0.05 ? signed(ins.best.lbs * g) + " lb" : "–"}</div></div>
          <div><div class="k">On pace for</div><div class="v num">${ins.projPct != null ? signed(ins.projPct) + "%" : "–"}</div></div>
        </div>
        ${areaChart(points, { id: "meC", span, goal: g, proj: ins.projWeight, projI: ins.projWeight != null ? C.weeks : null })}
        <p class="note">${icon("info", "sm")}<span>Every weigh-in is plotted.${points.length > 1 ? ` Rose points are readings that moved ${awayWord(u)}. They count, and no single one is the whole story.` : ""}${ins.projPct != null ? ` Dashed line: where your current pace lands by Week ${C.weeks}.` : ""}</span></p>
      </section>
      <section class="card" style="--i:4">
        <div class="card-head"><div class="card-title">History</div><button type="button" id="privBtn" class="pill ${u.showWeight ? "accent" : ""}">${icon(u.showWeight ? "eye" : "lock", "sm")}${u.showWeight ? "Shared" : "Private"}</button></div>
        <ul class="list">
          ${p.entries.map((e, k) => ({ e, prev: k ? p.entries[k - 1] : null })).reverse().map(({ e, prev }) => {
            const d = prev == null ? null : e.weight - prev.weight;
            const cls = d == null || Math.abs(d) < 0.05 ? "" : d * g > 0 ? "good" : "bad";
            const isResult = e.week > 0 && lastInWeek(p.entries, e.week) === e && p.entries.some((x) => x.week === e.week && x !== e);
            return `<li><div class="grow"><div style="font-weight:500">${entryDate(e)}</div><div class="sub" style="font-size:12px">${e.week === 0 ? shortDate(START) : weekLabel(e.week) + (isResult ? " · week result" : "")}</div></div><span class="num">${fmt1(e.weight)} lb</span><span class="delta ${cls}">${d == null ? "Base" : signed(d)}</span>${e.week > 0 && !wi.over ? `<button type="button" class="icon-btn sm-btn" data-delw="${e.id}" aria-label="Delete this weigh-in">${icon("trash", "sm")}</button>` : ""}</li>`;
          }).join("")}
        </ul>
      </section>` : ""}

      ${wi.over ? "" : `<section class="card install" style="--i:5">
        <span class="icon-btn">${icon("bell")}</span>
        <div class="grow"><b>Never miss a weigh-in</b><p>Adds a weekly ${START.toLocaleDateString(undefined, { weekday: "long" })} 7:00 AM reminder to your phone's calendar.</p>
        <button type="button" class="btn sm" id="calBtn" style="margin-top:10px">${icon("calendar", "sm")}Add to calendar</button></div>
      </section>`}
    </div>`;

    bindSitupMini();
    const pb = $("#privBtn"); if (pb) pb.onclick = privacySheet;
    const cb = $("#calBtn"); if (cb) cb.onclick = downloadReminders;
    $$("[data-delw]").forEach((b) => (b.onclick = async () => {
      const e = p.entries.find((x) => x.id === b.dataset.delw); if (!e) return;
      if (!(await confirmSheet("Delete this weigh-in?", `<b class="num">${fmt1(e.weight)} lb</b> on ${entryDate(e)}. Your progress recalculates from the weigh-ins that remain.`, "Delete", "danger"))) return;
      try { await S.deleteMyWeighin(u.id, e.id); await refresh(); toast("Weigh-in deleted"); render(); } catch (err) { toast(err.message, "err"); }
    }));
    if (wi.over) return;
    const input = $("input[name=weight]");
    const live = $("#wLive");
    const updLive = () => {
      const v = parseFloat(input.value);
      if (!ref || !(v > 50 && v < 700)) { live.innerHTML = ""; return; }
      const d = v - ref.weight, good = d * g > 0.04, flat = Math.abs(d) < 0.05;
      const tot = p.hasStart && cw > 0 ? ((v - p.start) / p.start) * 100 : null;
      live.innerHTML = `<b style="color:${flat ? "var(--dim)" : good ? "var(--accent)" : "var(--bad)"}">${flat ? "No change" : signed(d, " lb")}</b> vs last weigh-in${tot != null ? ` · ${signed(tot, "%")} total` : ""}`;
    };
    input.oninput = updLive; updLive();
    $$("[data-step]").forEach((b) => (b.onclick = () => {
      const base = parseFloat(input.value) || parseFloat(input.placeholder) || 0;
      if (!base) return input.focus();
      input.value = fmt1(base + parseFloat(b.dataset.step)); haptic(); updLive();
    }));
    $("#wForm").onsubmit = async (e) => {
      e.preventDefault();
      const v = parseFloat(input.value);
      if (!(v > 50 && v < 700)) { toast("Enter your weight in pounds", "err"); return input.focus(); }
      if (ref && Math.abs(v - ref.weight) / ref.weight > 0.06) {
        const ok = await confirmSheet("Double-check that number", `That's <b class="num">${signed(v - ref.weight, " lb")}</b> since your last weigh-in. Save <b class="num">${fmt1(v)} lb</b>?`, "Save it");
        if (!ok) return;
      }
      let saved = false;
      await busy($("button.primary", e.target), async () => {
        try { await S.upsertWeighin(u.id, cw, v, { ...(editing && cw > 0 ? { id: editing.id } : {}), ...(TODAY_OVERRIDE ? { at: today().toISOString() } : {}) }); await refresh(); haptic(); saved = true; render(); }
        catch (err) { toast(err.message, "err"); }
      });
      if (saved) savedSheet(cw, v, !!editing, ref);
    };
  }

  // Result card after a weigh-in is saved. ref = the weigh-in before this one.
  function savedSheet(w, v, updated, ref) {
    const u = state.me; if (!u) return;
    const p = personStats(u);
    const g = goalSign(u);
    const board = ranked(u.track, "all");
    const rk = board.findIndex((x) => x.user.id === u.id);
    const d = ref && w > 0 ? v - ref.weight : null;
    const good = d != null && d * g > 0.04;
    const away = d != null && d * g < -0.04;
    const ins = insights(p);
    const wk = w > 0 ? weekStats(u, w) : null;
    let big, cap;
    if (d == null) { big = `${fmt1(v)}<small> lb</small>`; cap = "Baseline set. Every weigh-in from here updates your progress."; }
    else {
      big = `<span style="color:${Math.abs(d) < 0.05 ? "var(--ink)" : good ? "var(--accent)" : "var(--bad)"}">${Math.abs(d) < 0.05 ? "0.0" : signed(d)}<small> lb</small></span>`;
      cap = `${signed(p.pct, "%")} total${rk >= 0 ? ` · rank ${rk + 1} of ${board.length}` : ""}${wk ? `<br>${weekLabel(w)} so far: ${signed(wk.change, " lb")}` : ""}`;
    }
    const extra = away
      ? `<p class="hint">${swingNote}. This one counts, and so will the next. Keep logging.</p>`
      : ins && ins.nextM != null && d != null ? `<p class="hint">${fmt1(ins.toNext)} lb to your ${ins.nextM}% milestone.</p>` : "";
    return sheet({
      title: "",
      body: `<div class="result"><div class="badge">${icon("check")}</div><div class="eyebrow">${updated ? "Updated" : "Saved"} · ${w === 0 ? "Start" : weekLabel(w)}${d != null ? " · vs last weigh-in" : ""}</div><div class="big num">${big}</div><div class="cap num">${cap}</div>${extra}</div>`,
      actions: [{ label: "Done", kind: "primary" }],
    });
  }

  // ---------- leaderboard ----------
  // Overall order as of week w (each person's latest weigh-in at or before w).
  function standingsAt(track, w) {
    return activeUsers().filter((u) => u.track === track).map((u) => {
      const es = entriesFor(u.id); const st = baselineOf(es);
      const v = weightAt(es, w); if (!st || v == null || st.week > w) return null;
      return { id: u.id, score: ((v - st.weight) / st.weight) * 100 * goalSign(u) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).map((r) => r.id);
  }

  function renderBoard() {
    const weeks = weeksWithData();
    if (state.boardTrack == null) state.boardTrack = state.me.track;
    if (state.boardWeek == null || (state.boardWeek !== "all" && !weeks.includes(state.boardWeek))) state.boardWeek = weeks.length ? weeks[weeks.length - 1] : "all";
    const wk = state.boardWeek, track = state.boardTrack;
    document.body.classList.toggle("track-gain", track === "gain");
    const rows = ranked(track, wk);
    const maxAbs = Math.max(...rows.map((r) => Math.abs(r.pct)), 0.1);
    const podium = rows.length >= 3 ? rows.slice(0, 3) : [];
    const rest = podium.length ? rows.slice(3) : rows;
    // Movement vs. the week before the latest weigh-in (overall view only).
    const lw = weeks[weeks.length - 1];
    const prevOrder = wk === "all" && lw >= 1 ? standingsAt(track, lw - 1) : null;
    const move = (r, i) => {
      if (!prevOrder) return "";
      const was = prevOrder.indexOf(r.user.id);
      if (was < 0) return `<div class="mv s">new</div>`;
      const d = was - i;
      return d > 0 ? `<div class="mv u">${icon("caretUp", "xs")}${d}</div>` : d < 0 ? `<div class="mv d">${icon("caretDown", "xs")}${-d}</div>` : `<div class="mv s">–</div>`;
    };
    const wtag = (u) => { const ps = personStats(u); return canSeeWeight(u) && ps.hasStart ? `<span class="wt num">${fmt1(ps.latest)} lb</span>` : `<span class="wt" aria-label="Weight private">${icon("lock", "sm")}</span>`; };
    const row = (r, i, k) => `<div class="rank-row tap ${r.user.id === state.me.id ? "me" : ""}" style="--i:${k}" data-person="${r.user.id}" role="button" tabindex="0">
        <div class="rk num">${i + 1}${move(r, i)}</div>${avatar(r.user)}
        <div style="min-width:0"><div class="nm-row"><span class="nm">${esc(r.user.name)}</span>${wtag(r.user)}</div><div class="meter"><i class="${r.score < 0 && Math.abs(r.pct) >= 0.05 ? "neg" : ""}" style="width:${Math.max(4, (Math.abs(r.pct) / maxAbs) * 100)}%"></i></div></div>
        <div class="v"><b class="num ${tone(r.score, r.pct)}">${signed(r.pct, "%")}</b><small class="num">${signed(r.change, " lb")}</small></div>
      </div>`;
    const pod = (r, place, i) => r ? `<div class="pod tap p${place}" style="--i:${i}" data-person="${r.user.id}" role="button" tabindex="0">${avatar(r.user, place === 1 ? "lg" : "")}<div class="nm">${esc(r.user.name)}</div><div class="pc num ${tone(r.score, r.pct)}">${signed(r.pct, "%")}</div><div class="base">${place}</div></div>` : "";
    const me = rows.findIndex((r) => r.user.id === state.me.id);

    $app.innerHTML = `<div class="stack">
      <div class="sech" style="--i:0;margin-top:4px"><h2>Ranks</h2><p>${wk === "all" ? "Overall standings" : weekLabel(wk) + " results"}${me >= 0 && track === state.me.track ? ` · you are ${me + 1} of ${rows.length}` : ""}</p></div>
      <section class="card" style="--i:1">
        <div class="seg" data-pos="${track === "gain" ? 1 : 0}"><span class="thumb"></span>
          <button data-track="lose" class="${track === "lose" ? "on" : ""}">${icon("down", "sm")}Lose</button>
          <button data-track="gain" class="${track === "gain" ? "on" : ""}">${icon("up", "sm")}Gain</button>
        </div>
        <div class="chips">
          <button class="chip ${wk === "all" ? "on" : ""}" data-week="all">Overall</button>
          ${weeks.slice().reverse().map((w) => `<button class="chip ${wk === w ? "on" : ""}" data-week="${w}">Week ${w}</button>`).join("")}
        </div>
      </section>
      <section class="card glow" style="--i:2">
        <div class="card-head"><div class="card-title">${icon("trophy")}${wk === "all" ? "Since the start" : weekLabel(wk)}</div><span class="eyebrow">${rows.length} ranked</span></div>
        ${rows.length ? `
          ${podium.length ? `<div class="podium">${pod(podium[1], 2, 1)}${pod(podium[0], 1, 0)}${pod(podium[2], 3, 2)}</div>` : ""}
          ${rest.length ? `<div style="margin-top:${podium.length ? 16 : 0}px">${rest.map((r, k) => row(r, rows.indexOf(r), k)).join("")}</div>` : ""}
        ` : `<div class="empty"><span class="icon-btn">${icon("trophy")}</span>${wk === "all" ? "Rankings appear once starting weights are in." : "No weigh-ins for this week yet."}</div>`}
        <p class="note">${icon("info", "sm")}<span>Tap anyone for their profile. Ranked by % ${track === "gain" ? "gained" : "lost"}${wk === "all" ? " since the start, using each person's latest weigh-in" : ` during ${weekLabel(wk).toLowerCase()}: their latest weigh-in that week vs. where they stood before it`}, so every body size competes evenly.${wk !== "all" && wk === currentWeek() && !seasonClosed() ? ` This week is live and updates with every weigh-in until it closes ${longDate(weekDate(wk))}.` : ""}${prevOrder ? ` Arrows show movement since ${weekLabel(lw - 1).toLowerCase()}.` : ""}</span></p>
      </section>
    </div>`;
    $$("[data-person]").forEach((b) => (b.onclick = () => { haptic(); personSheet(userById(b.dataset.person)); }));
    $$("[data-track]").forEach((b) => (b.onclick = () => { if (state.boardTrack !== b.dataset.track) { haptic(); state.boardTrack = b.dataset.track; render(); } }));
    $$("[data-week]").forEach((b) => (b.onclick = () => { haptic(); state.boardWeek = b.dataset.week === "all" ? "all" : +b.dataset.week; render(); }));
  }

  // ---------- group ----------
  function renderGroup() {
    const cw = currentWeek();
    const L = groupStats("lose"), G = groupStats("gain");
    const before = today() < START;
    const daysLeft = Math.max(0, Math.ceil((weekDate(C.weeks) - today()) / DAY));
    const everyone = activeUsers();
    const loggedNow = everyone.filter((u) => entriesFor(u.id).some((e) => e.week === cw)).length;
    const combinedLbs = Math.max(L.totalLbs, 0) + Math.max(G.totalLbs, 0);
    const block = (g, track, i) => `
      <section class="card glow scope-${track}" style="--i:${i};--c:var(--accent)">
        <div class="card-head">
          <div class="track-tag card-title"><span class="sw" style="background:var(--accent)"></span>${trackName(track)} track</div>
          <span class="eyebrow">${g.count} ${g.count === 1 ? "member" : "members"}</span>
        </div>
        <div class="big num" style="position:relative;z-index:1">${fmt1(Math.abs(g.totalLbs))} <span>lb ${g.totalLbs < -0.05 ? `net ${track === "gain" ? "lost" : "gained"} so far` : `${track === "gain" ? "gained" : "lost"} together`}</span></div>
        <div class="kv" style="margin:14px 0 16px">
          <div><div class="k">Avg change</div><div class="v num">${signed(g.avgPct * (track === "gain" ? 1 : -1), "%")}</div></div>
          <div><div class="k">Logged</div><div class="v num">${g.loggedThisWeek} <span class="muted" style="font-weight:400">of ${g.count}</span></div></div>
          <div><div class="k">Toward goal</div><div class="v num">${g.people.filter((p) => p.lbsScore > 0.05).length} <span class="muted" style="font-weight:400">of ${g.people.length}</span></div></div>
        </div>
        <div class="eyebrow" style="margin-bottom:6px;position:relative;z-index:1">Avg % ${track === "gain" ? "gained" : "lost"} by week</div>
        ${areaChart(g.series, { unit: "%", id: "g" + track, height: 130 })}
      </section>`;
    // Attendance weave: one dot per person per week. Filled = logged, colored by direction for their track.
    const cols = Array.from({ length: C.weeks + 1 }, (_, i) => i);
    let k = 0;
    const weaveRows = everyone.slice().sort((a, b) => a.name.localeCompare(b.name)).map((u) => {
      const es = entriesFor(u.id);
      const cells = cols.map((w) => {
        k++;
        if (w > cw) return `<td><span class="d fut"></span></td>`;
 const e = lastInWeek(es, w);
        if (!e) return `<td><span class="d miss" style="--k:${k}" title="${esc(u.name)}: no weigh-in ${weekLabel(w)}"></span></td>`;
        const prev = weightAt(es, w - 1);
        const d = prev == null ? null : (e.weight - prev) * goalSign(u);
        const cls = d == null || Math.abs(d) < 0.05 ? "flat" : d > 0 ? "" : "away";
        return `<td><span class="d ok ${cls}" style="--k:${k}" title="${esc(u.name)}: logged ${weekLabel(w)}"></span></td>`;
      }).join("");
      return `<tr class="scope-${u.track}"><td class="nm">${esc(u.name.split(/\s+/)[0])}</td>${cells}</tr>`;
    }).join("");
    const missing = everyone.filter((u) => !entriesFor(u.id).some((e) => e.week === cw));
    $app.innerHTML = `<div class="stack">
      <div class="sech" style="--i:0;margin-top:4px"><h2>Group</h2><p>${everyone.length} in the challenge</p></div>
      <section class="card lit glow" style="--i:1;--c:var(--sky)">
        <div class="row between" style="position:relative;z-index:1;align-items:flex-end">
          <div><div class="eyebrow">${before ? "Pre-season" : "Season progress"}</div><div class="big num" style="margin-top:4px">${cw === 0 ? "Start" : "Week " + cw} <span>of ${C.weeks}</span></div></div>
          <div style="text-align:right"><div class="eyebrow">${before ? "Starts" : "Days left"}</div><div class="big num" style="margin-top:4px;font-size:28px">${before ? shortDate(START) : daysLeft}</div></div>
        </div>
        <div class="progress"><i style="width:${Math.max(2, (cw / C.weeks) * 100)}%"></i></div>
        <div class="kv" style="margin-top:16px">
          <div><div class="k">Moved together</div><div class="v num">${fmt1(combinedLbs)} lb</div></div>
          <div><div class="k">Weighed in</div><div class="v num">${loggedNow} <span class="muted" style="font-weight:400">of ${everyone.length}</span></div></div>
          <div><div class="k">${cw === 0 ? "Week 1 closes" : weekLabel(cw) + " closes"}</div><div class="v num">${shortDate(weekDate(Math.max(1, cw)))}</div></div>
        </div>
      </section>
      ${block(L, "lose", 2)}
      ${G.count ? block(G, "gain", 3) : ""}
      ${everyone.length ? `<section class="card" style="--i:4">
        <div class="card-head"><div class="card-title">${icon("calendar")}Attendance</div><span class="eyebrow">Start to Week ${C.weeks}</span></div>
        <div class="weave"><table><tr><th></th>${cols.map((w) => `<th class="${w === cw ? "cur" : ""}">${w === 0 ? "S" : w}</th>`).join("")}</tr>${weaveRows}</table></div>
        <div class="legend"><span><i style="background:var(--mint)"></i>Moved toward goal</span><span><i style="background:color-mix(in srgb,var(--mint) 45%,transparent)"></i>Held or baseline</span><span><i style="background:var(--bad)"></i>Moved away</span><span><i style="border:1.5px solid var(--line2)"></i>Missed</span></div>
      </section>` : ""}
      ${missing.length ? `<section class="card" style="--i:5"><div class="card-head"><div class="card-title">Still to weigh in</div><span class="pill warn"><span class="dot"></span>${missing.length}</span></div><div class="av-stack">${missing.map((u) => `<span class="av-tag">${avatar(u, "sm")}${esc(u.name)}</span>`).join("")}</div></section>` : everyone.length ? `<section class="card" style="--i:5"><div class="row" style="color:var(--accent)">${icon("check")}<span style="color:var(--ink)">Everyone has weighed in for ${cw === 0 ? "the start" : weekLabel(cw).toLowerCase()}.</span></div></section>` : ""}
    </div>`;
  }

  // ---------- feed ----------
  function renderFeed() {
    const weeks = weeksWithData();
    const latest = weeks[weeks.length - 1];
    const hls = latest ? highlights(latest) : [];
    const others = activeUsers().filter((u) => u.id !== state.me.id);
    const feed = state.shouts.slice().sort((a, b) => b.at.localeCompare(a.at));
    $app.innerHTML = `<div class="stack">
      <div class="sech" style="--i:0;margin-top:4px"><h2>Feed</h2><p>Shout-outs, trash talk and weekly highlights</p></div>
      ${hls.length ? `<section class="card glow" style="--i:1;--c:var(--gold)"><div class="card-head"><div class="card-title">${icon("sparkle")}${weekLabel(latest)} highlights${latest === currentWeek() && !seasonClosed() ? " so far" : ""}</div><span class="pill accent">Auto</span></div>
        ${hls.map((h) => `<div class="hl"><span class="ic ${h.tone}">${icon(h.icon)}</span><div><div class="t">${h.title}</div><div class="s num">${h.sub}</div></div></div>`).join("")}</section>` : ""}
      <form id="shForm" class="card lit composer" style="--i:2">
        <div class="row">${avatar(state.me)}<div class="grow"><select class="input" name="to" aria-label="Recipient"><option value="">Shout-out to everyone</option>${others.map((u) => `<option value="${u.id}">Shout-out to ${esc(u.name)}</option>`).join("")}</select></div></div>
        <textarea class="input" name="text" maxlength="280" rows="2" placeholder="Give someone credit for their week…" required></textarea>
        <div class="cbar"><span class="dim num" style="font-size:12.5px" id="cc">0 / 280</span><button class="btn primary sm">${icon("send", "sm")}Post</button></div>
      </form>
      <section class="card" style="--i:3">
        <div class="card-head"><div class="card-title">${icon("feed")}Shout-outs</div><span class="eyebrow">${feed.length}</span></div>
        ${feed.length ? feed.map((s, i) => {
          const f = userById(s.fromId), t = userById(s.toId);
          return `<article class="post" style="--i:${Math.min(i, 8)}">${avatar(f)}<div style="min-width:0">
            <div class="meta"><b>${esc(f ? f.name : "Former member")}</b>${t ? `${icon("chevron", "sm")}<b>${esc(t.name)}</b>` : ""}<span class="dim">· ${ago(s.at)}</span></div>
            <div class="body">${esc(s.text)}</div>
            <div class="reacts">${REACTIONS.map((r) => { const l = (s.reactions || {})[r.key] || []; return `<button class="react ${l.includes(state.me.id) ? "on" : ""}" data-sh="${s.id}" data-e="${r.key}" aria-label="${r.label}">${icon(r.icon)}<span>${r.label}</span>${l.length ? `<span class="num">${l.length}</span>` : ""}</button>`; }).join("")}</div>
          </div></article>`;
        }).join("") : `<div class="empty"><span class="icon-btn">${icon("feed")}</span>No shout-outs yet. Start the trash talk.</div>`}
      </section>
    </div>`;
    const ta = $("textarea[name=text]");
    ta.oninput = () => ($("#cc").textContent = ta.value.length + " / 280");
    $("#shForm").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const text = String(f.get("text")).trim(); if (!text) return;
      await busy($("button.primary", e.target), async () => {
        try { await S.addShout(state.me.id, f.get("to") || null, text); await refresh(); haptic(); toast("Posted"); render(); }
        catch (err) { toast(err.message, "err"); }
      });
    };
    $$("[data-sh]").forEach((b) => (b.onclick = async () => {
      haptic(); b.classList.toggle("on");
      try { await S.react(b.dataset.sh, state.me.id, b.dataset.e); await refresh(); render(); } catch (err) { toast(err.message, "err"); }
    }));
  }

  // ---------- 100 sit-ups ----------
  // One check-off per person per day: did you do your 100 today? Any day from
  // the start through today can be checked or unchecked (back-dating), never a
  // future day. Group total = days checked x 100.
  const SU_REPS = C.situpReps || 100;
  const SU_START = new Date((C.situpStart || C.startDate) + "T00:00:00");
  const p2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const keyDate = (k) => new Date(k + "T00:00:00");
  const fmtN = (n) => Math.round(n).toLocaleString();
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  // Every day of the season (the start through the last weigh-in day).
  function suSeason() {
    const out = [], d = new Date(SU_START), end = new Date(START); end.setDate(end.getDate() + C.weeks * 7);
    while (d <= end) { out.push(dayKey(d)); d.setDate(d.getDate() + 1); }
    return out;
  }
  const suToday = () => dayKey(today());
  const suOpen = () => { const t = suToday(); return suSeason().filter((k) => k <= t); };
  const suSet = (uid, open) => new Set(state.situps.filter((s) => s.userId === uid && open.includes(s.day)).map((s) => s.day));

  function suStats(u, open = suOpen()) {
    const set = suSet(u.id, open);
    let i = open.length - 1, streak = 0;
    if (i >= 0 && !set.has(open[i]) && open[i] === suToday()) i--; // today isn't over yet, so it can't break a streak
    for (; i >= 0 && set.has(open[i]); i--) streak++;
    let best = 0, run = 0;
    for (const k of open) { run = set.has(k) ? run + 1 : 0; best = Math.max(best, run); }
    return { user: u, set, done: set.size, reps: set.size * SU_REPS, streak, best, rate: open.length ? set.size / open.length : 0, todayDone: set.has(suToday()) };
  }
  const suBoard = (open = suOpen()) => activeUsers().map((u) => suStats(u, open))
    .sort((a, b) => b.done - a.done || b.streak - a.streak || b.best - a.best || a.user.name.localeCompare(b.user.name));

  async function toggleSitup(day, done) {
    if (!state.situpsReady) return toast("Sit-up check-offs open once the commissioner runs the database update", "err");
    if (day > suToday()) return;
    const uid = state.me.id;
    const had = state.situps.some((s) => s.userId === uid && s.day === day);
    if (had === done) return;
    const before = state.situps;
    state.situps = done ? [...before, { userId: uid, day }] : before.filter((s) => !(s.userId === uid && s.day === day));
    haptic(); state.quiet = true; render();
    try {
      await S.setSitup(uid, day, done);
      const isToday = day === suToday();
      toast(done ? (isToday ? `Today's ${SU_REPS} is in` : `Logged ${shortDate(keyDate(day))}`) : `Unchecked ${isToday ? "today" : shortDate(keyDate(day))}`);
      await refresh(); state.quiet = true; render();
    } catch (err) { state.situps = before; state.quiet = true; render(); toast(err.message, "err"); }
  }

  // Compact "today" card on Home.
  function situpMini() {
    const t = suToday();
    if (!suSeason().includes(t)) return "";
    const s = suStats(state.me);
    const sub = s.todayDone ? (s.streak > 1 ? `${s.streak}-day streak. Nice work.` : "Checked off for today.")
      : s.streak ? `Keep your ${s.streak}-day streak alive.` : `${SU_REPS} sit-ups, then check it off.`;
    return `<section class="card su-mini scope-core" style="--i:2">
      <button type="button" class="su-mini-l tap" id="suGo" aria-label="Open sit-up tracker"><span class="icon-btn">${icon("pulse")}</span><div><b>Today's ${SU_REPS}</b><p>${sub}</p></div></button>
      ${s.todayDone ? `<button type="button" class="pill accent" id="suToday" aria-label="Uncheck today">${icon("check", "sm")}Done</button>`
        : `<button type="button" class="btn accent sm" id="suToday">Check off</button>`}
    </section>`;
  }
  function bindSitupMini() {
    const b = $("#suToday"); if (b) b.onclick = () => toggleSitup(suToday(), !suStats(state.me).todayDone);
    const g = $("#suGo"); if (g) g.onclick = () => { haptic(); state.tab = "situps"; render(); window.scrollTo({ top: 0 }); };
  }

  // Count-up for big totals (skipped on quiet re-renders and reduced motion).
  function countUp() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    $$("[data-count]").forEach((el) => {
      const to = +el.dataset.count; if (!to) return;
      const t0 = performance.now(), dur = 1100;
      const step = (t) => { const f = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - f, 3); el.textContent = fmtN(to * e); if (f < 1 && el.isConnected) requestAnimationFrame(step); };
      el.textContent = "0"; requestAnimationFrame(step);
    });
  }

  // Daily group check-offs as bars, one per day so far.
  function suBars(open, members) {
    if (!open.length) return "";
    const counts = open.map((k) => activeUsers().filter((u) => state.situps.some((s) => s.userId === u.id && s.day === k)).length);
    const W = 340, H = 120, L = 22, R = 6, T = 12, B = 20, n = Math.max(open.length, 7);
    const max = Math.max(members, 1);
    const slot = (W - L - R) / n, bw = Math.max(2, Math.min(18, slot * 0.66));
    const y = (v) => T + (1 - v / max) * (H - T - B);
    const tStep = Math.ceil(open.length / 5);
    return `<svg viewBox="0 0 ${W} ${H}" class="chart su-bars" role="img" aria-label="Check-offs per day">
      ${[0, max].map((g) => `<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" class="grid"/><text x="${L - 6}" y="${y(g) + 3}" class="tick" text-anchor="end">${g}</text>`).join("")}
      ${counts.map((c, i) => { const x = L + i * slot + (slot - bw) / 2, h = Math.max(c ? 3 : 0, (H - T - B) * (c / max)), last = i === open.length - 1;
        return `<rect x="${x.toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4, bw / 2).toFixed(1)}" class="bar ${last ? "now" : ""}" style="--k:${i}"><title>${shortDate(keyDate(open[i]))}: ${c} of ${members}</title></rect>`; }).join("")}
      ${open.map((k, i) => (i % tStep === 0 || i === open.length - 1) && !(i !== open.length - 1 && open.length - 1 - i < tStep) ? `<text x="${(L + i * slot + slot / 2).toFixed(1)}" y="${H - 5}" class="tick" text-anchor="middle">${i === open.length - 1 ? "Today" : shortDate(keyDate(k))}</text>` : "").join("")}
    </svg>`;
  }

  function renderSitups() {
    const u = state.me;
    const season = suSeason(), open = suOpen(), t = suToday();
    const before = !open.length;
    const board = suBoard(open);
    const members = board.length;
    const me = board.find((r) => r.user.id === u.id) || suStats(u, open);
    const rk = board.findIndex((r) => r.user.id === u.id);
    const groupReps = board.reduce((s, r) => s + r.reps, 0);
    const todayCount = board.filter((r) => r.todayDone).length;
    const possible = members * open.length;
    const groupRate = possible ? board.reduce((s, r) => s + r.done, 0) / possible : 0;
    const perfect = board.filter((r) => open.length && r.done === open.length).length;
    const first = esc(u.name.split(/\s+/)[0]);
    const dayNo = open.length;

    let head, read;
    if (before) { head = `${SU_REPS} a day starts ${longDate(SU_START)}.`; read = "Check off each day you hit your sit-ups. Forgot to log? You can back-date any day since the start."; }
    else if (me.todayDone) { head = `Today's ${SU_REPS} is <em>in</em>.`; read = `That's ${me.done} of ${dayNo} days and <span class="num">${fmtN(me.reps)}</span> sit-ups so far${me.streak > 1 ? `, on a ${me.streak}-day streak` : ""}.`; }
    else if (!me.done) { head = `Your first ${SU_REPS} is waiting, ${first}.`; read = "Knock them out, then check off today. Already did some days and forgot to log them? Tap them in your log below."; }
    else if (me.streak) { head = `<em class="num">${me.streak}-day</em> streak on the line.`; read = `Check off today's ${SU_REPS} to keep it going. You're at ${me.done} of ${dayNo} days.`; }
    else { head = `Today is a fresh ${SU_REPS}, ${first}.`; read = `You've logged ${me.done} of ${dayNo} days. Every day counts the same, so today's a good one to add. Missed logging one? Back-date it below.`; }

    const arcs = [
      { color: "--violet", p: me.rate },
      { color: "--sky", p: members ? todayCount / members : 0 },
      { color: "--mint", p: dayNo ? me.streak / dayNo : 0 },
    ];
    const center = `<b class="num ${groupReps >= 100000 ? "long" : ""}" data-count="${groupReps}">${fmtN(groupReps)}</b><span>sit-ups by the group</span>`;
    const gauges = [
      ["--violet", "Your reps", fmtN(me.reps), ""],
      ["--mint", "Streak", me.streak, me.streak === 1 ? "day" : "days"],
      ["--sky", "Rank", rk >= 0 && me.done ? rk + 1 : "–", rk >= 0 && me.done ? `of ${members}` : ""],
    ];

    // Calendar: the season in weeks, through the week that holds today.
    const lastShown = Math.min(season.length - 1, Math.max(6, (Math.floor(Math.max(0, open.length - 1) / 7) + 1) * 7 - 1));
    const shown = season.slice(0, lastShown + 1);
    const heads = Array.from({ length: 7 }, (_, i) => { const d = new Date(SU_START); d.setDate(d.getDate() + i); return d.toLocaleDateString(undefined, { weekday: "narrow" }); });
    const cells = shown.map((k, i) => {
      const d = keyDate(k), fut = k > t, done = me.set.has(k), isT = k === t;
      const mon = i === 0 || d.getDate() === 1 ? `<small>${d.toLocaleDateString(undefined, { month: "short" })}</small>` : "";
      const label = `${longDate(d)}: ${fut ? "upcoming" : done ? "done, tap to uncheck" : "not logged, tap to check off"}`;
      return `<button type="button" class="cd ${fut ? "fut" : done ? "done" : "miss"} ${isT ? "today" : ""}" ${fut ? "disabled" : `data-day="${k}"`} aria-label="${label}" aria-pressed="${done}" style="--k:${i}">${mon}<span class="num">${d.getDate()}</span>${done ? icon("check", "xs") : ""}</button>`;
    }).join("");

    const row = (r, i) => `<div class="rank-row su-row tap ${r.user.id === u.id ? "me" : ""}" style="--i:${i}" data-person="${r.user.id}" role="button" tabindex="0">
        <div class="rk num ${i < 3 && r.done ? "p" + (i + 1) : ""}">${i + 1}</div>${avatar(r.user)}
        <div style="min-width:0"><div class="nm-row"><span class="nm">${esc(r.user.name)}</span>${r.streak > 1 ? `<span class="streak num">${icon("zap", "xs")}${r.streak}</span>` : ""}</div><div class="meter"><i style="width:${Math.max(r.done ? 4 : 0, r.rate * 100)}%"></i></div></div>
        <div class="v"><b class="num">${r.done}<small> / ${dayNo}</small></b><small class="num">${fmtN(r.reps)} reps</small></div>
      </div>`;

    const banner = state.situpsReady ? "" : `<section class="card" style="--i:1"><div class="row" style="gap:12px;align-items:flex-start">${icon("clock")}<div><b style="font-weight:500">Almost ready</b><p class="dim" style="font-size:13.5px;margin-top:2px">Check-offs open as soon as the commissioner runs a quick database update. Nothing to do on your end.</p></div></div></section>`;

    $app.innerHTML = `<div class="stack scope-core">
      <section class="signal">
        ${orbHTML(arcs, center, "Your completion, the group today, and your streak")}
        <div class="say">
          <div class="when">${longDate(today())} · ${before ? "Pre-season" : `Day ${dayNo} of ${season.length}`} · ${SU_REPS} sit-ups a day</div>
          <h1>${head}</h1>
          <p class="read">${read}</p>
          <div class="gauges">${gauges.map(([c, k, v, sfx], i) => `<div class="gauge" style="--i:${i}"><div class="k"><i style="background:var(${c})"></i>${k}</div><div class="v num">${v} <span>${sfx}</span></div></div>`).join("")}</div>
        </div>
      </section>
      ${banner}
      ${before ? "" : `<section class="card lit su-today ${me.todayDone ? "on" : ""}" style="--i:1">
        <div class="card-head"><div><div class="card-title">Today</div><div class="sub">${longDate(today())}</div></div>${me.todayDone ? `<span class="pill accent">${icon("check", "sm")}Logged</span>` : `<span class="pill warn live"><span class="dot"></span>Open</span>`}</div>
        <button type="button" class="su-check" id="suToggle" aria-pressed="${me.todayDone}">
          <span class="box">${icon("check")}</span>
          <span class="txt"><b>${me.todayDone ? `${SU_REPS} sit-ups done` : `I did my ${SU_REPS} today`}</b><small>${me.todayDone ? "Tap to undo" : "Tap to check it off"}</small></span>
        </button>
      </section>`}
      ${before ? "" : `<section class="card" style="--i:2">
        <div class="card-head"><div class="card-title">${icon("calendar")}Your log</div><span class="eyebrow num">${me.done} of ${dayNo} days</span></div>
        <div class="cal"><div class="cal-h">${heads.map((h) => `<span>${h}</span>`).join("")}</div><div class="cal-g">${cells}</div></div>
        <p class="note">${icon("info", "sm")}<span>Forgot a day? Tap any past day to check it off, or tap again to clear it. Days ahead unlock as they arrive.</span></p>
      </section>`}
      <div class="sech" style="--i:3"><h2>Sit-up board</h2><p>Ranked by days completed, then streak</p></div>
      <section class="card glow" style="--i:4">
        <div class="card-head"><div class="card-title">${icon("trophy")}Days completed</div><span class="eyebrow">${plural(members, "member", "members")}</span></div>
        ${members && !before ? board.map(row).join("") : `<div class="empty"><span class="icon-btn">${icon("pulse")}</span>The board fills in once the season starts.</div>`}
        <p class="note">${icon("info", "sm")}<span>Tap anyone for their weight profile. The bolt shows a current streak of 2 days or more. Today doesn't break a streak until it's over.</span></p>
      </section>
      ${before ? "" : `<section class="card glow" style="--i:5;--c:var(--sky)">
        <div class="card-head"><div class="card-title">${icon("users")}The group</div><span class="eyebrow">${SU_REPS} per check-off</span></div>
        <div class="big num" style="position:relative;z-index:1">${fmtN(groupReps)} <span>sit-ups together</span></div>
        <div class="kv" style="margin:14px 0 16px">
          <div><div class="k">Done today</div><div class="v num">${todayCount} <span class="muted" style="font-weight:400">of ${members}</span></div></div>
          <div><div class="k">Completion</div><div class="v num">${Math.round(groupRate * 100)}%</div></div>
          <div><div class="k">Perfect so far</div><div class="v num">${perfect} <span class="muted" style="font-weight:400">of ${members}</span></div></div>
        </div>
        <div class="eyebrow" style="margin-bottom:6px;position:relative;z-index:1">Check-offs per day</div>
        ${suBars(open, members)}
      </section>`}
    </div>`;

    const tg = $("#suToggle"); if (tg) tg.onclick = () => toggleSitup(t, !me.todayDone);
    $$(".cd[data-day]").forEach((b) => (b.onclick = () => toggleSitup(b.dataset.day, !me.set.has(b.dataset.day))));
    $$("[data-person]").forEach((b) => (b.onclick = () => { haptic(); personSheet(userById(b.dataset.person)); }));
  }

  // ---------- commissioner ----------
  async function adminGate() {
    let has;
    try { has = await S.hasAdmin(); } catch (e) { return toast(e.message, "err"); }
    const r = await sheet({
      title: has ? "Commissioner access" : "Set up commissioner access",
      desc: has ? "Enter the commissioner passcode." : "Choose a passcode. You'll use it to add people, reset PINs and fix weigh-ins.",
      body: `<label class="field"><span>Passcode</span><input class="input" name="pass" type="password" minlength="4" required autocomplete="current-password"></label>`,
      actions: [{ label: "Cancel" }, { label: has ? "Enter" : "Create passcode", kind: "primary", value: "ok", submit: true }],
    });
    if (!r) return;
    try {
      if (!has) await S.setAdmin(r.pass);
      else if (!(await S.checkAdmin(r.pass))) return toast("Wrong passcode", "err");
      state.admin = true; await refresh(); render(); window.scrollTo({ top: 0 });
    } catch (e) { toast(e.message, "err"); }
  }

  function renderAdmin() {
    const cw = currentWeek();
    const maxW = Math.max(cw, ...state.weighins.map((x) => x.week), 0);
    const cols = Array.from({ length: maxW + 1 }, (_, i) => i);
    $app.innerHTML = `<div class="stack">
      <section class="card" style="--i:0"><div class="row between"><div><div class="eyebrow">Control room</div><div class="card-title" style="font-size:20px;margin-top:4px">Commissioner</div></div><button class="btn ghost sm" id="adExit">${icon("logout", "sm")}Exit</button></div></section>

      <form id="addUser" class="card" style="--i:1">
        <div class="card-head"><div class="card-title">Add a participant</div>${icon("userPlus")}</div>
        <label class="field"><span>Name (used to log in)</span><input class="input" name="name" required autocapitalize="words" autocomplete="off"></label>
        <div class="row" style="margin-top:12px">
          <label class="field grow" style="margin:0"><span>Track</span><select class="input" name="track"><option value="lose">Lose</option><option value="gain">Gain</option></select></label>
          <label class="field grow" style="margin:0"><span>PIN</span><input class="input" name="pin" inputmode="numeric" pattern="[0-9]*" minlength="4" required autocomplete="off"></label>
        </div>
        <button class="btn primary block" style="margin-top:14px">Add participant</button>
      </form>

      <section class="card people" style="--i:2">
        <div class="card-head"><div class="card-title">Participants</div><span class="eyebrow">${activeUsers().length} active</span></div>
        ${state.users.length ? `<ul class="list">${state.users.map((u) => `<li style="${u.active === false ? "opacity:.45" : ""}">${avatar(u)}<div class="grow"><div style="font-weight:600">${esc(u.name)}</div><div class="muted" style="font-size:12px">${trackName(u.track)} track · ${u.showWeight ? "weight shared" : "weight private"}${u.active === false ? " · removed" : ""}</div></div><button class="icon-btn" data-edit="${u.id}" aria-label="Edit ${esc(u.name)}">${icon("chevron")}</button></li>`).join("")}</ul>`
          : `<div class="empty"><span class="icon-btn">${icon("users")}</span>No one yet. Add your first participant above.</div>`}
      </section>

      <section class="card" style="--i:3">
        <div class="card-head"><div class="card-title">Weigh-in grid</div><span class="eyebrow">lb</span></div>
        <p class="muted" style="font-size:13px;margin:-6px 0 12px">Each cell shows the latest weigh-in that week; a small number means several. Tap to fix or clear it.</p>
        ${state.users.length ? `<div class="grid-wrap"><table class="wgrid"><tr><th></th>${cols.map((w) => `<th>${w === 0 ? "Start" : "W" + w}</th>`).join("")}</tr>
          ${state.users.map((u) => `<tr><td>${esc(u.name)}</td>${cols.map((w) => { const es = entriesFor(u.id), e = lastInWeek(es, w), n = es.filter((x) => x.week === w).length; return `<td><button class="cell ${e ? "" : "empty"}" data-u="${u.id}" data-w="${w}">${e ? fmt1(e.weight) : "—"}${n > 1 ? `<sup>${n}</sup>` : ""}</button></td>`; }).join("")}</tr>`).join("")}
        </table></div>` : `<p class="dim" style="font-size:13px">Add participants first.</p>`}
      </section>

      <section class="card" style="--i:4">
        <div class="card-head"><div class="card-title">Shout-out moderation</div><span class="eyebrow">${state.shouts.length}</span></div>
        ${state.shouts.length ? `<ul class="list">${state.shouts.slice().reverse().map((s) => `<li>${avatar(userById(s.fromId), "sm")}<div class="grow" style="font-size:13px"><b>${esc((userById(s.fromId) || {}).name || "?")}</b> <span class="muted">${esc(s.text)}</span></div><button class="icon-btn" data-delsh="${s.id}" aria-label="Delete">${icon("trash", "sm")}</button></li>`).join("")}</ul>` : `<p class="dim" style="font-size:13px">Nothing to moderate.</p>`}
      </section>

      <section class="card" style="--i:5">
        <div class="card-head"><div class="card-title">Backup</div></div>
        <div class="row"><button class="btn ghost grow" id="exp">${icon("download", "sm")}Export</button><label class="btn ghost grow">${icon("upload", "sm")}Import<input id="imp" type="file" accept="application/json" hidden></label></div>
        ${C.backend === "local" ? `<div class="row" style="margin-top:10px"><button class="btn ghost grow sm" id="demo">Load demo data</button><button class="btn ghost grow sm danger" id="wipe">Wipe all data</button></div>` : ""}
      </section>
    </div>`;

    $("#adExit").onclick = async () => { state.admin = false; S.exitAdmin && S.exitAdmin(); await refresh(); render(); window.scrollTo({ top: 0 }); };
    $("#addUser").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      await busy($("button.primary", e.target), async () => {
        try { await S.addUser({ name: String(f.get("name")).trim(), track: f.get("track"), pin: f.get("pin") }); await refresh(); toast(`${String(f.get("name")).trim()} added`); render(); }
        catch (err) { toast(err.message, "err"); }
      });
    };
    $$("[data-edit]").forEach((b) => (b.onclick = () => editPerson(userById(b.dataset.edit))));
    $$(".cell").forEach((b) => (b.onclick = () => editCell(b.dataset.u, +b.dataset.w)));
    $$("[data-delsh]").forEach((b) => (b.onclick = async () => {
      if (!(await confirmSheet("Delete this shout-out?", "This can't be undone.", "Delete", "danger"))) return;
      try { await S.deleteShout(b.dataset.delsh); await refresh(); toast("Deleted"); render(); } catch (e) { toast(e.message, "err"); }
    }));
    $("#exp").onclick = async () => {
      const blob = new Blob([JSON.stringify(await S.exportAll(), null, 2)], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `good-wood-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    };
    $("#imp").onchange = async (e) => {
      const file = e.target.files[0]; if (!file) return;
      if (!(await confirmSheet("Replace all data?", "Importing a backup overwrites every participant, weigh-in and shout-out.", "Import", "danger"))) return;
      try { await S.importAll(JSON.parse(await file.text())); await refresh(); toast("Backup imported"); render(); } catch (err) { toast(err.message, "err"); }
    };
    const demo = $("#demo");
    if (demo) demo.onclick = async () => { await loadDemo(); await refresh(); toast("Demo data loaded. PIN is 1234"); render(); };
    const wipe = $("#wipe");
    if (wipe) wipe.onclick = async () => {
      if (!(await confirmSheet("Wipe everything?", "Deletes all local data on this device.", "Wipe", "danger"))) return;
      await S.reset(); state.admin = false; state.me = null; localStorage.removeItem(SESSION); await refresh(); render();
    };
  }

  async function editPerson(u) {
    const r = await sheet({
      title: `<div class="row" style="gap:14px">${avatar(u, "lg")}<div>${esc(u.name)}</div></div>`,
      body: `<label class="field"><span>Track</span><select class="input" name="track"><option value="lose" ${u.track === "lose" ? "selected" : ""}>Lose</option><option value="gain" ${u.track === "gain" ? "selected" : ""}>Gain</option></select></label>
             <label class="field"><span>New PIN (leave blank to keep)</span><input class="input" name="pin" inputmode="numeric" pattern="[0-9]*" minlength="4" autocomplete="off"></label>
             <div style="margin-top:14px">${switchRow(!!u.showWeight, "Weight visible to group", "Normally each person sets this themselves.")}</div>`,
      actions: [
        { label: u.active === false ? "Restore participant" : "Remove participant", kind: u.active === false ? "ghost" : "ghost danger", value: "toggle" },
        { label: "Save changes", kind: "primary", value: "save", submit: true },
      ],
    });
    if (!r) return;
    try {
      if (r.action === "toggle") {
        if (u.active !== false && !(await confirmSheet(`Remove ${esc(u.name)}?`, "They'll be hidden from rankings and can't log in. Their data is kept and you can restore them.", "Remove", "danger"))) return;
        await S.updateUser(u.id, { active: u.active === false }); toast(u.active === false ? "Restored" : "Removed");
      } else {
        const patch = {};
        if (r.track !== u.track) patch.track = r.track;
        if (r.pin) patch.pin = r.pin;
        if (!!r.show !== !!u.showWeight) patch.showWeight = !!r.show;
        if (!Object.keys(patch).length) return;
        await S.updateUser(u.id, patch); toast(patch.pin ? "Saved. Share the new PIN with them." : "Saved");
      }
      await refresh(); render();
    } catch (e) { toast(e.message, "err"); }
  }

  async function editCell(uid, w) {
    const u = userById(uid);
    const es = entriesFor(uid), e = lastInWeek(es, w), n = es.filter((x) => x.week === w).length;
    const r = await sheet({
      title: `${esc(u.name)} · ${weekLabel(w)}`,
      desc: e ? `${n > 1 ? `${n} weigh-ins this week. Editing the latest (${entryDate(e)}): ` : "Currently "}<b class="num">${fmt1(e.weight)} lb</b>` : "No weight logged yet.",
      body: `<div class="weigh-input"><input name="weight" type="number" step="0.1" min="50" max="700" inputmode="decimal" value="${e ? fmt1(e.weight) : ""}" placeholder="000.0" required><span>lb</span></div>`,
      actions: e ? [{ label: "Clear", kind: "ghost danger", value: "clear" }, { label: "Save", kind: "primary", value: "save", submit: true }]
                 : [{ label: "Cancel" }, { label: "Save", kind: "primary", value: "save", submit: true }],
    });
    if (!r) return;
    try {
      if (r.action === "clear") await S.deleteWeighin(e.id);
      else { const v = parseFloat(r.weight); if (!(v > 50 && v < 700)) return toast("Enter a weight in pounds", "err"); await S.upsertWeighin(uid, w, v, e ? { id: e.id, keepTime: true } : { at: new Date(Math.min(Date.now(), weekDate(w).getTime() + 12 * 3600000)).toISOString() }); }
      await refresh(); toast("Updated"); render();
    } catch (err) { toast(err.message, "err"); }
  }

  async function loadDemo() {
    const people = [["Bryan Babb", "lose", 228], ["Mike Torres", "lose", 245], ["Tony", "lose", 212], ["Dave Kim", "lose", 260], ["Chris", "lose", 198], ["Jake Miller", "gain", 168], ["Luis", "gain", 155]];
    const weeks = Math.max(currentWeek(), 4);
    const existing = await S.listUsers();
    for (const [name, track, start] of people) {
      const u = existing.find((x) => x.name === name) || (await S.addUser({ name, track, pin: "1234" }));
      let w = start;
      const at = (k, back = 0) => new Date(weekDate(k).getTime() + 7 * 3600000 - back * DAY).toISOString();
      for (let k = 0; k <= weeks; k++) {
        // Chris has a rough stretch (moves away from goal) to exercise that path.
        const drift = name === "Chris" && k >= 2 && k <= 3 ? -1.8 : Math.random() * 3 - 0.6;
        if (k > 0) w += (track === "gain" ? 1 : -1) * drift;
        if (k > 0 && Math.random() < 0.12) continue;
        if (k > 0 && Math.random() < 0.5) await S.upsertWeighin(u.id, k, Math.round((w + (Math.random() - 0.3) * 1.5) * 10) / 10, { at: at(k, 3) });
        await S.upsertWeighin(u.id, k, Math.round(w * 10) / 10, { at: at(k) });
      }
    }
    const us = await S.listUsers();
    await S.addShout(us[0].id, us[1].id, "Big week. Keep it rolling.");
    await S.addShout(us[2].id, null, "Meal prep Sunday paying off. Who's in for a Saturday hike?");
  }

  // ---------- boot ----------
  window.addEventListener("unhandledrejection", (e) => toast((e.reason && e.reason.message) || "Something went wrong", "err"));
  (async () => {
    S.exitAdmin && S.exitAdmin();
    await refresh();
    const id = localStorage.getItem(SESSION);
    if (id) state.me = userById(id) || null;
    render();
  })().catch((err) => { toast(err.message, "err"); render(); });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
