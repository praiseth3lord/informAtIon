/* ==========================================================================
   informAtIon: ROBOT STREAK + REWARD SYSTEM
   ---------------------------------------------------------------------------
   - Daily visit streak (one count per calendar day, resets after a skipped day)
   - Points: +10 daily visit, +10 for each finished activity (once per day each)
   - Robot companion that grows with the streak (4 stages)
   - Robot Pets: one pet unlocks every 100 points (see PETS below). A pet is
     "completed" once it is unlocked and claimed; completed pets can be chosen
     as the displayed pet. Progress and the chosen pet are saved in this browser.
   - "Journey" tab = "My Robot Journey" dashboard (one scrolling page)

   Load this file AFTER script.js. It plugs into your existing router, so
   script.js does not need to be edited.

   NOTE: informAtIon has no login or database, so progress is saved in this
   browser (localStorage), one profile per browser.
   ========================================================================== */
(function () {
  "use strict";

  /* ======================================================================
     1. CORE LOGIC (no DOM here, so it can be tested on its own)
     ====================================================================== */
  const CFG = { KEY: "informAtIon.robot.v1", VISIT: 10, ACTIVITY: 10, GOAL: 100, PAGE: 15, KEEP_DAYS: 400 };

  const ACT = {
    match: { label: "Matching Type", href: "#match" },
    quiz:  { label: "Take Quiz", href: "#quiz" },
    sim:   { label: "AI Test Simulator", href: "#sim" }
  };

  const STAGES = [
    { id: 1, min: 1, name: "Waking Up",        msg: "Your robot is waking up!" },
    { id: 2, min: 2, name: "Getting Stronger", msg: "Your robot is getting stronger!" },
    { id: 3, min: 4, name: "Evolving",         msg: "Keep going! Your robot is evolving!" },
    { id: 4, min: 7, name: "Fully Energized",  msg: "Amazing! Your robot is fully energized!" }
  ];

  // The Robot Pets, in the order they are earned (each one needs another CFG.GOAL points).
  // To rename a pet or change its colours, edit it here. Nothing else needs to change.
  const PETS = [
    { name: "Bolt",  c1: "#9b7bff", c2: "#3fb6ff", bulb: "#ff8a6e", dot: "#ffd166", ring: "#5fe9ff", glow: "155,123,255" },
    { name: "Nova",  c1: "#ff8a6e", c2: "#ff5fa2", bulb: "#ffd166", dot: "#9dfcff", ring: "#ffd166", glow: "255,110,140" },
    { name: "Pixel", c1: "#3fd08a", c2: "#5fe9ff", bulb: "#ffd166", dot: "#ffffff", ring: "#7ee8b0", glow: "63,208,138" },
    { name: "Orbit", c1: "#ffd166", c2: "#ff8a3d", bulb: "#9b7bff", dot: "#5fe9ff", ring: "#9b7bff", glow: "255,190,90" }
  ];

  const MILESTONES = [2, 4, 7, 14, 30];
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  const pad = (n) => String(n).padStart(2, "0");
  // The calendar day on the user's own device (so "midnight" is their midnight)
  const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  // Calendar days as whole numbers (UTC math on the date parts, so DST / time zones never cause off-by-one)
  const dayNum = (k) => { const p = k.split("-").map(Number); return Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); };
  const stageOf = (streak) => { let s = STAGES[0]; STAGES.forEach((x) => { if (streak >= x.min) s = x; }); return s; };

  // pets[i] = { at, claimed } exists once pet i is unlocked. sel = index of the displayed (claimed) pet, or -1.
  const fresh = () => ({ v: 1, streak: 0, best: 0, last: "", history: [], visits: 0, points: 0, earned: {}, pets: [], sel: -1 });

  const readyIdx = (s) => s.pets.findIndex((p) => !p.claimed);          // unlocked but not claimed yet
  const ownedCount = (s) => s.pets.filter((p) => p.claimed).length;     // completed pets

  // Never trust what is in storage: rebuild a clean state from it
  function clean(raw) {
    const s = fresh();
    if (!raw || typeof raw !== "object" || raw.v !== 1) return s;
    const num = (x) => (Number.isFinite(+x) && +x > 0 ? Math.floor(+x) : 0);
    s.streak = num(raw.streak);
    s.best = Math.max(num(raw.best), s.streak);
    s.visits = num(raw.visits);
    s.points = num(raw.points);
    s.last = typeof raw.last === "string" && DATE_RE.test(raw.last) ? raw.last : "";
    s.history = Array.isArray(raw.history) ? raw.history.filter((k) => typeof k === "string" && DATE_RE.test(k)).slice(-CFG.KEEP_DAYS) : [];
    if (raw.earned && typeof raw.earned === "object") {
      Object.keys(raw.earned).forEach((k) => { if (/^\d{4}-\d{2}-\d{2}:(visit|match|quiz|sim)$/.test(k)) s.earned[k] = 1; });
    }
    const at = (x) => (typeof x === "string" && DATE_RE.test(x) ? x : "");
    if (Array.isArray(raw.pets)) {
      raw.pets.slice(0, PETS.length).forEach((p) => { if (p && typeof p === "object") s.pets.push({ at: at(p.at), claimed: !!p.claimed }); });
    } else if (raw.pet && typeof raw.pet === "object" && raw.pet.unlocked) {
      // saved by the earlier single-pet version: that pet becomes the first pet
      s.pets.push({ at: at(raw.pet.at), claimed: !!raw.pet.claimed });
    }
    const sel = Number.isInteger(raw.sel) ? raw.sel : -1;
    s.sel = s.pets[sel] && s.pets[sel].claimed ? sel : s.pets.findIndex((p) => p.claimed);
    return s;
  }

  // Give points once per id (id = "<day>:<what>"), so refreshing or repeating never pays twice.
  // Every CFG.GOAL points unlocks the next pet.
  function give(s, id, amount, today) {
    if (s.earned[id]) return { ok: false, unlocked: false };
    s.earned[id] = 1;
    s.points += amount;
    let unlocked = false;
    while (s.pets.length < PETS.length && s.points >= CFG.GOAL * (s.pets.length + 1)) {
      s.pets.push({ at: today, claimed: false }); unlocked = true;
    }
    return { ok: true, unlocked: unlocked };
  }

  // Progress toward the next pet. A pet waiting to be claimed shows a full bar; the bar restarts after the claim.
  function petProgress(s) {
    const n = s.pets.length;
    if (readyIdx(s) >= 0) return { pts: CFG.GOAL, pct: 100, rem: 0, ready: true, done: false };
    if (n >= PETS.length) return { pts: CFG.GOAL, pct: 100, rem: 0, ready: false, done: true };
    const into = Math.max(0, Math.min(CFG.GOAL, s.points - CFG.GOAL * n));
    return { pts: into, pct: Math.round(into / CFG.GOAL * 100), rem: CFG.GOAL - into, ready: false, done: false };
  }

  function prune(s, today) {
    const t = dayNum(today);
    Object.keys(s.earned).forEach((k) => { if (t - dayNum(k.slice(0, 10)) > 60) delete s.earned[k]; });
  }

  // Register today's visit. kind: first | next | reset | same | clock
  function visit(s, today) {
    const r = { kind: "same", gained: 0, unlocked: false, milestone: 0 };
    if (s.last === today) return r;
    if (!s.last) { s.streak = 1; r.kind = "first"; }
    else {
      const gap = dayNum(today) - dayNum(s.last);
      if (gap < 0) { r.kind = "clock"; return r; }        // device clock went backwards: change nothing
      if (gap === 1) { s.streak += 1; r.kind = "next"; }
      else { s.streak = 1; r.kind = "reset"; }            // skipped at least one full day
    }
    s.last = today;
    s.visits += 1;
    s.best = Math.max(s.best, s.streak);
    if (s.history[s.history.length - 1] !== today) s.history.push(today);
    s.history = s.history.slice(-CFG.KEEP_DAYS);
    prune(s, today);
    if (MILESTONES.indexOf(s.streak) >= 0) r.milestone = s.streak;
    const g = give(s, today + ":visit", CFG.VISIT, today);
    r.gained = g.ok ? CFG.VISIT : 0;
    r.unlocked = g.unlocked;
    return r;
  }

  function activity(s, kind, today) {
    if (!ACT[kind]) return { ok: false, unlocked: false };
    return give(s, today + ":" + kind, CFG.ACTIVITY, today);
  }

  // The last 7 calendar days, oldest first
  function week(s, today) {
    const set = {}; s.history.forEach((k) => { set[k] = 1; });
    const base = dayNum(today), out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date((base - i) * 864e5);
      const key = d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
      out.push({ key: key, on: !!set[key], today: i === 0, label: "SMTWTFS".charAt(d.getUTCDay()) });
    }
    return out;
  }

  const core = { CFG: CFG, ACT: ACT, STAGES: STAGES, PETS: PETS, dayKey: dayKey, dayNum: dayNum, stageOf: stageOf, fresh: fresh, clean: clean, visit: visit, give: give, activity: activity, week: week, petProgress: petProgress, readyIdx: readyIdx, ownedCount: ownedCount };
  if (typeof document === "undefined") { if (typeof module !== "undefined") module.exports = core; return; }

  /* ======================================================================
     2. STORAGE (localStorage, with an in-memory fallback if it is blocked)
     ====================================================================== */
  let mem = null;
  const store = {
    load() {
      try { const raw = localStorage.getItem(CFG.KEY); if (raw) return clean(JSON.parse(raw)); } catch (e) { /* fall through */ }
      return mem ? clean(mem) : fresh();
    },
    save(s) {
      mem = JSON.parse(JSON.stringify(s));
      try { localStorage.setItem(CFG.KEY, JSON.stringify(s)); } catch (e) { /* private mode: memory only */ }
    }
  };

  /* ======================================================================
     3. MARKUP
     ====================================================================== */
  const $ = (id) => document.getElementById(id);
  const RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  const DEFS = '<svg id="rbDefs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="rbShell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c8c1f0"/></linearGradient>' +
    '<linearGradient id="rbVisor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d5e"/><stop offset="1" stop-color="#0c0822"/></linearGradient>' +
    '<radialGradient id="rbGlow"><stop offset="0" stop-color="#7ff3ff" stop-opacity=".95"/><stop offset=".5" stop-color="#7ff3ff" stop-opacity=".25"/><stop offset="1" stop-color="#7ff3ff" stop-opacity="0"/></radialGradient>' +
    PETS.map((p, i) => '<linearGradient id="rbPetBody' + i + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p.c1 + '"/><stop offset="1" stop-color="' + p.c2 + '"/></linearGradient>').join("") +
    '</defs></svg>';

  const ROBOT_SVG =
    '<svg class="rb-svg" viewBox="0 0 200 230" aria-hidden="true" focusable="false">' +
    '<ellipse cx="100" cy="217" rx="48" ry="8" fill="rgba(0,0,0,.45)"/>' +
    '<g class="rb-bot">' +
      '<line x1="100" y1="46" x2="100" y2="28" stroke="#cfc8f5" stroke-width="4" stroke-linecap="round"/>' +
      '<circle class="rb-bulbglow" cx="100" cy="22" r="15" fill="url(#rbGlow)"/>' +
      '<circle class="rb-bulb" cx="100" cy="22" r="6.5"/>' +
      '<g class="rb-arm rb-arm-l"><rect x="36" y="132" width="20" height="46" rx="10" fill="url(#rbShell)" stroke="#b9b1ea" stroke-width="1.5"/><circle cx="46" cy="181" r="10" fill="#d9d4f7" stroke="#b9b1ea" stroke-width="1.5"/></g>' +
      '<g class="rb-arm rb-arm-r"><rect x="144" y="132" width="20" height="46" rx="10" fill="url(#rbShell)" stroke="#b9b1ea" stroke-width="1.5"/><circle cx="154" cy="181" r="10" fill="#d9d4f7" stroke="#b9b1ea" stroke-width="1.5"/></g>' +
      '<rect x="72" y="188" width="30" height="18" rx="9" fill="#8a7fdc"/><rect x="98" y="188" width="30" height="18" rx="9" fill="#8a7fdc"/>' +
      '<rect x="62" y="120" width="76" height="68" rx="26" fill="url(#rbShell)" stroke="#b9b1ea" stroke-width="1.5"/>' +
      '<circle class="rb-coreglow" cx="100" cy="154" r="22" fill="url(#rbGlow)"/>' +
      '<circle class="rb-core" cx="100" cy="154" r="9"/>' +
      '<circle cx="100" cy="154" r="13.5" fill="none" stroke="#b9b1ea" stroke-width="2"/>' +
      '<rect x="34" y="70" width="12" height="30" rx="6" fill="#9b8fe0"/><rect x="154" y="70" width="12" height="30" rx="6" fill="#9b8fe0"/>' +
      '<rect x="44" y="44" width="112" height="84" rx="36" fill="url(#rbShell)" stroke="#b9b1ea" stroke-width="1.5"/>' +
      '<rect x="56" y="58" width="88" height="56" rx="26" fill="url(#rbVisor)"/>' +
      '<ellipse class="rb-eyeglow" cx="80" cy="84" rx="22" ry="26" fill="url(#rbGlow)"/><ellipse class="rb-eyeglow" cx="120" cy="84" rx="22" ry="26" fill="url(#rbGlow)"/>' +
      '<ellipse class="rb-eye" cx="80" cy="84" rx="9" ry="12"/><ellipse class="rb-eye" cx="120" cy="84" rx="9" ry="12"/>' +
      '<path class="rb-mouth-s" d="M91 102 q9 6 18 0" fill="none" stroke="#7ff3ff" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="rb-mouth-h" d="M88 99 q12 14 24 0 z" fill="#ff8fa3"/>' +
      '<circle cx="66" cy="102" r="5" fill="#ff8fa3" opacity=".35"/><circle cx="134" cy="102" r="5" fill="#ff8fa3" opacity=".35"/>' +
    '</g></svg>';

  // One pet drawing, coloured from the PETS table
  function petSvg(i) {
    const k = PETS[i] ? i : 0, P = PETS[k], body = "url(#rbPetBody" + k + ")";
    return '<svg class="rp-svg" viewBox="0 0 160 150" aria-hidden="true" focusable="false">' +
      '<ellipse cx="80" cy="141" rx="46" ry="6" fill="rgba(0,0,0,.4)"/>' +
      '<line x1="80" y1="36" x2="80" y2="22" stroke="#cfc8f5" stroke-width="3.5" stroke-linecap="round"/><circle cx="80" cy="18" r="6" fill="' + P.bulb + '"/>' +
      '<path d="M28 88a52 52 0 0 1 104 0z" fill="url(#rbShell)" stroke="#b9b1ea" stroke-width="1.5"/>' +
      '<rect x="44" y="56" width="72" height="30" rx="15" fill="url(#rbVisor)"/>' +
      '<ellipse cx="80" cy="71" rx="24" ry="15" fill="url(#rbGlow)" opacity=".7"/>' +
      '<circle cx="80" cy="71" r="9" fill="#9dfcff"/><circle cx="77" cy="68" r="2.6" fill="#fff"/>' +
      '<rect x="22" y="88" width="116" height="34" rx="17" fill="' + body + '" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>' +
      '<circle cx="58" cy="105" r="4" fill="#fff" opacity=".85"/><circle cx="80" cy="105" r="4" fill="' + P.dot + '"/><circle cx="102" cy="105" r="4" fill="#fff" opacity=".85"/>' +
      '<circle cx="48" cy="124" r="13" fill="#241a52" stroke="' + P.ring + '" stroke-width="3"/><circle cx="48" cy="124" r="4" fill="' + P.ring + '"/>' +
      '<circle cx="112" cy="124" r="13" fill="#241a52" stroke="' + P.ring + '" stroke-width="3"/><circle cx="112" cy="124" r="4" fill="' + P.ring + '"/>' +
      '</svg>';
  }
  const petInner = (i) => '<div class="rp-glow"></div>' + petSvg(i) + '<span class="rp-q" aria-hidden="true">?</span>';

  // left %, drift px, size px, delay s, duration s, colour
  const PARTS = [[12, -18, 6, 0, 3.2, "#5fe9ff"], [28, 14, 5, .6, 3.6, "#9b7bff"], [46, -10, 7, 1.2, 3.0, "#ff8a6e"], [62, 20, 5, 1.8, 3.4, "#ffffff"],
    [78, -14, 6, 2.2, 3.8, "#5fe9ff"], [90, 10, 5, .3, 3.3, "#9b7bff"], [20, 16, 6, 1.5, 3.5, "#ffd166"], [70, -22, 5, 2.6, 3.1, "#ff8a6e"],
    [8, 8, 14, .4, 3.8, "#ffd166"], [50, -6, 16, 1.4, 4.2, "#ffffff"], [84, 6, 13, 2.4, 3.9, "#5fe9ff"], [34, -12, 12, 3, 4.1, "#ff5fa2"]];

  function botMarkup() {
    const parts = PARTS.map((p, i) => '<span class="rb-p' + (i >= 8 ? " star" : "") + '" style="--x:' + p[0] + '%;--dx:' + p[1] + 'px;--s:' + p[2] + 'px;--d:' + p[3] + 's;--t:' + p[4] + 's;--c:' + p[5] + '"></span>').join("");
    return '<div class="rb-aura"></div><div class="rb-halo"></div><div class="rb-parts">' + parts + "</div>" + ROBOT_SVG;
  }

  const BACK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function meterHTML(cls, seg, label, ids, max) {
    return '<div class="rj-meter ' + cls + '" style="--seg:' + seg + '">' +
      '<div class="rj-mh"><span class="rj-ml">' + label + '</span><b class="rj-mv" id="' + ids[0] + '"></b></div>' +
      '<div class="rj-mt" id="' + ids[3] + '" role="progressbar" aria-label="' + label + ' progress" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="0"><i id="' + ids[1] + '"></i></div>' +
      '<p class="rj-mn" id="' + ids[2] + '"></p></div>';
  }

  function sectionHTML() {
    return '<section class="view" id="v-journey" inert>' +
      '<button class="back-btn glass" type="button" aria-label="Back">' + BACK_ICON + "<span>Back</span></button>" +
      '<h2 class="tools-title">My <span class="tools-accent">Robot Journey</span></h2>' +
      '<div class="rj" id="rj">' +
        '<p class="rj-welcome glass" id="rjWelcome"></p>' +

        '<section class="rj-card glass rj-hero">' +
          '<div class="rb-stage" id="rbStage" data-stage="1" role="button" tabindex="0" aria-label="Your robot companion. Tap to cheer it up.">' + botMarkup() + "</div>" +
          '<div class="rj-info">' +
            '<p class="rj-label">Current streak</p>' +
            '<div class="rj-streak"><b id="rjStreak">1</b><span id="rjUnit">Day</span></div>' +
            '<p class="rj-label">Current robot companion</p><span class="rj-chip" id="rjStageName"></span>' +
            '<p class="rj-msg" id="rjMsg" aria-live="polite"></p>' +
            '<div class="rj-week" id="rjWeek" aria-label="Your last 7 days"></div>' +
            '<p class="rj-best" id="rjBest"></p>' +
          "</div>" +
        "</section>" +

        '<section class="rj-card glass rj-points">' +
          '<h3 class="rj-h">Total points</h3>' +
          '<div class="rj-pts"><b id="rjPts">0</b><span>pts</span></div>' +
          '<p class="rj-next" id="rjNext"></p>' +
          '<div class="rj-bar"><i id="rjBar"></i></div>' +
          '<h4 class="rj-sub">Earn points today</h4>' +
          '<ul class="rj-tasks" id="rjTasks"></ul>' +
        "</section>" +

        '<section class="rj-card glass rj-wide">' +
          '<div class="rj-pathhead"><h3 class="rj-h">Streak path</h3><span class="rj-range" id="rjRange"></span></div>' +
          '<svg class="rj-path" id="rjPathSvg" viewBox="0 0 800 380" role="img" aria-label="Your streak progress path">' +
            '<defs>' +
              '<linearGradient id="rbFillG" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="740" y2="0"><stop offset="0" stop-color="#ffb09c"/><stop offset=".5" stop-color="#ff8a6e"/><stop offset="1" stop-color="#f32b0a"/></linearGradient>' +
              '<linearGradient id="rbNodeG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a6e"/><stop offset="1" stop-color="#c62507"/></linearGradient>' +
              '<filter id="rbBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>' +
              '<filter id="rbNodeGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
            "</defs>" +
            '<path d="M90 70 H710 C790 70 790 190 710 190 H90 C10 190 10 310 90 310 H710" fill="none" stroke="#f5583b" stroke-opacity=".5" stroke-width="46" stroke-linecap="round" filter="url(#rbBlur)"/>' +
            '<path d="M90 70 H710 C790 70 790 190 710 190 H90 C10 190 10 310 90 310 H710" fill="none" stroke="#d72607" stroke-opacity=".75" stroke-width="42" stroke-linecap="round"/>' +
            '<path id="rjTrack" d="M90 70 H710 C790 70 790 190 710 190 H90 C10 190 10 310 90 310 H710" fill="none" stroke="#1c0a07" stroke-width="34" stroke-linecap="round"/>' +
            '<path id="rjFill" d="M90 70 H710 C790 70 790 190 710 190 H90 C10 190 10 310 90 310 H710" fill="none" stroke="url(#rbFillG)" stroke-width="28" stroke-linecap="round" stroke-dasharray="0 4000"/>' +
            '<g id="rjNodes"></g>' +
          "</svg>" +
        "</section>" +

        '<section class="rj-card glass rj-wide rj-petcard">' +
          '<div class="rj-petshow"><div class="rp locked" id="rjPet"></div><p class="rj-petname" id="rjPetName"></p></div>' +
          '<div class="rj-petinfo">' +
            '<h3 class="rj-h">Robot Pet Reward</h3>' +
            '<p class="rj-reward">Reward: <b id="rjReward">Mystery Robot Pet</b> <span class="rj-owned" id="rjOwned" hidden>Owned</span></p>' +
            '<div class="rj-meters">' +
              meterHTML("rj-m-streak", 7, "Streak", ["rjMStreak", "rjMStreakBar", "rjMStreakNote", "rjMStreakT"], 7) +
              meterHTML("rj-m-reward", 10, "Reward progress", ["rjMReward", "rjPetBar", "rjMRewardNote", "rjPetT"], 100) +
            "</div>" +
            '<ul class="rj-facts"><li>Current Points: <b id="rjPetPts"></b></li><li>Progress: <b id="rjPetPct"></b></li><li>Remaining: <b id="rjPetRem"></b></li></ul>' +
            '<p class="rj-petmsg" id="rjPetMsg"></p>' +
            '<button class="pill-btn" id="rjClaim" type="button" hidden>Claim my Robot Pet</button>' +
          "</div>" +
          '<div class="rj-coll">' +
            '<div class="rj-collhead"><h4 class="rj-sub" style="margin-top:0">My Robot Pets</h4><span class="rj-collcount" id="rjCollCount"></span></div>' +
            '<p class="rj-collhint" id="rjCollHint"></p>' +
            '<div class="rj-pets" id="rjPets" role="group" aria-label="Your Robot Pets"></div>' +
          "</div>" +
        "</section>" +
      "</div>" +
    "</section>";
  }

  const OVERLAY_HTML =
    '<div class="rc" id="rc" inert aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="rcTitle">' +
      '<div class="rc-dim"></div>' +
      '<div class="rc-box glass">' +
        '<div class="rc-rays"></div>' +
        '<div class="rc-actors"><div class="rb-stage rc-bot" data-stage="4">' + botMarkup() + '</div><div class="rp rc-pet" id="rcPet"></div></div>' +
        '<h3 id="rcTitle">Congratulations! You\'ve unlocked your first Robot Pet!</h3>' +
        '<p id="rcText">You reached ' + CFG.GOAL + ' points. Your new Robot Pet is saved and ready for you.</p>' +
        '<button class="pill-btn" id="rcClaim" type="button">Claim my Robot Pet</button>' +
      "</div>" +
    "</div>";

  /* ======================================================================
     4. TOASTS + CONFETTI
     ====================================================================== */
  const queue = []; let toastBusy = false, toastBox;
  function toast(title, text, kind) { queue.push({ title: title, text: text, kind: kind }); if (!toastBusy) nextToast(); }
  function nextToast() {
    const t = queue.shift();
    if (!t) { toastBusy = false; return; }
    toastBusy = true;
    const el = document.createElement("div");
    el.className = "rj-toast " + (t.kind || "");
    const b = document.createElement("b"), sp = document.createElement("span");
    b.textContent = t.title; sp.textContent = t.text || "";
    el.append(b, sp); toastBox.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => { el.remove(); nextToast(); }, 350); }, 2600);
  }

  let cv, cx, bits = [], raf = 0, cW = 0, cH = 0, lastT = 0;
  const COL = ["#ff8a6e", "#5fe9ff", "#9b7bff", "#ffffff", "#ffd166", "#ff5fa2"];
  function fitCanvas() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    cW = window.innerWidth; cH = window.innerHeight;
    cv.width = cW * d; cv.height = cH * d; cx.setTransform(d, 0, 0, d, 0, 0);
  }
  function confetti(n, burst) {
    if (RM) return;
    fitCanvas();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 160 + Math.random() * 360;
      bits.push(burst
        ? { x: cW / 2, y: cH * .42, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, r: Math.random() * 6, vr: (Math.random() - .5) * 14, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, c: COL[i % COL.length], life: 2.6 + Math.random() }
        : { x: Math.random() * cW, y: -20 - Math.random() * cH * .4, vx: (Math.random() - .5) * 120, vy: 60 + Math.random() * 160, r: Math.random() * 6, vr: (Math.random() - .5) * 10, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, c: COL[i % COL.length], life: 4 + Math.random() * 2 });
    }
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function tick(t) {
    const dt = Math.min((t - lastT) / 1000, .05); lastT = t;
    cx.clearRect(0, 0, cW, cH);
    bits = bits.filter((b) => {
      b.vy += 420 * dt; b.vx *= .995; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.life -= dt;
      if (b.y > cH + 30 || b.life <= 0) return false;
      cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.min(1, b.life); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.restore();
      return true;
    });
    if (bits.length) raf = requestAnimationFrame(tick); else { raf = 0; cx.clearRect(0, 0, cW, cH); }
  }

  /* ======================================================================
     5. UI
     ====================================================================== */
  let el = {}, lastVisit = { kind: "same" }, unlockShown = false, quipI = -1, quipTimer = 0, pathInfo = null, view;

  function countTo(node, to) {
    const from = +node.dataset.v || 0; node.dataset.v = to;
    if (RM || from === to) { node.textContent = to; return; }
    const t0 = performance.now(), D = 700;
    (function step(t) { const k = Math.min(1, (t - t0) / D); node.textContent = Math.round(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  function welcomeText(s) {
    switch (lastVisit.kind) {
      case "first": return "Welcome! Your robot is activated and your streak starts at Day 1.";
      case "next":  return "Welcome back! You're on a " + s.streak + "-day streak and your robot is happy to see you.";
      case "reset": return "Welcome back! Your streak restarted at Day 1, but your robot is ready to grow again.";
      case "clock": return "Your device date looks earlier than your last visit, so today's check-in was not counted.";
      default:      return "Good to see you again! Today's check-in is already counted. Streak: Day " + s.streak + ".";
    }
  }

  // Which pet the big Robot Pet card shows: the chosen completed pet, else a pet waiting to be claimed, else the mystery silhouette
  function shownPet(s) {
    if (s.sel >= 0 && s.pets[s.sel] && s.pets[s.sel].claimed) return { i: s.sel, locked: false };
    const r = readyIdx(s);
    if (r >= 0) return { i: r, locked: false };
    return { i: Math.min(s.pets.length, PETS.length - 1), locked: true };
  }

  // completed (claimed) / chosen / ready to claim / in progress / locked
  function petStates(s) {
    return PETS.map((p, i) => {
      const o = s.pets[i];
      if (o) return o.claimed ? (s.sel === i ? "sel" : "own") : "ready";
      return i === s.pets.length ? "next" : "lock";
    });
  }

  function galleryHTML(states) {
    return states.map((st, i) => {
      const P = PETS[i], locked = st === "next" || st === "lock", off = st === "next" || st === "lock";
      let badges = "", sub = "";
      if (st === "sel") { badges = '<span class="rj-pet-b ok">Completed</span><span class="rj-pet-b on">Displayed</span>'; sub = "Shown above"; }
      else if (st === "own") { badges = '<span class="rj-pet-b">Completed</span>'; sub = "Tap to display"; }
      else if (st === "ready") { badges = '<span class="rj-pet-b">Ready to claim</span>'; sub = "Tap to claim"; }
      else if (st === "next") { badges = '<span class="rj-pet-b">In progress</span>'; sub = "Not earned yet"; }
      else { badges = '<span class="rj-pet-b">Locked</span>'; sub = "Not earned yet"; }
      return '<button type="button" class="rj-pet ' + st + '" data-i="' + i + '"' + (off ? " disabled" : "") + (st === "sel" || st === "own" ? ' aria-pressed="' + (st === "sel") + '"' : "") +
        ' aria-label="' + (locked ? "Mystery Robot Pet, not earned yet" : P.name + ", " + (st === "ready" ? "ready to claim" : st === "sel" ? "completed, displayed" : "completed, tap to display")) + '">' +
        '<span class="rp rp-mini' + (locked ? " locked" : "") + '" style="--pg:' + P.glow + '">' + petInner(i) + "</span>" +
        '<span class="rj-pet-n">' + (locked ? "Mystery Pet" : P.name) + "</span>" + badges + '<span class="rj-pet-s">' + sub + "</span></button>";
    }).join("");
  }

  function paint(s) {
    const today = dayKey(), streak = Math.max(1, s.streak), st = stageOf(streak);
    el.stage.dataset.stage = st.id;
    el.welcome.textContent = welcomeText(s);
    el.streak.textContent = streak; el.unit.textContent = streak === 1 ? "Day" : "Days";
    el.stageName.textContent = "Level " + st.id + " · " + st.name;
    if (!quipTimer) el.msg.textContent = st.msg;
    el.best.textContent = "Best streak: " + Math.max(s.best, streak) + (Math.max(s.best, streak) === 1 ? " day" : " days");
    el.week.innerHTML = week(s, today).map((w) => '<span class="' + (w.on ? "on" : "") + (w.today ? " today" : "") + '">' + w.label + "</span>").join("");

    // points + reward progress
    const P = petProgress(s), ri = readyIdx(s), owned = ownedCount(s);
    countTo(el.pts, s.points);
    el.bar.style.width = P.pct + "%"; el.petBar.style.width = P.pct + "%";
    el.next.textContent = ri >= 0 ? "Reward unlocked: " + PETS[ri].name + " the Robot Pet"
      : P.done ? "All Robot Pets collected!" : "Next reward: Mystery Robot Pet · " + P.rem + " more points";
    el.petPts.textContent = P.pts + "/" + CFG.GOAL; el.petPct.textContent = P.pct + "%"; el.petRem.textContent = P.rem + (P.rem === 1 ? " point" : " points");

    // reward line + badge
    el.reward.textContent = ri >= 0 ? PETS[ri].name + " the Robot Pet" : P.done ? "All Robot Pets collected" : "Mystery Robot Pet";
    el.owned.hidden = !(ri >= 0 || P.done);
    el.owned.textContent = P.done ? "Complete" : "Unlocked";

    // streak meter (7 days = top level) and reward meter (10 pts per segment)
    const sk = Math.min(streak, 7), nxt = STAGES.filter((x) => x.min > streak)[0];
    el.mStreak.textContent = "Day " + streak;
    el.mStreakBar.style.width = Math.round(sk / 7 * 100) + "%";
    el.mStreakT.setAttribute("aria-valuenow", sk);
    el.mStreakNote.textContent = nxt ? (nxt.min - streak) + (nxt.min - streak === 1 ? " more day" : " more days") + " to Level " + nxt.id + " · " + nxt.name : "Top level reached. Keep your streak going!";
    el.mReward.textContent = P.pct + "%";
    el.petT.setAttribute("aria-valuenow", P.pct);
    el.mRewardNote.textContent = ri >= 0 ? PETS[ri].name + " is ready to claim!" : P.done ? "Every Robot Pet is collected!" : P.pts + " of " + CFG.GOAL + " points toward " + (owned > 0 || s.pets.length > 0 ? "your next Robot Pet" : "your Robot Pet");

    // the big displayed pet
    const sh = shownPet(s), key = sh.i + ":" + (sh.locked ? 1 : 0);
    if (el.pet.dataset.k !== key) {
      const had = !!el.pet.dataset.k;
      el.pet.dataset.k = key; el.pet.style.setProperty("--pg", PETS[sh.i].glow); el.pet.innerHTML = petInner(sh.i);
      if (had && !RM) { el.pet.classList.remove("swap"); void el.pet.offsetWidth; el.pet.classList.add("swap"); setTimeout(() => el.pet.classList.remove("swap"), 700); }
    }
    el.pet.classList.toggle("locked", sh.locked);
    el.petName.textContent = sh.locked ? "Mystery Robot Pet" : "Displaying: " + PETS[sh.i].name;

    el.claim.hidden = ri < 0;
    el.claim.textContent = ri > 0 ? "Claim " + PETS[ri].name : "Claim my Robot Pet";
    el.petMsg.textContent = ri >= 0 ? PETS[ri].name + " is waiting for you. Claim your Robot Pet!"
      : P.done ? "You collected every Robot Pet! Choose your favorite below."
      : owned > 0 ? "Keep earning points! " + P.rem + " more points unlock your next Robot Pet."
      : "Keep journaling your progress! Earn " + P.rem + " more points to unlock your Robot Pet.";

    // collection: completed vs not yet earned (only rebuilt when something changed)
    const states = petStates(s), sig = states.join(",");
    el.collCount.textContent = owned + " / " + PETS.length + " completed";
    el.collHint.textContent = owned > 1 ? "Tap a completed robot pet to display it in this section." : "Finish rewards to complete more pets. Completed pets can be chosen as your displayed pet.";
    if (el.pets.dataset.sig !== sig) { el.pets.dataset.sig = sig; el.pets.innerHTML = galleryHTML(states); }

    // today's tasks
    el.tasks.innerHTML = [["visit", "Open the website today", null]].concat(Object.keys(ACT).map((k) => [k, "Finish " + ACT[k].label, ACT[k].href])).map((r) => {
      const done = !!s.earned[today + ":" + r[0]];
      return '<li class="' + (done ? "done" : "") + '"><span class="rj-ck">' + (done ? "✓" : "") + '</span><span class="rj-tl">' + r[1] + '</span><span class="rj-tp">+' + CFG.ACTIVITY + "</span>" + (!done && r[2] ? '<a class="rj-go" href="' + r[2] + '">Go</a>' : "") + "</li>";
    }).join("");

    drawPath(streak, false);
  }

  /* ---- winding path ---- */
  const NS = "http://www.w3.org/2000/svg", PX = [90, 245, 400, 555, 710], PY = [70, 190, 310];
  const nodePos = (i) => { const r = Math.floor(i / 5), c = i % 5; return { x: r % 2 ? PX[4 - c] : PX[c], y: PY[r] }; };
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  function measurePath() {
    if (pathInfo) return pathInfo;
    const track = $("rjTrack"); let total = 3000, lens = null;
    try {
      total = track.getTotalLength();
      const pts = []; for (let l = 0; l <= total; l += 3) pts.push(track.getPointAtLength(l));
      lens = [];
      for (let i = 0; i < CFG.PAGE; i++) {
        const n = nodePos(i); let best = 0, bd = 1e12;
        pts.forEach((p, k) => { const d = (p.x - n.x) * (p.x - n.x) + (p.y - n.y) * (p.y - n.y); if (d < bd) { bd = d; best = k * 3; } });
        lens.push(best);
      }
    } catch (e) { lens = []; for (let i = 0; i < CFG.PAGE; i++) lens.push(total * i / (CFG.PAGE - 1)); }
    pathInfo = { total: total, lens: lens };
    return pathInfo;
  }

  function drawPath(streak, animate) {
    const idx = (streak - 1) % CFG.PAGE, page = Math.floor((streak - 1) / CFG.PAGE), base = page * CFG.PAGE;
    const g = $("rjNodes"), info = measurePath();
    g.textContent = "";
    $("rjRange").textContent = "Days " + (base + 1) + " to " + (base + CFG.PAGE);
    for (let i = 0; i < CFG.PAGE; i++) {
      const p = nodePos(i), day = base + i + 1, state = i < idx ? "done" : i === idx ? "now" : "lock";
      const stg = page === 0 ? STAGES.filter((x) => x.min === day)[0] : null;
      const goal = i === CFG.PAGE - 1, big = !!stg || goal || (page === 0 && i === 0);
      const n = svgEl("g", { class: "pn " + state + (big ? " ms" : ""), transform: "translate(" + p.x + " " + p.y + ")" }, g);
      if (state !== "lock") n.setAttribute("filter", "url(#rbNodeGlow)");
      if (state === "now") svgEl("circle", { class: "pn-ring", r: 28 }, n);
      svgEl("circle", { class: "pn-c", r: big ? 25 : 21 }, n);
      svgEl("text", { y: 1 }, n).textContent = day;
      const lab = page === 0 ? (i === 0 ? "START" : stg ? "LEVEL " + stg.id : goal ? "GOAL" : "") : (goal ? "GOAL" : "");
      if (lab) svgEl("text", { class: "pn-lab", y: 44 }, n).textContent = lab;
      if (state === "now") {
        const m = svgEl("g", { transform: "translate(0 -46)" }, n), b = svgEl("g", { class: "pn-bot" }, m);
        svgEl("line", { x1: 0, y1: -14, x2: 0, y2: -20, stroke: "#cfc8f5", "stroke-width": 2.5, "stroke-linecap": "round" }, b);
        svgEl("circle", { cx: 0, cy: -22, r: 3.5, fill: "#ffd166" }, b);
        svgEl("rect", { x: -14, y: -14, width: 28, height: 24, rx: 10, fill: "url(#rbShell)", stroke: "#b9b1ea", "stroke-width": 1.2 }, b);
        svgEl("rect", { x: -10, y: -9, width: 20, height: 13, rx: 6, fill: "#14102a" }, b);
        svgEl("circle", { cx: -4.5, cy: -2.5, r: 2.6, fill: "#7ff3ff" }, b); svgEl("circle", { cx: 4.5, cy: -2.5, r: 2.6, fill: "#7ff3ff" }, b);
      }
    }
    const fill = $("rjFill"), target = info.lens[idx] + " " + info.total;
    if (animate && !RM) { fill.style.transition = "none"; fill.style.strokeDasharray = "0 " + info.total; void fill.getBoundingClientRect(); fill.style.transition = ""; requestAnimationFrame(() => { fill.style.strokeDasharray = target; }); }
    else fill.style.strokeDasharray = target;
  }

  /* ---- robot reactions ---- */
  function cheer() {
    [el.stage].forEach((s) => { s.classList.remove("cheer"); void s.offsetWidth; s.classList.add("cheer"); setTimeout(() => s.classList.remove("cheer"), 1300); });
  }
  function say(text, ms) {
    el.msg.textContent = text; clearTimeout(quipTimer);
    quipTimer = setTimeout(() => { quipTimer = 0; paint(store.load()); }, ms || 4000);
  }
  function quip() {
    const s = store.load(), P = petProgress(s), sh = shownPet(s);
    const L = ["Day " + Math.max(1, s.streak) + " together! I'm glowing because of you.",
      ownedCount(s) > 0 ? PETS[sh.i].name + " and I are ready for more adventures!" : "Only " + P.rem + " more points until your Robot Pet!",
      "Finish a quiz or a game to power me up!", "Come back tomorrow and I'll grow even stronger!"];
    quipI = (quipI + 1) % L.length; return L[quipI];
  }

  /* ---- unlock celebration ---- */
  function showUnlock() {
    if (unlockShown) return;
    const cur = store.load(), i = readyIdx(cur);
    if (i < 0) return;                                  // nothing to celebrate (or everything is already claimed)
    unlockShown = true;
    const P = PETS[i], pet = $("rcPet");
    pet.style.setProperty("--pg", P.glow); pet.innerHTML = '<div class="rp-glow"></div>' + petSvg(i);
    $("rcTitle").textContent = i === 0 ? "Congratulations! You've unlocked your first Robot Pet!" : "Congratulations! You've unlocked " + P.name + "!";
    $("rcText").textContent = "You reached " + (CFG.GOAL * (i + 1)) + " points. " + (i === 0 ? "Your new Robot Pet" : P.name) + " is saved and ready for you.";
    $("rcClaim").textContent = i === 0 ? "Claim my Robot Pet" : "Claim " + P.name;
    const rc = $("rc"); rc.inert = false; rc.setAttribute("aria-hidden", "false"); rc.classList.add("on");
    setTimeout(() => $("rcClaim").focus({ preventScroll: true }), 450);
    confetti(150); setTimeout(() => confetti(90, true), 600);
  }
  function closeUnlock() {
    const rc = $("rc"); rc.classList.remove("on"); rc.inert = true; rc.setAttribute("aria-hidden", "true");
  }
  function claim() {
    const s = store.load(), i = readyIdx(s);
    if (i >= 0) {
      s.pets[i].claimed = true; s.sel = i;               // the pet you just completed becomes the displayed one
      store.save(s); toast("Robot Pet added", PETS[i].name + " is now part of your collection.", "mile"); confetti(70, true);
    }
    unlockShown = false;
    closeUnlock(); paint(store.load());
    if (location.hash !== "#journey") location.hash = "#journey";
    if (readyIdx(store.load()) >= 0) maybeShowUnlock(900);   // another pet was already waiting
  }
  function maybeShowUnlock(delay) {
    if (readyIdx(store.load()) >= 0) setTimeout(showUnlock, delay || 900);
  }

  /* ---- choose which completed pet is displayed ---- */
  function selectPet(i) {
    const s = store.load();
    if (!s.pets[i] || !s.pets[i].claimed || s.sel === i) return;
    s.sel = i; store.save(s); paint(s);
    toast("Robot Pet switched", PETS[i].name + " is now your displayed pet.", "mile");
    const b = el.pets.querySelector('[data-i="' + i + '"]'); if (b) b.focus({ preventScroll: true });
  }

  /* ---- check-in (daily visit) ---- */
  function checkIn(first) {
    const s = store.load(), r = visit(s, dayKey());
    if (r.kind === "first" || r.kind === "next" || r.kind === "reset") store.save(s);
    if (first) lastVisit = { kind: r.kind }; else if (r.kind !== "same" && r.kind !== "clock") lastVisit = { kind: r.kind };
    const changed = r.kind === "first" || r.kind === "next" || r.kind === "reset";
    if (first || changed) {
      const st = stageOf(Math.max(1, s.streak));
      if (r.kind === "first") toast("Welcome!", "Day 1 · " + st.msg);
      else if (r.kind === "next") toast("Welcome back!", "Day " + s.streak + " streak · " + st.msg);
      else if (r.kind === "reset") toast("Streak restarted", "Day 1 · " + stageOf(1).msg);
      if (r.milestone) { toast("Streak milestone!", r.milestone >= 14 ? r.milestone + " days in a row! Your robot is unstoppable!" : "Day " + r.milestone + " · " + st.msg, "mile"); confetti(60, true); }
      if (r.gained) toast("+" + r.gained + " points", "Daily visit", "pts");
    }
    paint(s);
    if (changed && r.gained) cheer();
    if (r.unlocked && !first) setTimeout(showUnlock, 900);
    return r;
  }

  function onActivity(kind) {
    checkIn(false);                                    // covers the case where midnight passed while the page stayed open
    const s = store.load(), g = activity(s, kind, dayKey());
    if (g.ok) {
      store.save(s); paint(s);
      toast("+" + CFG.ACTIVITY + " points", ACT[kind].label + " completed", "pts");
      cheer(); say("+" + CFG.ACTIVITY + " points! That powers me up!", 3500);
      if (g.unlocked) setTimeout(showUnlock, 900);
    } else {
      toast("Already earned today", ACT[kind].label + " points can be earned again tomorrow.");
    }
  }

  /* ---- page scrolling: nav fade, header fade (phone), body flag for the footer ---- */
  function syncBody() {
    const on = location.hash === "#journey";
    document.body.classList.toggle("is-journey", on);
    if (!on) document.body.classList.remove("journey-scrolled");
  }
  function updateScroll() {
    if (!view) return;
    const st = view.scrollTop;
    document.body.classList.toggle("journey-scrolled", st > 6 && document.body.classList.contains("is-journey"));
    const head = view.querySelector(".tools-title");
    if (head) {
      const phone = window.matchMedia("(max-width: 767px)").matches;
      const dist = Math.max(60, head.offsetTop + head.offsetHeight - 110);
      head.style.setProperty("--hf", phone ? Math.max(0, 1 - st / dist).toFixed(3) : "1");
    }
  }

  function onOpen() { syncBody(); const s = store.load(); paint(s); drawPath(Math.max(1, s.streak), true); view.scrollTop = 0; updateScroll(); }

  /* ======================================================================
     6. START
     ====================================================================== */
  function start() {
    document.body.insertAdjacentHTML("afterbegin", DEFS);
    const footer = $("footer");
    if (footer) footer.insertAdjacentHTML("beforebegin", sectionHTML()); else document.body.insertAdjacentHTML("beforeend", sectionHTML());
    document.body.insertAdjacentHTML("beforeend", OVERLAY_HTML + '<div class="rj-toasts" id="rjToasts" aria-live="polite"></div><canvas class="rb-confetti" id="rbConfetti" aria-hidden="true"></canvas>');
    toastBox = $("rjToasts"); cv = $("rbConfetti"); cx = cv.getContext("2d");
    view = $("v-journey");
    // same copyright + icons, placed after the last card, so the footer only appears once all Journey content has ended
    if (footer) { const f = footer.cloneNode(true); f.removeAttribute("id"); f.classList.add("footer-inline"); view.appendChild(f); }
    el = { rj: $("rj"), welcome: $("rjWelcome"), stage: $("rbStage"), streak: $("rjStreak"), unit: $("rjUnit"), stageName: $("rjStageName"), msg: $("rjMsg"), week: $("rjWeek"), best: $("rjBest"),
      pts: $("rjPts"), next: $("rjNext"), bar: $("rjBar"), tasks: $("rjTasks"), pet: $("rjPet"), petName: $("rjPetName"), reward: $("rjReward"), owned: $("rjOwned"), petBar: $("rjPetBar"),
      petPts: $("rjPetPts"), petPct: $("rjPetPct"), petRem: $("rjPetRem"), petMsg: $("rjPetMsg"), claim: $("rjClaim"),
      mStreak: $("rjMStreak"), mStreakBar: $("rjMStreakBar"), mStreakNote: $("rjMStreakNote"), mStreakT: $("rjMStreakT"),
      mReward: $("rjMReward"), mRewardNote: $("rjMRewardNote"), petT: $("rjPetT"),
      pets: $("rjPets"), collCount: $("rjCollCount"), collHint: $("rjCollHint") };

    // plug into the existing router in script.js
    try {
      views.journey = view; VIEW_OF.journey = "journey"; NAV_OF.journey = "journey"; BACK_OF.journey = "#home";
    } catch (e) { console.warn("Robot Journey: script.js router not found. Load robot.js after script.js.", e); }

    // Journey search result -> open the dashboard (instead of the "Coming soon" popup)
    try {
      const j = SEARCH_ITEMS.filter((x) => x.title === "Journey")[0];
      if (j) { j.desc = "Your robot streak, points and Robot Pet"; j.kw += " streak robot pet points reward daily progress"; j.run = () => go("#journey"); }
      SEARCH_ITEMS.push({ type: "Reward", title: "Robot Pet", desc: "Earn " + CFG.GOAL + " points to unlock your pet", kw: "robot pet reward points streak unlock companion collection", run: () => go("#journey") });
    } catch (e) { /* search not available */ }

    view.querySelector(".back-btn").addEventListener("click", () => { try { go("#home"); } catch (e) { location.hash = "#home"; } });
    el.stage.addEventListener("click", () => { cheer(); say(quip(), 4200); });
    el.stage.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cheer(); say(quip(), 4200); } });
    el.claim.addEventListener("click", claim);
    $("rcClaim").addEventListener("click", claim);
    el.pets.addEventListener("click", (e) => {
      const b = e.target.closest(".rj-pet"); if (!b || b.disabled) return;
      if (b.classList.contains("ready")) { unlockShown = false; showUnlock(); return; }   // unlocked, not claimed yet: claim it
      selectPet(+b.dataset.i);
    });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("rc").classList.contains("on")) { e.stopPropagation(); closeUnlock(); } }, true);

    // finishing an activity = the results screen (.res) appears in that activity's panel
    [["m-body", "match"], ["q-body", "quiz"], ["s-body", "sim"]].forEach((pair) => {
      const body = $(pair[0]); if (!body) return;
      let counted = false;
      new MutationObserver(() => {
        const has = !!body.querySelector(".res");
        if (has && !counted) { counted = true; onActivity(pair[1]); } else if (!has) counted = false;
      }).observe(body, { childList: true });
    });

    view.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("hashchange", () => { syncBody(); if (location.hash === "#journey") onOpen(); });
    window.addEventListener("storage", (e) => { if (e.key === CFG.KEY) paint(store.load()); });       // another tab changed something
    document.addEventListener("visibilitychange", () => { if (!document.hidden) checkIn(false); });    // new day started while the tab was open
    window.addEventListener("resize", () => { fitCanvas(); updateScroll(); });

    fitCanvas();
    syncBody();
    checkIn(true);
    maybeShowUnlock(1400);
    if (location.hash === "#journey") { try { render(); } catch (e) { /* ignore */ } onOpen(); }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  /* ---- TESTING HELPERS (type these in the browser console; delete this block before going public) ----
     Robot.state()            show saved progress
     Robot.reset()            wipe everything
     Robot.unlock()           unlock ALL pets, unclaimed  -> shows the celebration popup for each
     Robot.unlock(2)          unlock the first 2 pets, unclaimed
     Robot.unlock(4, true)    unlock 4 pets already claimed -> test the gallery / pet switching
     Robot.setStreak(7)       pretend you have a 7-day streak (robot stage + path)  */
  window.Robot = {
    state: () => store.load(),
    reset: () => { store.save(fresh()); paint(store.load()); drawPath(1, false); },
    unlock: (n, claimed) => {
      const s = store.load(), t = dayKey();
      n = Math.min(n == null ? PETS.length : n, PETS.length);
      while (s.pets.length < n) s.pets.push({ at: t, claimed: !!claimed });
      s.points = Math.max(s.points, CFG.GOAL * s.pets.length);
      if (claimed && s.sel < 0) s.sel = 0;
      store.save(s); paint(s);
      if (!claimed) { unlockShown = false; maybeShowUnlock(300); }
    },
    setStreak: (n) => {
      const s = store.load(), t = dayKey();
      n = Math.max(1, Math.floor(+n || 1));
      s.streak = n; s.best = Math.max(s.best, n); s.last = t;
      s.history = []; const base = dayNum(t);
      for (let i = Math.min(n, 7) - 1; i >= 0; i--) { const d = new Date((base - i) * 864e5); s.history.push(d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate())); }
      store.save(s); paint(s); drawPath(n, true);
    }
  };
})();
