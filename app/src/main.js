// Sprout Together: the game, moved out of the single-page prototype.
// Later slices split this file further (see the MVP plan, phase 0).
// Fonts ship with the app (SIL Open Font License), so nothing loads from Google.
import "@fontsource/dynapuff/latin-400.css";
import "@fontsource/dynapuff/latin-500.css";
import "@fontsource/dynapuff/latin-600.css";
import "@fontsource/dynapuff/latin-700.css";
import "@fontsource/m-plus-rounded-1c/latin-500.css";
import "@fontsource/m-plus-rounded-1c/latin-ext-500.css";
import "@fontsource/m-plus-rounded-1c/latin-700.css";
import "@fontsource/m-plus-rounded-1c/latin-ext-700.css";
import "@fontsource/m-plus-rounded-1c/latin-800.css";
import "@fontsource/m-plus-rounded-1c/latin-ext-800.css";
import "./styles/app.css";
import {
  COLORS, INK, NEEDS, AWAKE, ASLEEP, STAGES,
  ANIMALS, MAGIC, PATHS, LEAFY, LEAN, SNACKS,
  TREATS, LOW, MID, happyLines, BOOPS, HEART,
  heartSvg, COIN, SMALL_HEART, WEAR, SLOTS, DECOR,
  DECOR_ORDER, NUDGES, TOPICS, FAST_SYMS, MEM_FACES, MEM_MOVES,
  GAME_TITLES, GAME_SHORT, LIVE_GAMES, FRUITS, FEED_SECS, DRAW_SECS,
  WORDS, INKS, WIDTHS, RPS, BEATS, RPS_LOSE,
  RPS_WIN, ICONS, LOG_COLOR, CARE,
} from "./data/constants.js";

// ================= Drawing data that needs the pet model =================
const formOf = (p) => (p && p.path && stageOf(p.xp) >= 2 ? p.path : null);
const petColors = (p) => { const A = ANIMALS[formOf(p)]; return A ? [A.fill, A.edge] : COLORS[p.color] || COLORS.peach; };
// Face markings shared by the flat drawing and the 3D face: "under" goes below the eyes, "over" on top.
function faceOps(form, grown, layer) {
  const A = ANIMALS[form]; if (!A) return [];
  const o = [];
  if (layer === "under") {
    if (A.belly) o.push(["e", 0, -22, 44, 23, A.belly]);
    if (form === "cat") {
      o.push(["p", "M0,-99 C-5,-103 -13,-107 -13,-114 C-13,-120 -6,-122 0,-116 C6,-122 13,-120 13,-114 C13,-107 5,-103 0,-99 Z", A.edge]);
      o.push(["e", 0, -47, 19, 12, "#FFFFFF"]);
    } else if (form === "dog") {
      o.push(["e", 0, -47, 20, 13, "#FFF8EC"], ["e", -50, -24, 14, 11, "#DDA772", 1, .3]);
      if (grown) o.push(["e", 55, -18, 9, 7.5, "#DDA772", 1, -.2], ["e", -30, -9, 6, 5, "#DDA772"]);
    } else if (form === "owl") {
      o.push(["e", -26, -68, 24, 25, "#F8EAD3"], ["e", 26, -68, 24, 25, "#F8EAD3"], ["s", "M-52,-90 Q-27,-102 0,-82 Q27,-102 52,-90", A.edge, 3.5, .7]);
      if (grown) o.push(["s", "M-30,-34 q7.5,7 15,0 q7.5,7 15,0 q7.5,7 15,0 q7.5,7 15,0 M-22,-20 q7.5,7 15,0 q7.5,7 15,0 q7.5,7 15,0", "#C49A72", 2.6, .9]);
    } else if (form === "fox") {
      o.push(["p", "M-74,-44 C-60,-32 -40,-30 -22,-46 C-16,-36 -8,-33 0,-33 C8,-33 16,-36 22,-46 C40,-30 60,-32 74,-44 C70,-12 40,0 0,0 C-40,0 -70,-12 -74,-44 Z", "#FFF6EC"]);
    } else if (form === "panda") {
      const patch = "M-49,-37 C-47,-58 -45,-87 -24,-88 C-8,-88 -5,-73 -8,-62 C-11,-48 -28,-38 -49,-37 Z";
      o.push(["p", patch, "#3E3843"], ["p", patch.replace(/(-?)(\d+(?:\.\d+)?),/g, (m, sg, n) => (sg ? "" : "-") + n + ","), "#3E3843"]);
    } else if (form === "bear") {
      o.push(["e", 0, -47, 21, 14, "#F4DAB9"]);
    } else if (form === "goat") {
      o.push(["e", 0, -48, 18, 12, "#FFE9E4"]);
    }
  } else if (A.nose) {
    o.push(A.nose === INK ? ["e", 0, -56, 6.5, 4.5, INK] : ["p", "M-5.5,-59 L5.5,-59 L0,-53.5 Z", A.nose]);
  }
  return o;
}
const opsSvg = (ops) => ops.map((q) => q[0] === "e"
  ? `<ellipse cx="${q[1]}" cy="${q[2]}" rx="${q[3]}" ry="${q[4]}" fill="${q[5]}"${q[6] !== undefined && q[6] !== 1 ? ` opacity="${q[6]}"` : ""}${q[7] ? ` transform="rotate(${(q[7] * 180 / Math.PI).toFixed(1)} ${q[1]} ${q[2]})"` : ""}/>`
  : q[0] === "p" ? `<path d="${q[1]}" fill="${q[2]}"/>`
  : `<path d="${q[1]}" fill="none" stroke="${q[2]}" stroke-width="${q[3]}" stroke-linecap="round" stroke-linejoin="round"${q[4] ? ` opacity="${q[4]}"` : ""}/>`).join("");
// Flat (fallback) ears, beaks and tails for the animals.
function animal2d(k, grown, fill, edge, bare) {
  let back = "", front = "", top = "";
  const st = (w = 3) => `stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"`;
  const tail = (d, w) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;
  // Every Sprout keeps its leaf when it grows into an animal; grown ones have two.
  if (LEAFY[k] && !bare) top += `<path d="M0,-116 C3,-126 -3,-132 1,-140" fill="none" stroke="#4E9A55" stroke-width="4" stroke-linecap="round"/><g transform="translate(1,-138)">${leaf(-20, grown ? 26 : 22)}</g>${grown ? `<g transform="translate(1,-134)">${leaf(200, 20)}</g>` : ""}`;
  if (k === "rabbit") {
    const len = grown ? 84 : 62, rx = grown ? 15 : 13, lo = Math.round(len * .62), up = Math.round(len * .6);
    back += `<g transform="translate(-22,-106) rotate(-10)"><ellipse cx="0" cy="${-len / 2}" rx="${rx}" ry="${len / 2}" fill="${fill}" ${st()}/><ellipse cx="0" cy="${-len / 2 + 3}" rx="${grown ? 7 : 6}" ry="${len / 2 - 11}" fill="#FFB3C7"/></g>`;
    back += `<g transform="translate(22,-106) rotate(8)"><g transform="translate(0,${-lo + rx}) rotate(100)"><ellipse cx="0" cy="${-up / 2 + rx / 2}" rx="${rx}" ry="${up / 2}" fill="${fill}" ${st()}/></g><ellipse cx="0" cy="${-lo / 2}" rx="${rx}" ry="${lo / 2}" fill="${fill}" ${st()}/><ellipse cx="0" cy="${-lo / 2 + 3}" rx="${grown ? 7 : 6}" ry="${lo / 2 - 9}" fill="#FFB3C7"/></g>`;
  } else if (k === "goat") {
    back += mirror(`<g transform="translate(-58,-90) rotate(18)"><ellipse cx="-18" cy="0" rx="24" ry="10" fill="${fill}" ${st()}/><ellipse cx="-19" cy="0" rx="15" ry="5" fill="#FFC6D2"/></g>`);
    front += mirror(`<path d="${grown ? "M-22,-106 C-28,-130 -44,-144 -58,-128" : "M-20,-106 C-24,-124 -31,-134 -40,-132"}" fill="none" stroke="#A9765A" stroke-width="${grown ? 12 : 9}" stroke-linecap="round"/>`);
    if (!bare) top += `<g fill="#FFFBF3" ${st(2.5)}><circle cx="-12" cy="-116" r="9"/><circle cx="12" cy="-116" r="9"/><circle cx="0" cy="-122" r="11"/></g>`;
  } else if (k === "cat" || k === "fox") {
    const E = { cat: grown ? ["M-54,-94 L-48,-140 L-14,-114 Z", "M-47,-101 L-44,-130 L-23,-113 Z"] : ["M-50,-96 L-44,-132 L-16,-114 Z", "M-44,-102 L-41,-124 L-24,-113 Z"],
      fox: grown ? ["M-58,-90 L-56,-150 L-14,-114 Z", "M-50,-99 L-51,-138 L-24,-113 Z"] : ["M-54,-92 L-50,-140 L-16,-112 Z", "M-47,-100 L-46,-130 L-25,-111 Z"] }[k];
    back += mirror(`<path d="${E[0]}" fill="${fill}" ${st()}/><path d="${E[1]}" fill="${k === "fox" ? "#FFF6EC" : "#FFB3C7"}"/>`);
    if (k === "cat") { back += tail("M56,-14 C92,-10 104,-40 96,-66", grown ? 11 : 9) + `<circle cx="96" cy="-66" r="${grown ? 6.5 : 5.5}" fill="#FFFFFF"/>`; front += mirror(`<path d="M-60,-46 L-88,-52 M-60,-40 L-88,-38" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`); }
    else back += `<g transform="translate(84,-52) rotate(40)"><ellipse rx="${grown ? 26 : 22}" ry="${grown ? 50 : 42}" fill="${fill}" ${st()}/><ellipse cy="${grown ? -36 : -30}" rx="${grown ? 17 : 14}" ry="${grown ? 18 : 15}" fill="#FFF6EC"/></g>`;
  } else if (k === "dog") {
    const ear = (x, rot, col, ed) => `<g transform="translate(${x},-104) rotate(${rot})"><ellipse cx="0" cy="${grown ? 30 : 24}" rx="${grown ? 20 : 17}" ry="${grown ? 36 : 28}" fill="${col}" stroke="${ed}" stroke-width="3"/></g>`;
    front += ear(-48, 22, "#B97B4C", "#94603A") + ear(48, -22, "#7A5238", "#5A3B28");
    back += tail("M58,-40 C76,-48 80,-62 76,-76", 8);
  } else if (k === "owl") {
    if (!bare) back += mirror(`<path d="${grown ? "M-58,-96 L-66,-136 L-26,-112 Z" : "M-52,-98 L-58,-128 L-26,-112 Z"}" fill="${fill}" ${st()}/>`);
    front += `<path d="M-7,-60 L7,-60 L0,-45 Z" fill="#FFA63A" stroke="#E5801F" stroke-width="2" stroke-linejoin="round"/>`;
  } else if (k === "duck") {
    front += `<ellipse cx="0" cy="-44" rx="12" ry="5.5" fill="#F2862C" stroke="#D96F1C" stroke-width="2"/><ellipse cx="0" cy="-51" rx="18" ry="7" fill="#FF9F3A" stroke="#E5801F" stroke-width="2.5"/>`;
  } else if (k === "panda") {
    back += mirror(`<circle cx="-50" cy="-102" r="17" fill="#3E3843"/>`);
  } else if (k === "bear") {
    back += mirror(`<circle cx="-50" cy="-102" r="18" fill="${fill}" ${st()}/><circle cx="-50" cy="-102" r="9" fill="#E9B78E"/>`);
  }
  return { back, front, top };
}
// ================= State =================
const state = {
  mode: "loading", pet: null, petResolved: false,
  log: [], days: new Map(), note: null, gifts: new Set(), nudge: null, nick: new Map(), matches: [],
  quiz: null, quizAns: new Map(), quizJudge: new Map(),
  busy: false, playing: false, tray: false, shopTab: "wear",
  tempLine: null, tempUntil: 0, adoptColor: "peach", setColor: "peach",
  choosing: null, repicking: false, view: "home", openGame: null,
  peers: [], myPeer: null, game: null, invite: null, myName: "",
  scores: [], drawings: [], claims: new Set(),
};
let db = null, user = null, room = null, meId = null;
let sound = true;
try { sound = localStorage.getItem("sprout-sound") !== "off"; } catch (e) {}
let nudgeDone = 0;
try { nudgeDone = Number(localStorage.getItem("sprout-nudge-done")) || 0; } catch (e) {}

const $ = (s) => document.querySelector(s);
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k === "html") n.innerHTML = v; // constant markup from this script only
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of kids) if (c != null && c !== false) n.append(c);
  return n;
};
const clamp = (v) => Math.max(0, Math.min(100, v));
const num = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
const int = (v, lo, hi, d) => { const n = Math.round(num(v, d)); return Math.max(lo, Math.min(hi, n)); };
const str = (v, max) => String(v == null ? "" : v).slice(0, max);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const seeded = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const weekKey = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(x); };
const weekStart = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.getTime(); };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const ME = () => meId || "local";
const isNight = () => { const h = new Date().getHours(); return h < 7 || h >= 20; };
const coinText = (n) => { const s = el("span", { class: "row", style: "gap:4px;display:inline-flex" }); s.innerHTML = COIN; s.append(String(n)); return s; };

// ================= Pet model =================
function cleanPet(d) {
  if (!d) return null;
  const s = d.stats || {};
  const born = num(d.born, Date.now());
  const owned = Array.isArray(d.owned) ? [...new Set(d.owned.filter((x) => WEAR[x] || DECOR[x]))] : [];
  const slot = (v, sl) => (WEAR[v] && WEAR[v].slot === sl && owned.includes(v) ? v : null);
  const pantry = {};
  if (d.pantry && typeof d.pantry === "object") for (const t of TREATS) { const c = int(d.pantry[t.id], 0, 99, 0); if (c > 0) pantry[t.id] = c; }
  return {
    name: str(d.name || "Sprout", 20),
    color: COLORS[d.color] ? d.color : "peach",
    born, xp: Math.max(0, num(d.xp, 0)),
    stats: { food: clamp(num(s.food, 70)), joy: clamp(num(s.joy, 70)), energy: clamp(num(s.energy, 70)), clean: clamp(num(s.clean, 70)) },
    t: num(d.t, Date.now()), asleep: !!d.asleep,
    coins: Math.max(0, Math.floor(num(d.coins, num(d.hearts, 0)))),
    owned, hat: slot(d.hat, "hat"), face: slot(d.face, "face"), neck: slot(d.neck, "neck"),
    decor: Array.isArray(d.decor) ? [...new Set(d.decor.filter((x) => DECOR[x] && owned.includes(x)))] : [],
    fav: SNACKS.some((x) => x.id === d.fav) ? d.fav : SNACKS[Math.floor(born / 1000) % SNACKS.length].id,
    favKnown: !!d.favKnown,
    path: PATHS[d.path] ? d.path : null,
    pantry,
  };
}
const petDoc = (p) => ({ name: p.name, color: p.color, born: p.born, xp: p.xp, stats: p.stats, t: p.t, asleep: p.asleep, coins: p.coins, owned: p.owned, hat: p.hat, face: p.face, neck: p.neck, decor: p.decor, fav: p.fav, favKnown: p.favKnown, path: p.path, pantry: p.pantry });
function current(p, now = Date.now()) {
  const h = Math.max(0, (now - p.t) / 3.6e6);
  const r = p.asleep ? ASLEEP : AWAKE;
  const out = {};
  for (const [k] of NEEDS) out[k] = clamp(p.stats[k] + r[k] * h);
  return out;
}
const stageOf = (xp) => { let i = 0; STAGES.forEach(([min], j) => { if (xp >= min) i = j; }); return i; };
function stageName(p) {
  const st = stageOf(p.xp);
  if (st < 2) return STAGES[st][1];
  if (!p.path) return "Ready to grow up";
  return PATHS[p.path][st === 2 ? "young" : "grown"];
}
const roundStats = (s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.round(v * 10) / 10]));

// ================= People, nicknames, partner =================
const prof = {};
async function people(ids) {
  const u = [...new Set(ids.filter((x) => typeof x === "string" && x.startsWith("u_")))];
  if (!user || !u.length) return prof;
  try { Object.assign(prof, await user.profiles(u)); } catch (e) {}
  return prof;
}
const nickOf = (id) => (id && state.nick.get(id)) || "";
function partnerId() {
  const seen = new Map();
  const note = (id, t) => { if (id && id !== meId && id !== "local" && id !== "p2") seen.set(id, Math.max(seen.get(id) || 0, t)); };
  for (const d of state.days.values()) note(d.by, 1);
  for (const l of state.log) note(l.by, l.at);
  for (const a of state.quizAns.values()) note(a.by, a.at);
  for (const d of state.drawings) { note(d.by, d.at); note(d.guessedBy, d.at); }
  for (const p of state.peers) note(p.by || (p.presence && typeof p.presence.uid === "string" ? p.presence.uid : null), Date.now());
  let best = null, bt = -1;
  for (const [id, t] of seen) if (t > bt) { best = id; bt = t; }
  return best;
}
function nameOf(id) {
  if (!id || id === "local" || id === meId) return "You";
  if (id === "p2") return "Player 2";
  return nickOf(id) || (prof[id] && prof[id].name) || "Your partner";
}
const partnerName = () => { const pid = partnerId(); return pid ? nameOf(pid) : "your partner"; };
const myLabel = () => nickOf(meId) || state.myName || "Player 1";
const safeAvatar = (p) => p && p.avatarUrl && /^(data:|\/|https:\/\/)/.test(p.avatarUrl) ? p.avatarUrl : null;
function partnerOnline() { return state.peers.find((x) => !x.isMe && x.kind === "viewer") || null; }
const peerUid = (p) => (p ? p.by || (p.presence && typeof p.presence.uid === "string" ? p.presence.uid : null) : null);

// ================= Together =================
function dayCarers(date) { const s = new Set(); for (const d of state.days.values()) if (d.date === date) s.add(d.by || "local"); return s; }
function streak() {
  let n = 0; const d = new Date();
  if (dayCarers(dayKey(d)).size < 2) d.setDate(d.getDate() - 1);
  for (let i = 0; i < 400; i++) { if (dayCarers(dayKey(d)).size >= 2) { n++; d.setDate(d.getDate() - 1); } else break; }
  return n;
}
const bothToday = () => dayCarers(dayKey()).size >= 2;
const giftReady = () => !!state.pet && bothToday() && !state.gifts.has(dayKey());

// ================= Sound =================
let actx = null;
const SOUNDS = {
  boop: [[700, 1400, 0, .12]],
  nom: [[340, 230, 0, .08, "triangle"], [340, 230, .13, .08, "triangle"], [340, 230, .26, .08, "triangle"]],
  pop: [[900, 1900, 0, .06, "sine", .1]],
  happy: [[620, 940, 0, .1], [820, 1250, .11, .14]],
  bath: [[1200, 1800, 0, .05, "sine", .06], [1500, 2100, .08, .05, "sine", .06], [1100, 1700, .17, .05, "sine", .06]],
  yawn: [[520, 240, 0, .55, "sine", .07]],
  buy: [[780, 1560, 0, .12], [1170, 2340, .12, .2]],
  gift: [[660, 990, 0, .1], [880, 1320, .1, .1], [990, 1980, .2, .25]],
  win: [[660, 990, 0, .1], [880, 1320, .1, .1], [1100, 2200, .2, .35]],
  flip: [[500, 720, 0, .05, "triangle", .08]],
  match: [[700, 1050, 0, .08], [1050, 1575, .08, .12]],
  go: [[880, 900, 0, .12, "square", .05]],
  bad: [[300, 150, 0, .25, "sawtooth", .05]],
};
function play(name) {
  if (!sound || !SOUNDS[name]) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime + .01;
    for (const [f1, f2, st, dur, type = "sine", vol = .12] of SOUNDS[name]) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t0 + st);
      o.frequency.exponentialRampToValueAtTime(f2, t0 + st + dur);
      g.gain.setValueAtTime(.0001, t0 + st);
      g.gain.exponentialRampToValueAtTime(vol, t0 + st + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + st + dur);
      o.connect(g).connect(actx.destination);
      o.start(t0 + st); o.stop(t0 + st + dur + .03);
    }
  } catch (e) {}
}
function renderSoundBtn() {
  const b = $("#soundBtn");
  b.innerHTML = sound ? ICONS.soundOn : ICONS.soundOff;
  b.setAttribute("aria-label", sound ? "Sound on" : "Sound off"); b.title = sound ? "Sound on" : "Sound off";
  b.setAttribute("aria-pressed", String(sound));
}
$("#soundBtn").addEventListener("click", () => {
  sound = !sound;
  try { localStorage.setItem("sprout-sound", sound ? "on" : "off"); } catch (e) {}
  renderSoundBtn(); if (sound) play("boop");
});

// Pink or black look: a per-viewer choice remembered in this browser. Pink is the default.
const LOOK_KEY = "sprout-look";
const lookNow = () => (document.documentElement.dataset.look === "preto" ? "preto" : "rosa");
function renderLookBtn() {
  const b = $("#lookBtn"), next = lookNow() === "rosa" ? "black" : "pink";
  b.dataset.look = lookNow(); b.setAttribute("aria-label", `Switch to the ${next} look`); b.title = `Switch to the ${next} look`;
}
$("#lookBtn").addEventListener("click", () => {
  const n = lookNow() === "rosa" ? "preto" : "rosa";
  if (n === "preto") document.documentElement.dataset.look = "preto"; else delete document.documentElement.dataset.look;
  try { localStorage.setItem(LOOK_KEY, n); } catch (e) {}
  renderLookBtn();
});
try { if (localStorage.getItem(LOOK_KEY) === "preto") document.documentElement.dataset.look = "preto"; } catch (e) {}
renderLookBtn();

// ================= Drawing (constant markup; colours from fixed palettes) =================
const leaf = (rot, len) => `<g transform="rotate(${rot})"><path d="M0,0 C${len * .3},-${len * .55} ${len * .9},-${len * .45} ${len},-${len * .1} C${len * .7},${len * .25} ${len * .25},${len * .15} 0,0 Z" fill="#7ED08B" stroke="#4E9A55" stroke-width="2.5"/></g>`;
const flower = (x, y, c, r = 1) => { let pe = ""; for (let i = 0; i < 5; i++) pe += `<ellipse cx="0" cy="-5.5" rx="3.8" ry="5.8" fill="${c}" transform="rotate(${i * 72})"/>`; return `<g transform="translate(${x},${y}) scale(${r})">${pe}<circle r="3.6" fill="#FFD25E"/></g>`; };
const starPath = (cx, cy, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1); } return d + "Z"; };
const mirror = (s) => `${s}<g transform="scale(-1,1)">${s}</g>`;

function petInner(p, expr, opts = {}) {
  const [fill, edge] = petColors(p);
  const st = stageOf(p.xp);
  const w = (slot) => (opts[slot] !== undefined ? opts[slot] : p[slot]);
  const hat = w("hat"), faceItem = w("face"), neck = w("neck");
  const form = p.path && st >= 2 ? p.path : null;
  const grown = st >= 3;
  const A = ANIMALS[form], ring = !!(A && A.patches), lid = ring ? "#fff" : INK;
  const lookId = opts.still ? "" : ' id="look"';
  const eyesOpen = (y) => `<g class="blink">${ring ? `<ellipse cx="-25" cy="${y}" rx="12.5" ry="15" fill="#fff"/><ellipse cx="25" cy="${y}" rx="12.5" ry="15" fill="#fff"/>` : ""}
      <ellipse cx="-25" cy="${y}" rx="10" ry="12.5" fill="${INK}"/><ellipse cx="25" cy="${y}" rx="10" ry="12.5" fill="${INK}"/>
      <circle cx="-28.5" cy="${y - 5}" r="4.2" fill="#fff"/><circle cx="21.5" cy="${y - 5}" r="4.2" fill="#fff"/>
      <circle cx="-21" cy="${y + 4.5}" r="2" fill="#fff"/><circle cx="29" cy="${y + 4.5}" r="2" fill="#fff"/></g>`;
  const eyes = {
    happy: `<path d="M-35,-66 Q-25,-80 -15,-66 M15,-66 Q25,-80 35,-66" fill="none" stroke="${lid}" stroke-width="5.5" stroke-linecap="round"/>`,
    ok: eyesOpen(-68),
    sad: `${eyesOpen(-66)}<path d="M-38,-86 L-18,-82 M38,-86 L18,-82" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M-33,-54 q-5,9 0,12 q5,-3 0,-12z" fill="#8CCBF5"/>`,
    sleep: `<path d="M-35,-68 Q-25,-60 -15,-68 M15,-68 Q25,-60 35,-68" fill="none" stroke="${lid}" stroke-width="5.5" stroke-linecap="round"/>`,
  }[expr];
  const mouth = {
    happy: `<path d="M-12,-50 Q0,-33 12,-50 Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M-6,-42 Q0,-37 6,-42 Q0,-45 -6,-42 Z" fill="#FF8FA3"/>`,
    ok: `<path d="M-9,-49 Q-4.5,-43 0,-48.5 Q4.5,-43 9,-49" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    sad: `<path d="M-9,-41 Q0,-50 9,-41" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
    sleep: `<ellipse cx="0" cy="-46" rx="4.5" ry="5.5" fill="${INK}"/>`,
  }[expr];

  let top = "", back = "", front = "";
  const hatHidesTop = !!hat && hat !== "bow" && hat !== "flowers";
  const sprout = `<path d="M0,-120 C3,-130 -3,-136 1,-144" fill="none" stroke="#4E9A55" stroke-width="4" stroke-linecap="round"/><g transform="translate(1,-142)">${leaf(-20, 26)}</g>`;
  if (!form) {
    if (!hatHidesTop && st >= 1) top = sprout;
  } else if (A) {
    const a2 = animal2d(form, grown, fill, edge, hatHidesTop);
    back += a2.back; front += a2.front; top = a2.top;
  } else if (form === "dragon") {
    const ws = grown ? 1.15 : .8;
    back += mirror(`<g transform="translate(-48,-70) scale(${ws})"><path class="flap" d="M0,-6 C-36,-52 -80,-30 -76,8 C-64,-4 -54,0 -50,12 C-42,-2 -30,0 -26,12 C-20,2 -10,2 -4,8 Z" fill="${fill}" stroke="${edge}" stroke-width="3.5" stroke-linejoin="round"/></g>`);
    const tail = "M56,-12 C92,-6 110,-26 104,-50";
    back += `<path d="${tail}" fill="none" stroke="${edge}" stroke-width="${grown ? 18 : 14}" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${fill}" stroke-width="${grown ? 11 : 8}" stroke-linecap="round"/>`;
    back += grown ? `<path transform="translate(104,-58) scale(.75)" d="${SMALL_HEART}" fill="#FF7EA2"/>` : `<path d="M98,-52 L104,-66 L112,-50 Z" fill="${edge}"/>`;
    if (!hatHidesTop) front += mirror(`<path transform="translate(-24,-116) scale(${grown ? 1.35 : 1})" d="M-7,4 C-10,-12 -4,-22 3,-26 C4,-16 6,-6 7,2 Z" fill="#FFF1D6" stroke="#E2C59B" stroke-width="2.5" stroke-linejoin="round"/>`);
    if (grown) front += `<path d="M-30,-30 Q0,-23 30,-30 M-34,-18 Q0,-11 34,-18" fill="none" stroke="${edge}" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  } else if (form === "bun") {
    const len = grown ? 92 : 70;
    const ear = (x, rot) => `<g transform="translate(${x},-104) rotate(${rot})"><ellipse cx="0" cy="${-len / 2}" rx="17" ry="${len / 2}" fill="${fill}" stroke="${edge}" stroke-width="3"/><ellipse cx="0" cy="${-len / 2 + 4}" rx="8" ry="${len / 2 - 12}" fill="#FFB3C7"/></g>`;
    back += ear(-30, -16) + ear(30, grown ? 62 : 16);
    front += mirror(`<path d="M-60,-46 L-88,-52 M-60,-40 L-88,-38" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`);
    front += `<path d="M-4.5,-59 L4.5,-59 L0,-54.5 Z" fill="#FF8FAB"/>`;
    if (grown) front += [[-70, 0, 18], [-44, 4, 20], [-16, 6, 19], [14, 6, 20], [42, 4, 21], [70, 0, 17]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF" stroke="#E6ECF8" stroke-width="2.5"/>`).join("");
  } else if (form === "spirit") {
    back += mirror(`<g transform="translate(-50,-100)">${leaf(205, grown ? 46 : 38)}</g>`);
    if (grown && !hatHidesTop) {
      front += mirror(`<path d="M-22,-116 C-28,-140 -40,-152 -54,-164 M-34,-142 C-46,-146 -56,-140 -64,-132 M-28,-130 C-18,-146 -16,-156 -20,-168" fill="none" stroke="#A9765A" stroke-width="5" stroke-linecap="round"/>${flower(-54, -166, "#FF9EB8")}${flower(-64, -132, "#FFFFFF")}${flower(-20, -170, "#C7B3FF", .9)}`);
    }
    if (!hatHidesTop) {
      top = `${sprout}<g transform="translate(1,-138)">${leaf(200, 22)}</g>`;
      if (grown) top += flower(1, -148, "#FF9EB8", 1.25);
    }
    front += `<ellipse cx="-46" cy="-22" rx="7" ry="4" fill="#7ED08B" opacity=".55"/><ellipse cx="52" cy="-30" rx="5" ry="3" fill="#7ED08B" opacity=".55"/><ellipse cx="30" cy="-12" rx="4" ry="2.5" fill="#7ED08B" opacity=".55"/>`;
  } else if (form === "star") {
    const antenna = (rot) => `<g transform="rotate(${rot} 0 -120)"><path d="M0,-120 C5,-138 -5,-150 1,-164" fill="none" stroke="${edge}" stroke-width="4" stroke-linecap="round"/><circle class="twinkle" cx="1" cy="-172" r="15" fill="#FFE07A" opacity=".35"/><path d="${starPath(1, -172, 12)}" fill="#FFE07A" stroke="#E8B93A" stroke-width="2" stroke-linejoin="round"/></g>`;
    if (!hatHidesTop) top = grown ? antenna(-20) + antenna(20) : antenna(0);
    front += [[-56, -64, 5], [56, -64, 5], [-30, -96, 3.5], [40, -100, 3], [-58, -26, 3.5], [60, -22, 4]].slice(0, grown ? 6 : 2).map(([x, y, r]) => `<path d="${starPath(x, y, r)}" fill="#FFE07A"/>`).join("");
    if (grown) {
      back += [-54, -30, -6, 18, 42].map((x, i) => { const d = `M${x},-10 q${i % 2 ? -8 : 8},8 0,14 q${i % 2 ? 8 : -8},8 0,14`; return `<path d="${d}" fill="none" stroke="${edge}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="5.5" stroke-linecap="round"/>`; }).join("");
      front += `<path d="M-62,-60 C-56,-96 -30,-114 0,-116" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
    }
  }
  const floating = !!form && grown && (form === "bun" || form === "star");
  const evolving = !form && st >= 2 && !opts.still;
  const blushOp = expr === "sad" ? .25 : .7;
  const footC = A ? A.feet || fill : edge, footS = A ? ` stroke="${A.feet ? "rgba(59,41,64,.25)" : edge}" stroke-width="2.5"` : "";
  const feet = floating ? "" : `<ellipse cx="-38" cy="-2" rx="16" ry="8.5" fill="${footC}"${footS}/><ellipse cx="38" cy="-2" rx="16" ry="8.5" fill="${footC}"${footS}/>`;
  const armC = A && A.arm ? A.arm : form === "owl" ? "#A97A52" : fill;
  const [arx, ary, arot] = form === "duck" ? [12, grown ? 22 : 19, grown ? 60 : 42] : form === "owl" ? [13, grown ? 30 : 25, 14] : [10, 15, 25];
  const arms = mirror(`<ellipse cx="-71" cy="-38" rx="${arx}" ry="${ary}" transform="rotate(${arot} -71 -38)" fill="${armC}" stroke="${A && A.arm ? "#28232B" : edge}" stroke-width="3"/>`);
  const body = `<g class="pet-body">${back}${feet}
      ${arms}
      <path d="M-76,-6 C-84,-70 -46,-124 0,-124 C46,-124 84,-70 76,-6 C70,6 -70,6 -76,-6 Z" fill="${fill}" stroke="${edge}" stroke-width="3.5"/>
      <ellipse cx="0" cy="-24" rx="42" ry="22" fill="#fff" opacity=".35"/>${A ? opsSvg(faceOps(form, grown, "under")) : ""}
      <ellipse cx="-34" cy="-100" rx="14" ry="7" transform="rotate(-30 -34 -100)" fill="#fff" opacity=".55"/>
      <circle cx="-14" cy="-108" r="3.5" fill="#fff" opacity=".55"/>
      <ellipse cx="-47" cy="-50" rx="12" ry="7" fill="#FF8FAB" opacity="${blushOp}"/><ellipse cx="47" cy="-50" rx="12" ry="7" fill="#FF8FAB" opacity="${blushOp}"/>
      <path d="M-53,-52 l3,-5 M-47,-52 l3,-5 M41,-52 l3,-5 M47,-52 l3,-5" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity="${expr === "sad" ? 0 : .8}"/>
      <g${lookId}>${eyes}</g>${A && A.beak ? "" : mouth}${A ? opsSvg(faceOps(form, grown, "over")) : ""}
      ${neck ? WEAR[neck].svg() : ""}${faceItem ? WEAR[faceItem].svg() : ""}
      ${front}${top}${hat ? WEAR[hat].svg() : ""}
    </g>`;
  let out = body;
  if (floating) out = opts.still ? `<g transform="translate(0,-12)">${body}</g>` : `<g class="floatwrap">${body}</g>`;
  if (evolving) out = `<g class="evowrap">${out}</g>`;
  return `<ellipse cx="0" cy="4" rx="${opts.noShadow ? 0 : floating ? 48 : 70}" ry="8" fill="${INK}" opacity=".12"/>${out}`;
}
const EGG = `<ellipse cx="0" cy="4" rx="48" ry="7" fill="${INK}" opacity=".12"/>
  <g class="pet-body"><path d="M0,-132 C42,-132 58,-60 54,-30 C50,0 24,4 0,4 C-24,4 -50,0 -54,-30 C-58,-60 -42,-132 0,-132 Z" fill="#FFF9EE" stroke="#EADBC4" stroke-width="3.5"/>
  <path d="M-32,-70 l12,-10 l12,10 l12,-10 l12,10 l12,-10" fill="none" stroke="#E2C9A5" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="-20" cy="-102" r="6" fill="#FFD3E0"/><circle cx="24" cy="-40" r="8" fill="#D4F0E6"/><circle cx="-26" cy="-30" r="5" fill="#E6DDFB"/><circle cx="18" cy="-96" r="4" fill="#FFE69A"/></g>`;
const petSvgFlat = (p, expr, opts, vb = "-125 -205 250 215") => `<svg viewBox="${vb}" aria-hidden="true">${petInner(p, expr, { still: true, ...opts })}</svg>`;
const petSvg = (p, expr, opts, vb = "-125 -205 250 215") => {
  if (P3.ready) { try { return `<img class="p3img pet-body" alt="" draggable="false" src="${P3.snap(p, expr, opts || {}, vb)}">`; } catch (e) {} }
  return petSvgFlat(p, expr, opts, vb);
};

// ================= 3D pet (three.js, loaded on demand; the flat drawing is the fallback) =================
const P3 = { ready: false };
async function init3D() {
  let THREE;
  try { THREE = await import("three"); } catch (e) { return; }
  try { setup3D(THREE); } catch (e) { console.warn("3D pet unavailable:", e && e.message); return; }
  P3.ready = true; lastScene = ""; render();
}
function setup3D(THREE) {
  const V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const cub = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  // ---- shapes from the 2D art (pet units: x right, y up, ground at y = 0) ----
  const lathePts = (segs) => {
    const pts = [];
    for (const [P, n, first] of segs) for (let i = first ? 0 : 1; i <= n; i++) { const t = i / n; pts.push(V2(Math.max(0.001, cub(P[0][0], P[1][0], P[2][0], P[3][0], t)), cub(P[0][1], P[1][1], P[2][1], P[3][1], t))); }
    return pts;
  };
  const PROFILE = lathePts([[[[0, -3], [35, -3.5], [73, -3], [76, 6]], 10, true], [[[76, 6], [84, 70], [46, 124], [0, 124]], 26, false]]);
  const EGGP = lathePts([[[[0, -4], [24, -4], [50, 0], [54, 30]], 10, true], [[[54, 30], [58, 60], [42, 132], [0, 132]], 24, false]]);
  const radiusAt = (y, prof = PROFILE) => {
    if (y <= prof[0].y) return prof[0].x;
    for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); }
    return 0;
  };
  const surf = (x, y, prof) => Math.sqrt(Math.max(0, radiusAt(y, prof) ** 2 - x * x));
  function shapeFromPath(d, sx = 1, sy = -1) {
    const toks = d.match(/[MLCQZmlcqz]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
    const shape = new THREE.Shape();
    let i = 0, cmd = "", x = 0, y = 0, x0 = 0, y0 = 0;
    const n = () => parseFloat(toks[i++]);
    while (i < toks.length) {
      if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
      const rel = cmd !== cmd.toUpperCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === "M") { x = ox + n(); y = oy + n(); shape.moveTo(x * sx, y * sy); x0 = x; y0 = y; cmd = rel ? "l" : "L"; }
      else if (C === "L") { x = ox + n(); y = oy + n(); shape.lineTo(x * sx, y * sy); }
      else if (C === "C") { const a = ox + n(), b = oy + n(), c = ox + n(), e = oy + n(); x = ox + n(); y = oy + n(); shape.bezierCurveTo(a * sx, b * sy, c * sx, e * sy, x * sx, y * sy); }
      else if (C === "Q") { const a = ox + n(), b = oy + n(); x = ox + n(); y = oy + n(); shape.quadraticCurveTo(a * sx, b * sy, x * sx, y * sy); }
      else if (C === "Z") { shape.closePath(); x = x0; y = y0; cmd = ""; }
      else i++;
    }
    return shape;
  }
  const leafD = (l) => `M0,0 C${l * .3},-${l * .55} ${l * .9},-${l * .45} ${l},-${l * .1} C${l * .7},${l * .25} ${l * .25},${l * .15} 0,0 Z`;
  const WING = "M0,-6 C-36,-52 -80,-30 -76,8 C-64,-4 -54,0 -50,12 C-42,-2 -30,0 -26,12 C-20,2 -10,2 -4,8 Z";
  const HORN = "M-7,4 C-10,-12 -4,-22 3,-26 C4,-16 6,-6 7,2 Z";
  const LOBE = "M0,0 C-8,-16 -26,-18 -26,0 C-26,18 -8,16 0,0 Z";
  const TIE = "M0,0 L-21,-12 L-21,12 Z";

  // ---- materials + geometry caches (geometry is shared and never disposed) ----
  const grad = new THREE.DataTexture(new Uint8Array([90, 175, 255]), 3, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.generateMipmaps = false; grad.needsUpdate = true;
  const mats = new Map();
  const mat = (k, make) => { if (!mats.has(k)) mats.set(k, make()); return mats.get(k); };
  const toon = (hex, both) => mat("t" + hex + (both ? "2" : ""), () => new THREE.MeshToonMaterial({ color: hex, gradientMap: grad, side: both ? THREE.DoubleSide : THREE.FrontSide }));
  const line = (hex) => mat("o" + hex, () => new THREE.MeshBasicMaterial({ color: hex, side: THREE.BackSide }));
  const glow = (hex, o) => mat("g" + hex + o, () => new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: o, depthWrite: false }));
  const darker = (hex, k) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const geos = new Map();
  const G = (k, make) => { if (!geos.has(k)) geos.set(k, make()); return geos.get(k); };
  function inflate(geo, t) {
    const g = geo.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(n, i).normalize(); p.setXYZ(i, p.getX(i) + v.x * t, p.getY(i) + v.y * t, p.getZ(i) + v.z * t); }
    p.needsUpdate = true; g.computeBoundingSphere();
    return g;
  }
  // A solid piece with a cartoon outline (inflated hull, or a scaled hull for extruded shapes).
  function part(k, make, color, edge, t = 2, hull = false, both = false) {
    const geo = G(k, make);
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, toon(color, both)));
    if (edge) {
      if (hull) {
        if (!geo.boundingSphere) geo.computeBoundingSphere();
        const r = geo.boundingSphere.radius || 1, s = 1 + t / r;
        const o = new THREE.Mesh(geo, line(edge)); o.scale.setScalar(s); o.position.copy(geo.boundingSphere.center).multiplyScalar(1 - s);
        g.add(o);
      } else g.add(new THREE.Mesh(G(k + "|o" + t, () => inflate(geo, t)), line(edge)));
    }
    return g;
  }
  const ell = (rx, ry, rz) => [`e${rx},${ry},${rz}`, () => new THREE.SphereGeometry(1, 28, 18).scale(rx, ry, rz)];
  const puff = (d, sx, depth, bevel) => [`x${d}|${sx}|${depth}`, () => { const g = new THREE.ExtrudeGeometry(shapeFromPath(d, sx), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .8, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -depth / 2); g.computeVertexNormals(); return g; }];
  const tube = (k, pts, r) => [k, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => V3(x, y, z))), 24, r, 10)];
  const bez = (k, p, r) => [k, () => new THREE.TubeGeometry(new THREE.CubicBezierCurve3(...p.map(([x, y, z]) => V3(x, y, z || 0))), 20, r, 8)];
  const P = (spec, color, edge, t, hull, both) => part(spec[0], spec[1], color, edge, t, hull, both);
  const at = (obj, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.setScalar(s); return obj; };
  const bodyGeo = G("body", () => new THREE.LatheGeometry(PROFILE, 72));
  const eggGeo = G("egg", () => new THREE.LatheGeometry(EGGP, 64));
  const shellGeo = G("shell", () => {
    const g = new THREE.LatheGeometry(PROFILE.map((p) => V2(p.x * 1.01 + .35, p.y)), 56, -1.35, 2.7);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 80) / 160, pos.getY(i) / 135);
    uv.needsUpdate = true; return g;
  });
  const shadowTex = (() => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 32;
    const x = c.getContext("2d"), gr = x.createRadialGradient(64, 16, 0, 64, 16, 64);
    gr.addColorStop(0, "rgba(59,41,64,.22)"); gr.addColorStop(.6, "rgba(59,41,64,.12)"); gr.addColorStop(1, "rgba(59,41,64,0)");
    x.setTransform(1, 0, 0, .25, 0, 12); x.fillStyle = gr; x.fillRect(0, -64, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

  // ---- the face is painted from the same 2D art onto a shell over the front of the body ----
  const faceTex = new Map();
  function faceTexture(expr, f, blink) {
    const key = [expr, f.face, f.form, f.grown, f.edge, blink].join("|");
    if (faceTex.has(key)) return faceTex.get(key);
    const cv = document.createElement("canvas"); cv.width = 640; cv.height = 540;
    const c = cv.getContext("2d");
    c.setTransform(4, 0, 0, 4, 320, 540);
    const E = (cx, cy, rx, ry, col, a = 1, rot = 0) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; };
    const S = (d, col, w, a = 1) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(new Path2D(d)); c.globalAlpha = 1; };
    const F = (d, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fill(new Path2D(d)); c.globalAlpha = 1; };
    const sad = expr === "sad";
    E(0, -24, 42, 22, "#fff", .32);
    const A = ANIMALS[f.form], lid = A && A.patches ? "#fff" : INK;
    const run = (ops) => { for (const q of ops) { if (q[0] === "e") E(q[1], q[2], q[3], q[4], q[5], q[6] === undefined ? 1 : q[6], q[7] || 0); else if (q[0] === "p") F(q[1], q[2]); else S(q[1], q[2], q[3], q[4] === undefined ? 1 : q[4]); } };
    if (A) run(faceOps(f.form, f.grown, "under"));
    E(-34, -100, 14, 7, "#fff", .6, -Math.PI / 6); E(-14, -108, 3.5, 3.5, "#fff", .6);
    E(-47, -50, 12, 7, "#FF8FAB", sad ? .25 : .7); E(47, -50, 12, 7, "#FF8FAB", sad ? .25 : .7);
    if (!sad) S("M-53,-52 l3,-5 M-47,-52 l3,-5 M41,-52 l3,-5 M47,-52 l3,-5", "#fff", 1.8, .8);
    const open = (y) => { if (A && A.patches) { E(-25, y, 12.5, 15, "#fff"); E(25, y, 12.5, 15, "#fff"); } E(-25, y, 10, 12.5, INK); E(25, y, 10, 12.5, INK); E(-28.5, y - 5, 4.2, 4.2, "#fff"); E(21.5, y - 5, 4.2, 4.2, "#fff"); E(-21, y + 4.5, 2, 2, "#fff"); E(29, y + 4.5, 2, 2, "#fff"); };
    if (expr === "happy") S("M-35,-66 Q-25,-80 -15,-66 M15,-66 Q25,-80 35,-66", lid, 5.5);
    else if (expr === "sleep" || blink) S("M-35,-68 Q-25,-60 -15,-68 M15,-68 Q25,-60 35,-68", lid, 5.5);
    else open(sad ? -66 : -68);
    if (sad) { S("M-38,-86 L-18,-82 M38,-86 L18,-82", INK, 4); if (!blink) F("M-33,-54 q-5,9 0,12 q5,-3 0,-12z", "#8CCBF5"); }
    if (A && A.beak) { /* the 3D beak is the mouth */ }
    else if (expr === "happy") { F("M-12,-50 Q0,-33 12,-50 Z", INK); S("M-12,-50 Q0,-33 12,-50 Z", INK, 2); F("M-6,-42 Q0,-37 6,-42 Q0,-45 -6,-42 Z", "#FF8FA3"); }
    else if (expr === "ok") S("M-9,-49 Q-4.5,-43 0,-48.5 Q4.5,-43 9,-49", INK, 3.6);
    else if (sad) S("M-9,-41 Q0,-50 9,-41", INK, 3.6);
    else E(0, -46, 4.5, 5.5, INK);
    if (A) run(faceOps(f.form, f.grown, "over"));
    if (f.form === "dragon" && f.grown) S("M-30,-30 Q0,-23 30,-30 M-34,-18 Q0,-11 34,-18", f.edge, 3, .55);
    if (f.form === "bun") F("M-4.5,-59 L4.5,-59 L0,-54.5 Z", "#FF8FAB");
    if (f.form === "spirit") { E(-46, -22, 7, 4, "#7ED08B", .55); E(52, -30, 5, 3, "#7ED08B", .55); E(30, -12, 4, 2.5, "#7ED08B", .55); }
    if (f.form === "star") [[-56, -64, 5], [56, -64, 5], [-30, -96, 3.5], [40, -100, 3], [-58, -26, 3.5], [60, -22, 4]].slice(0, f.grown ? 6 : 2).forEach(([x, y, r]) => F(starPath(x, y, r), "#FFE07A"));
    if (f.face === "glasses") { E(-25, -68, 16, 16, "#fff", .18); E(25, -68, 16, 16, "#fff", .18); S("M-9,-68 a16,16 0 1,0 -32,0 a16,16 0 1,0 32,0 M41,-68 a16,16 0 1,0 -32,0 a16,16 0 1,0 32,0", INK, 3.5); S("M-9,-70 Q0,-76 9,-70 M-41,-70 L-58,-76 M41,-70 L58,-76", INK, 3.5); }
    if (f.face === "shades") {
      for (const x of [-25, 25]) { c.save(); c.translate(x, -66); c.scale(1.75, 1.75); F(SMALL_HEART, "#FF5C8A"); S(SMALL_HEART, INK, 1.6); c.restore(); }
      S("M-8,-74 Q0,-79 8,-74", INK, 3.5); S("M-33,-80 l6,-4 M17,-80 l6,-4", "#fff", 3, .8);
    }
    if (f.face === "stache") F("M0,-55 C-6,-62 -16,-62 -24,-56 C-30,-52 -37,-54 -39,-61 C-38,-48 -25,-44 -14,-48 C-8,-50 -3,-52 0,-51 C3,-52 8,-50 14,-48 C25,-44 38,-48 39,-61 C37,-54 30,-52 24,-56 C16,-62 6,-62 0,-55 Z", "#6B4434");
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    faceTex.set(key, t);
    if (faceTex.size > 80) { const [k0, t0] = faceTex.entries().next().value; faceTex.delete(k0); t0.dispose(); }
    return t;
  }
  function setFace(rig, expr, blink = false) {
    if (!rig.faceMesh) return;
    rig.faceMesh.material.map = faceTexture(expr, rig.faceInfo, blink);
    rig.faceMesh.material.needsUpdate = true;
  }
  const flower3d = (col, s = 1) => {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) { const pe = new THREE.Mesh(G(...ell(3.8, 5.8, 2)), toon(col)); const a = i * Math.PI * 2 / 5; pe.position.set(Math.sin(a) * 5.5, Math.cos(a) * 5.5, 0); pe.rotation.z = -a; g.add(pe); }
    g.add(new THREE.Mesh(G(...ell(3.6, 3.6, 3)), toon("#FFD25E")));
    g.scale.setScalar(s); return g;
  };
  const leaf3d = (len, mirror) => P(puff(leafD(len), mirror ? -1 : 1, 2.4, 1.1), "#7ED08B", "#4E9A55", 1.6, true);

  // ---- build one pet (or the egg) ----
  function buildPet(p, expr, o = {}) {
    const root = new THREE.Group(), turn = new THREE.Group(), bounce = new THREE.Group(), core = new THREE.Group();
    root.add(turn); turn.add(bounce); bounce.add(core);
    core.scale.z = .9; core.rotation.x = .1;
    const shadow = new THREE.Mesh(G("shadowPlane", () => new THREE.PlaneGeometry(150, 30)), shadowMat);
    shadow.position.set(0, 1, 0); shadow.renderOrder = -1; root.add(shadow);
    const rig = { root, turn, bounce, core, shadow, wings: [], twinkles: [], flaps: [], float: false, faceMesh: null, faceInfo: null, egg: !p };
    if (!p) {
      core.add(new THREE.Mesh(eggGeo, toon("#FFF9EE")), new THREE.Mesh(G("egg|o", () => inflate(eggGeo, 2.6)), line("#EADBC4")));
      for (const [x, y, col, r, back] of [[-20, 102, "#FFD3E0", 6], [24, 40, "#D4F0E6", 8], [-26, 30, "#E6DDFB", 5], [18, 96, "#FFE69A", 4], [30, 80, "#FFD3E0", 5, 1], [-28, 60, "#D4F0E6", 7, 1]]) {
        const z = surf(x, y, EGGP) * (back ? -1 : 1);
        const m = new THREE.Mesh(G(...ell(r, r, 2)), toon(col)); m.position.set(x, y, z); m.lookAt(x * 2, y, z * 2); core.add(m);
      }
      shadow.scale.set(.7, 1, 1);
      return rig;
    }
    const [fill, edge] = petColors(p);
    const st = stageOf(p.xp), form = p.path && st >= 2 ? p.path : null, grown = st >= 3, A = ANIMALS[form];
    const w = (s) => (o[s] !== undefined ? o[s] : p[s]);
    const hat = w("hat"), faceItem = w("face"), neck = w("neck");
    const hatHidesTop = !!hat && hat !== "bow" && hat !== "flowers";
    rig.float = !!form && grown && (form === "bun" || form === "star");
    core.add(new THREE.Mesh(bodyGeo, toon(fill)), new THREE.Mesh(G("body|o", () => inflate(bodyGeo, 2.6)), line(edge)));
    const faceMesh = new THREE.Mesh(shellGeo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    core.add(faceMesh);
    rig.faceMesh = faceMesh; rig.faceInfo = { face: faceItem, form, grown, edge };
    setFace(rig, expr);
    const add = (obj) => { core.add(obj); return obj; };
    const mir = (make) => { add(make(-1)); add(make(1)); };
    if (!rig.float) mir((s) => at(P(ell(16, 8.5, 14), A ? A.feet || fill : edge, A ? (A.feet ? darker(A.feet, .75) : edge) : darker(edge, .78), 1.6), 38 * s, 3, 30));
    if (!(A && A.wings)) mir((s) => at(P(ell(10, 15, 9), (A && A.arm) || fill, A && A.arm ? darker(A.arm, .7) : edge, 2), 71 * s, 38, 12, 0, 0, .44 * s));
    const sprout = () => {
      add(P(tube("stem", [[0, 116, 0], [3, 128, 0], [-3, 136, 0], [1, 144, 0]], 2.3), "#4E9A55"));
      add(at(leaf3d(26), 1, 142, 0, 0, .45, .35));
    };
    if (!form) { if (!hatHidesTop && st >= 1) sprout(); }
    else if (A) {
      const k = form, g2 = grown;
      if (LEAFY[k] && !hatHidesTop) { sprout(); if (g2) add(at(leaf3d(22), 1, 138, 0, 0, -.45, 2.79)); }
      const piv = (x, y, z, rx = 0, ry = 0, rz = 0) => at(add(new THREE.Group()), x, y, z, rx, ry, rz);
      const flap = (grp, axis, amp, speed, ph = 0) => { rig.flaps.push({ g: grp, axis, base: grp.rotation[axis], amp, speed, ph }); return grp; };
      const ball = (r, col, ed, x, y, z) => add(at(P(ell(r, r, r), col, ed, 1.6), x, y, z));
      const tailTube = (pos, pts, r, tip) => {
        const g = piv(...pos);
        g.add(P(tube(`tl${k}${g2}`, pts, r), fill, edge, 1.8));
        const e = pts[pts.length - 1];
        g.add(at(P(ell(r, r, r), tip || fill, tip ? darker(tip, .8) : edge, 1.6), e[0], e[1], e[2]));
        return g;
      };
      const cone = (key, r, h, zs) => [key, () => new THREE.ConeGeometry(r, h, 24).scale(1, 1, zs)];
      const whiskers = (ys) => { for (const s of [-1, 1]) for (const [y, a] of ys) add(at(new THREE.Mesh(G("whisker", () => new THREE.CylinderGeometry(.9, .9, 30, 6)), toon(INK)), 66 * s, y, Math.sqrt(Math.max(0, radiusAt(y) ** 2 - 58 * 58)) - 2, 0, 0, Math.PI / 2 + a * s)); };
      if (k === "duck") {
        const bz = radiusAt(50);
        add(at(P(ell(13, 5, 10), "#F2862C", "#D96F1C", 1.6), 0, 44, bz + 1));
        add(at(P(ell(18, 6.5, 13), "#FF9F3A", "#E5801F", 1.8), 0, 51, bz + 3));
        for (const s of [-1, 1]) { const w = piv(66 * s, 58, 10, 0, 0, (g2 ? 1.05 : .8) * s); w.add(at(P(ell(g2 ? 16 : 13, g2 ? 28 : 22, g2 ? 9 : 8), fill, edge, 2), 0, -(g2 ? 22 : 17), 0)); flap(w, "z", .22, 5, s > 0 ? 0 : Math.PI); }
        add(at(P(ell(12, 7, 15), fill, edge, 1.8), 0, 36, -74, -.5));
      } else if (k === "rabbit") {
        const len = g2 ? 84 : 62, r = g2 ? 15 : 13;
        const cap = (L) => P([`rab${L}${r}`, () => new THREE.CapsuleGeometry(r, L - 2 * r, 8, 18)], fill, edge, 2.2);
        for (const s of [-1, 1]) {
          // The left ear stands up; the right one folds over halfway.
          const L = s < 0 ? len : Math.round(len * .62);
          const e = piv(22 * s, 108, -2, -.1, 0, (s < 0 ? -.16 : -.1) * s);
          e.add(at(cap(L), 0, L / 2, 0));
          e.add(at(new THREE.Mesh(G(...ell(r * .48, L / 2 - (s < 0 ? 11 : 8), 3)), toon("#FFB3C7")), 0, L / 2 + 3, r - 2));
          if (s > 0) {
            const U = Math.round(len * .6), fold = new THREE.Group();
            e.add(at(fold, 0, L - r, 4, 0, 0, -1.7));
            fold.add(at(cap(U), 0, U / 2 - r, 0));
            flap(fold, "z", .1, 3.1);
          }
          flap(e, "z", .05, 2.4, s);
        }
        ball(12, "#FFFFFF", "#E6DCD2", 0, 28, -76);
      } else if (k === "goat") {
        for (const s of [-1, 1]) {
          const e = piv(56 * s, 90, 8, 0, 0, -.32 * s);
          e.add(at(P(ell(25, 10, 7), fill, edge, 2), 20 * s, 0, 0));
          e.add(at(new THREE.Mesh(G(...ell(16, 5.5, 2)), toon("#FFC6D2")), 21 * s, 0, 5.5));
          flap(e, "z", .06, 2, s);
          const hp = g2 ? [[22 * s, 106, 0], [28 * s, 130, -6], [44 * s, 144, -22], [58 * s, 128, -34]] : [[20 * s, 106, 0], [24 * s, 124, -4], [31 * s, 134, -14], [40 * s, 132, -24]];
          add(P(bez(`gh${s}${g2}`, hp, g2 ? 6.5 : 5), "#A9765A", "#7E553E", 1.6));
          ball(g2 ? 6 : 4.6, "#A9765A", "#7E553E", ...hp[3]);
        }
        if (!hatHidesTop) for (const [x, y, z, rr] of [[0, 121, 8, 11], [-12, 115, 12, 9], [12, 115, 12, 9], ...(g2 ? [[0, 129, -4, 10]] : [])]) ball(rr, "#FFFFFF", "#D9CBB5", x, y, z);
        if (g2 && !neck) add(at(P(ell(8, 13, 6), "#FFFFFF", "#E2D5C2", 1.6), 0, 31, radiusAt(31) - 2));
        add(at(P(ell(7, 10, 6), fill, edge, 1.4), 0, 42, -74, -.5));
      } else if (k === "cat" || k === "fox") {
        const fox = k === "fox", h = fox ? (g2 ? 46 : 38) : (g2 ? 38 : 32), r = fox ? (g2 ? 22 : 19) : (g2 ? 20 : 17);
        for (const s of [-1, 1]) {
          const e = piv((fox ? 38 : 36) * s, fox ? 100 : 102, 0, -.08, 0, (fox ? -.3 : -.36) * s);
          e.add(at(P(cone(`ear${k}${r}`, r, h, .6), fill, edge, 2), 0, h / 2, 0));
          e.add(at(new THREE.Mesh(G(...cone(`in${k}${r}`, r * .55, h * .62, .25)), toon(fox ? "#FFF6EC" : "#FFB3C7")), 0, h * .37, r * .36));
          if (fox) e.add(at(new THREE.Mesh(G(...cone(`tip${r}`, r * .44, h * .34, .62)), toon("#6B4434")), 0, h * .84, 0));
          flap(e, "z", .04, 1.8, s);
        }
        if (fox) {
          const tg = flap(piv(34, 22, -54), "z", .12, 2.2), L = g2 ? 52 : 42, W = g2 ? 27 : 22;
          tg.add(at(P(ell(W, L, W), fill, edge, 2.2), 24, 30, -8, 0, 0, -.75));
          tg.add(at(P(ell(W * .66, L * .42, W * .66), "#FFF6EC", "#E6D6C6", 1.8), 24 + Math.sin(.75) * L * .78, 30 + Math.cos(.75) * L * .78, -8, 0, 0, -.75));
        } else {
          whiskers([[50, .12], [44, -.08]]);
          flap(tailTube([26, 20, -54], [[0, 0, 0], [36, -8, -14], [60, 16, -8], [64, 48, 2]], g2 ? 8 : 6.5, "#FFFFFF"), "z", .18, 1.7);
        }
      } else if (k === "dog") {
        for (const s of [-1, 1]) {
          const e = piv(48 * s, 106, 16, 0, .45 * s, .38 * s);
          e.add(at(P(ell(g2 ? 20 : 17, g2 ? 36 : 28, g2 ? 9 : 8), s < 0 ? "#B97B4C" : "#7A5238", s < 0 ? "#94603A" : "#5A3B28", 2), 0, -(g2 ? 30 : 23), 0));
          flap(e, "z", .07, 3, s > 0 ? 0 : Math.PI);
        }
        flap(tailTube([0, 34, -72], [[0, 0, 0], [6, 14, -8], [4, 30, -10]], 6), "z", .5, 10);
      } else if (k === "owl") {
        for (const s of [-1, 1]) {
          if (!hatHidesTop) { const e = piv(38 * s, 106, 0, -.05, 0, -.62 * s); e.add(at(P(cone(`owl${g2}`, g2 ? 15 : 12, g2 ? 30 : 24, .55), fill, edge, 2), 0, (g2 ? 30 : 24) / 2, 0)); }
          const w = piv(64 * s, 74, 6, 0, 0, .22 * s);
          w.add(at(P(ell(g2 ? 15 : 12, g2 ? 34 : 27, g2 ? 10 : 8), "#A97A52", "#7A5238", 2), 0, g2 ? -26 : -20, 0));
          flap(w, "z", .1, 3.2, s > 0 ? 0 : Math.PI);
        }
        add(at(P(["beak", () => new THREE.ConeGeometry(6.5, 14, 16)], "#FFA63A", "#E5801F", 1.4), 0, 55, radiusAt(55) + 3, 2.72));
        add(at(P(ell(10, 7, 12), fill, edge, 1.6), 0, 30, -76, -.4));
      } else if (k === "panda") {
        for (const s of [-1, 1]) add(at(P(ell(17, 17, 10), "#3E3843", "#28232B", 1.8), 48 * s, 104, 4, 0, -.3 * s));
        if (g2) for (const s of [-1, 1]) add(at(new THREE.Mesh(G(...ell(7, 5, 3)), toon("#FFA3BC")), 38 * s, 5, 43));
        ball(9, fill, edge, 0, 28, -77);
      } else if (k === "bear") {
        for (const s of [-1, 1]) {
          add(at(P(ell(19, 19, 10), fill, edge, 2), 50 * s, 102, 2, 0, -.3 * s));
          add(at(new THREE.Mesh(G(...ell(10, 10, 3)), toon("#E9B78E")), 51 * s, 102, 10, 0, -.3 * s));
        }
        ball(9, fill, edge, 0, 28, -77);
      }
    }
    else if (form === "dragon") {
      const ws = grown ? 1.15 : .8;
      for (const s of [-1, 1]) {
        const wing = at(P(puff(WING, -s, 3.5, 1.4), fill, edge, 2.2, true), 46 * s, 72, -16, 0, .55 * s, 0, ws);
        wing.userData = { base: .55 * s, dir: s }; rig.wings.push(wing); add(wing);
      }
      const r = grown ? 9 : 7;
      add(P(tube("tail" + r, [[20, 20, -48], [58, 10, -74], [90, 22, -80], [100, 48, -72]], r), fill, edge, 2));
      if (grown) add(at(P(puff(SMALL_HEART, 1, 6, 2), "#FF7EA2", "#E5527A", 2, true), 101, 62, -72, 0, -.5, 0, 1.1));
      else add(at(P(["spike", () => new THREE.ConeGeometry(6, 16, 16)], edge, darker(edge, .8), 1.4), 100, 60, -72, 0, 0, -.25));
      if (!hatHidesTop) for (const s of [-1, 1]) add(at(P(puff(HORN, -s, 6, 1.6), "#FFF1D6", "#E2C59B", 1.6, true), 24 * s, 112, surf(24, 112) * .55, 0, 0, 0, grown ? 1.35 : 1));
    } else if (form === "bun") {
      const len = grown ? 92 : 70;
      for (const s of [-1, 1]) {
        const ear = new THREE.Group();
        ear.add(at(P(["ear" + len, () => new THREE.CapsuleGeometry(16, len - 32, 8, 18)], fill, edge, 2.2), 0, len / 2, 0));
        ear.add(at(new THREE.Mesh(G(...ell(7.5, len / 2 - 13, 3)), toon("#FFB3C7")), 0, len / 2 + 3, 13.5));
        at(ear, 30 * s, 108, 0, -.12, 0, s < 0 ? .28 : grown ? -1.08 : -.28);
        add(ear);
      }
      for (const s of [-1, 1]) for (const [y, a] of [[46, .12], [40, -.08]]) {
        const wh = new THREE.Mesh(G("whisker", () => new THREE.CylinderGeometry(.9, .9, 30, 6)), toon(INK));
        at(wh, 70 * s, y, surf(62, y) - 6, 0, 0, Math.PI / 2 + a * s); add(wh);
      }
      if (grown) for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, r = 16 + (i % 3) * 3; add(at(P(ell(r, r * .85, r), "#FFFFFF", "#E6ECF8", 2), Math.sin(a) * 66, 2, Math.cos(a) * 66)); }
    } else if (form === "spirit") {
      for (const s of [-1, 1]) add(at(leaf3d(grown ? 46 : 38, s > 0), 50 * s, 100, -6, 0, .35 * s, -2.71 * s));
      if (!hatHidesTop) {
        sprout();
        add(at(leaf3d(22), 1, 138, 0, 0, -.45, 2.79));
        if (grown) {
          add(at(flower3d("#FF9EB8", 1.25), 1, 150, 4));
          for (const s of [-1, 1]) {
            const br = [[[-22, 116], [-28, 140], [-40, 152], [-54, 164]], [[-34, 142], [-46, 146], [-56, 140], [-64, 132]], [[-28, 130], [-18, 146], [-16, 156], [-20, 168]]];
            br.forEach((b, i) => add(P(bez("antler" + s + i, b.map(([x, y]) => [x * -s, y, 6]), 2.8), "#A9765A")));
            add(at(flower3d("#FF9EB8"), 54 * s, 166, 2)); add(at(flower3d("#FFFFFF"), 64 * s, 132, 2)); add(at(flower3d("#C7B3FF", .9), 20 * s, 170, 2));
          }
        }
      }
    } else if (form === "star") {
      const antenna = (rz) => {
        const g = new THREE.Group();
        g.add(P(tube("antenna", [[0, 0, 0], [5, 16, 0], [-5, 30, 0], [1, 44, 0]], 2.2), edge));
        const star = at(P(["star", () => { const g2 = new THREE.ExtrudeGeometry(shapeFromPath(starPath(0, 0, 12)), { depth: 5, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1.2, bevelSegments: 2 }); g2.translate(0, 0, -2.5); g2.computeVertexNormals(); return g2; }], "#FFE07A", "#E8B93A", 1.4, true), 1, 52, 0);
        const halo = at(new THREE.Mesh(G("halo", () => new THREE.SphereGeometry(16, 20, 14)), glow("#FFE07A", .28)), 1, 52, 0);
        rig.twinkles.push(halo); g.add(star, halo);
        return at(g, 0, 118, 0, 0, 0, rz);
      };
      if (!hatHidesTop) { if (grown) { add(antenna(.35)); add(antenna(-.35)); } else add(antenna(0)); }
      if (grown) for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2, x = Math.sin(a) * 48, z = Math.cos(a) * 48;
        add(P(tube("tendril" + i, [[x * .9, 10, z * .9], [x + 5, 2, z], [x - 4, -6, z]], 6), fill, edge, 1.6));
      }
    }
    // wearables
    if (hat === "bow") {
      const g = new THREE.Group();
      g.add(P(puff(LOBE, 1, 7, 2), "#FF7EA2", "#E5527A", 2, true), P(puff(LOBE, -1, 7, 2), "#FF7EA2", "#E5527A", 2, true), P(ell(6.5, 6.5, 6), "#E5527A"));
      add(at(g, -36, 104, surf(-36, 104) - 2, 0, -.55, .31));
    } else if (hat === "flowers") {
      add(at(P(["crownring", () => new THREE.TorusGeometry(51, 2.4, 8, 56)], "#6CC17A"), 0, 101, 0, Math.PI / 2 - .12));
      const cols = ["#FF9EB8", "#FFE07A", "#C7B3FF"];
      for (let i = 0; i < 9; i++) { const a = -Math.PI * .75 + i * (Math.PI * 1.5 / 8); const f = flower3d(cols[i % 3], 1.05); at(f, Math.sin(a) * 52, 103 + Math.cos(a) * 5, Math.cos(a) * 52); f.lookAt(Math.sin(a) * 200, 140, Math.cos(a) * 200); add(f); }
    } else if (hat === "party") {
      const g = new THREE.Group();
      g.add(at(P(["cone", () => new THREE.ConeGeometry(25, 64, 32)], "#8FDCC6", "#5DBFA3", 2), 0, 32, 0));
      g.add(at(P(["ring18", () => new THREE.TorusGeometry(18.2, 2.4, 8, 32)], "#FF7EA2"), 0, 18, 0, Math.PI / 2));
      g.add(at(P(["ring10", () => new THREE.TorusGeometry(10.6, 2.2, 8, 28)], "#FF7EA2"), 0, 38, 0, Math.PI / 2));
      g.add(at(P(["brim", () => new THREE.TorusGeometry(25, 3.2, 8, 36)], "#FFD25E"), 0, 1, 0, Math.PI / 2));
      g.add(at(P(ell(8.5, 8.5, 8.5), "#FFD25E", "#E8A93A", 1.4), 0, 67, 0));
      add(at(g, 0, 110, 0, 0, 0, -.17));
    } else if (hat === "beanie") {
      add(at(P(["beanie", () => new THREE.SphereGeometry(61, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .9, 1)], "#8FB0F5", "#6E8FDB", 2), 0, 90, 0));
      add(at(P(["beaniebrim", () => new THREE.TorusGeometry(61, 9.5, 12, 56)], "#6E8FDB"), 0, 92, 0, Math.PI / 2));
      add(at(P(ell(12, 12, 12), "#FFF3F8", "#E6D5E0", 1.6), 0, 152, 0));
    } else if (hat === "chef") {
      add(at(P(["chefband", () => new THREE.CylinderGeometry(29, 29, 22, 32)], "#FFFFFF", "#E7D9E3", 2), 0, 119, 0));
      for (const [x, y, r] of [[-20, 138, 17], [20, 138, 17], [0, 150, 20], [0, 136, 16]]) add(at(P(ell(r, r, r), "#FFFFFF", "#E7D9E3", 2), x, y, y === 136 ? 10 : 0));
    } else if (hat === "crown") {
      add(at(new THREE.Mesh(G("crownband", () => new THREE.CylinderGeometry(33, 31, 16, 32, 1, true)), toon("#FFD25E", true)), 0, 115, 0));
      add(at(new THREE.Mesh(G("crownline", () => new THREE.CylinderGeometry(34.6, 32.6, 16, 32, 1, true)), line("#E8A93A")), 0, 115, 0));
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(at(P(["spikeg", () => new THREE.ConeGeometry(6.5, 20, 12)], "#FFD25E", "#E8A93A", 1.2), Math.sin(a) * 32, 131, Math.cos(a) * 32)); }
      add(at(new THREE.Mesh(G(...ell(5, 5, 3)), toon("#FF7EA2")), 0, 116, 33));
      for (const s of [-1, 1]) add(at(new THREE.Mesh(G(...ell(3.5, 3.5, 2.5)), toon("#8FDCC6")), Math.sin(.6 * s) * 33, 117, Math.cos(.6) * 33, 0, .6 * s));
    }
    if (neck === "bowtie") {
      const g = new THREE.Group();
      g.add(P(puff(TIE, 1, 6, 2), "#E5527A", "#C23E63", 1.8, true), P(puff(TIE, -1, 6, 2), "#E5527A", "#C23E63", 1.8, true), P(ell(5.5, 5.5, 5), "#C23E63"));
      add(at(g, 0, 30, surf(0, 30) + 3));
    } else if (neck === "scarf") {
      add(at(P(["scarf", () => new THREE.TorusGeometry(radiusAt(36) + 3, 7.5, 12, 64)], "#7FCBB6", "#5DB09A", 1.8), 0, 36, 0, Math.PI / 2));
      add(at(P(["scarftail", () => new THREE.CapsuleGeometry(7, 20, 6, 12)], "#7FCBB6", "#5DB09A", 1.8), 30, 16, surf(30, 16) + 5, 0, 0, -.3));
    } else if (neck === "bell") {
      add(at(P(["bellring", () => new THREE.TorusGeometry(radiusAt(40) + 2, 3.8, 10, 64)], "#FF7EA2"), 0, 40, 0, Math.PI / 2));
      add(at(P(ell(9, 9, 9), "#FFD25E", "#E8A93A", 1.6), 0, 27, surf(0, 27) + 7));
    }
    if (rig.float) shadow.scale.set(.65, 1, 1);
    return rig;
  }
  function disposeRig(r) { if (r && r.faceMesh) r.faceMesh.material.dispose(); }
  const addLights = (sc) => {
    const h = new THREE.HemisphereLight(0xffffff, 0xffe0ea, 1.75);
    const d = new THREE.DirectionalLight(0xffffff, 1.55); d.position.set(-140, 240, 320);
    sc.add(h, d); return [h, d];
  };

  // ---- the room: a transparent WebGL layer over the drawn room ----
  const roomEl = $("#room");
  const cv = el("canvas", { id: "pet3d", "aria-hidden": "true" });
  $("#fx").before(cv);
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const [hemi, dirL] = addLights(scene);
  const cam = new THREE.OrthographicCamera(-200, 200, 137.5, -137.5, 1, 2000); cam.position.set(0, 0, 600);
  const size = () => { const r = roomEl.getBoundingClientRect(); if (r.width) renderer.setSize(r.width, r.height, false); };
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(roomEl);
  let rig = null, rigKey = "", curFace = "ok", asleep = false, anim = null;
  let phase = 0, last = performance.now(), blinkAt = last + 3000, blinkEnd = 0;
  let look = 0, lookT = 0, spin = 0, spinV = 0, drag = null;
  P3.show = (p, face, sc) => {
    const key = p ? JSON.stringify([p.color, stageOf(p.xp), p.path && stageOf(p.xp) >= 2 ? p.path : null, p.hat, p.face, p.neck]) : "egg";
    if (key !== rigKey) { if (rig) { scene.remove(rig.root); disposeRig(rig); } rig = buildPet(p, face); rigKey = key; curFace = face; scene.add(rig.root); }
    if (face !== curFace) { curFace = face; setFace(rig, face); }
    rig.root.position.set(0, 137.5 - 252, 0); rig.root.scale.setScalar(sc);
    asleep = !!(p && p.asleep);
  };
  const DUR = { hop: 600, boop: 450, "silly-spin": 1150, "silly-dance": 1350, "silly-flop": 1550, "silly-sneeze": 1150 };
  P3.play = (name) => { if (DUR[name]) anim = { name, t0: performance.now(), dur: DUR[name] }; };
  const ease = (k) => 1 - (1 - k) * (1 - k);
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (document.hidden || state.view !== "home" || !rig) return;
    phase += dt;
    let x = 0, y = 0, sx = 1, sy = 1, rx = 0, rz = 0, extra = 0;
    if (rig.egg) rz = Math.sin(phase * 4.8) * .09;
    else if (asleep) { const k = Math.sin(phase * 1.6); sx = 1 + .035 * k; sy = 1 - .035 * k; }
    else { const k = Math.sin(phase * (curFace === "sad" ? 1.4 : 2.25)); y = 2 + 2 * k; sy = 1 + .03 * k; sx = 1 - .02 * k; }
    if (rig.float) y += 14 + 6 * Math.sin(phase * 2);
    if (anim) {
      const k = Math.min(1, (now - anim.t0) / anim.dur);
      if (anim.name === "hop") { if (k < .15) { sy *= 1 - .1 * k / .15; sx *= 1 + .08 * k / .15; } else { const q = Math.sin(Math.PI * (k - .15) / .85); y += 32 * q; sy *= 1 + .07 * q; sx *= 1 - .05 * q; } }
      else if (anim.name === "boop") { const s = Math.sin(k * Math.PI * 2) * (1 - k); sx *= 1 + .16 * s; sy *= 1 - .16 * s; }
      else if (anim.name === "silly-spin") { extra = Math.PI * 2 * (k < .7 ? 1.08 * ease(k / .7) : 1.08 - .08 * ease((k - .7) / .3)); y += 20 * Math.sin(Math.PI * Math.min(1, k / .7)); }
      else if (anim.name === "silly-dance") { const w = Math.sin(k * Math.PI * 4); x = 14 * w; rz = -.17 * w; extra = .6 * Math.sin(k * Math.PI * 2); if (k > .72) y += 20 * Math.sin(Math.PI * (k - .72) / .28); }
      else if (anim.name === "silly-flop") {
        const th = k < .22 ? .15 * k / .22 : k < .42 ? .15 - 1.6 * (k - .22) / .2 : k < .7 ? -1.45 : k < .86 ? -1.45 + 1.62 * (k - .7) / .16 : .17 * (1 - (k - .86) / .14);
        rz = th; const px = th < 0 ? 72 : -72; x += px * (1 - Math.cos(th)); y += -px * Math.sin(th);
      } else if (anim.name === "silly-sneeze") {
        if (k < .52) { const q = k / .52; sy *= 1 + .14 * q; sx *= 1 - .06 * q; y += 5 * q; rx = -.14 * q; }
        else if (k < .62) { const q = (k - .52) / .1; sy *= 1.14 - .36 * q; sx *= .94 + .28 * q; rx = -.14 + .5 * q; }
        else { const q = (k - .62) / .38, d = 1 - q; sy *= 1 - .22 * d; sx *= 1 + .22 * d; rx = .36 * d * Math.cos(q * 6); }
      }
      if (k >= 1) anim = null;
    }
    rig.bounce.position.set(x, y, 0); rig.bounce.rotation.set(rx, 0, rz); rig.bounce.scale.set(sx, sy, sx);
    look += (lookT - look) * Math.min(1, dt * 5);
    if (!drag) { spin += spinV * dt; spinV *= Math.pow(.05, dt); if (Math.abs(spinV) < 1.5) { const tgt = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spin += (tgt - spin) * Math.min(1, dt * 3); } }
    rig.turn.rotation.y = look + spin + extra;
    const lift = Math.max(0, y - (rig.float ? 14 : 2));
    rig.shadow.scale.x = (rig.float ? .65 : rig.egg ? .7 : 1) * Math.max(.5, 1 - lift / 90);
    for (const wg of rig.wings) wg.rotation.y = wg.userData.base + .3 * Math.sin(phase * 5) * wg.userData.dir;
    for (const t of rig.twinkles) t.scale.setScalar(1 + .18 * Math.sin(phase * 3.2));
    for (const fl of rig.flaps) fl.g.rotation[fl.axis] = fl.base + (asleep ? 0 : fl.amp * Math.sin(phase * fl.speed + fl.ph));
    if (!rig.egg && !asleep && (curFace === "ok" || curFace === "sad")) {
      if (!blinkEnd && now > blinkAt) { blinkEnd = now + 130; setFace(rig, curFace, true); }
      else if (blinkEnd && now > blinkEnd) { blinkEnd = 0; blinkAt = now + 2500 + Math.random() * 3500; setFace(rig, curFace); }
    }
    hemi.intensity = asleep ? 1.45 : 1.75; dirL.intensity = asleep ? .85 : 1.55;
    renderer.render(scene, cam);
  }
  requestAnimationFrame(tick);
  // tap to boop, drag sideways to spin, eyes (whole body) follow the pointer
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hit = (e) => {
    if (!rig) return false;
    const r = roomEl.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    return ray.intersectObject(rig.root, true).length > 0;
  };
  roomEl.addEventListener("pointerdown", (e) => {
    if (!P3.ready || state.playing || !hit(e)) return;
    drag = { last: e.clientX, moved: 0, t: performance.now() };
    try { roomEl.setPointerCapture(e.pointerId); } catch (x) {}
  });
  roomEl.addEventListener("pointermove", (e) => {
    const r = roomEl.getBoundingClientRect();
    if (drag) {
      const dx = e.clientX - drag.last, now = performance.now();
      drag.last = e.clientX; drag.moved += Math.abs(dx);
      const d = dx * .013; spin += d; spinV = d / Math.max(.008, (now - drag.t) / 1000); drag.t = now;
      return;
    }
    lookT = Math.max(-.45, Math.min(.45, ((e.clientX - r.left) / r.width - .5) * .9));
    roomEl.style.cursor = e.pointerType === "mouse" && hit(e) ? "grab" : "";
  });
  const end = () => { if (!drag) return; const tap = drag.moved < 8; drag = null; if (tap) boop(); };
  roomEl.addEventListener("pointerup", end);
  roomEl.addEventListener("pointercancel", () => { drag = null; });
  roomEl.addEventListener("pointerleave", () => { lookT = 0; });

  // ---- still pictures of the pet for the shop, games and previews ----
  const snapCv = document.createElement("canvas");
  const snapR = new THREE.WebGLRenderer({ canvas: snapCv, alpha: true, antialias: true, preserveDrawingBuffer: true });
  snapR.setPixelRatio(1);
  const snapScene = new THREE.Scene(); addLights(snapScene);
  const snaps = new Map();
  P3.snap = (p, expr, o, vb) => {
    const key = JSON.stringify([p && [p.color, stageOf(p.xp), p.path, p.hat, p.face, p.neck], expr, o.hat, o.face, o.neck, !!o.noShadow, vb]);
    if (snaps.has(key)) return snaps.get(key);
    const [mx, my, w, h] = vb.split(/[ ,]+/).map(Number);
    const W = 360, H = Math.round(W * h / w);
    snapR.setSize(W, H, false);
    const c = new THREE.OrthographicCamera(mx, mx + w, -my, -(my + h), 1, 2000); c.position.z = 600;
    const r = buildPet(p, expr, o);
    r.turn.rotation.y = -.32;
    if (r.float) r.bounce.position.y = 12;
    if (o.noShadow) r.shadow.visible = false;
    snapScene.add(r.root); snapR.render(snapScene, c);
    const url = snapCv.toDataURL("image/png");
    snapScene.remove(r.root); disposeRig(r);
    snaps.set(key, url);
    if (snaps.size > 160) snaps.delete(snaps.keys().next().value);
    return url;
  };
}

function mood(p, cur, now) {
  if (p.asleep) return { face: "sleep", line: cur.energy >= 99 ? "I'm all rested. Wake me up!" : "Zzz… dreaming about snacks…" };
  const [k, v] = Object.entries(cur).sort((a, b) => a[1] - b[1])[0];
  if (v < 20) return { face: "sad", line: LOW[k] };
  if (stageOf(p.xp) >= 2 && !p.path) return { face: "happy", line: "I feel… different! Help me choose what I grow into." };
  if (v < 45) return { face: "ok", line: MID[k] };
  if (giftReady()) return { face: "happy", line: "You both came today! I found a present for you. Tap it!" };
  if (bothToday()) return { face: "happy", line: "You both came to see me today. Best day ever!" };
  const lines = happyLines(nickOf(meId));
  return { face: Math.floor(now / 20000) % 3 === 0 ? "ok" : "happy", line: lines[Math.floor(now / 600000) % lines.length] };
}

let lastScene = "";
function renderRoom() {
  const p = state.pet, now = Date.now(), night = isNight();
  const decorOn = p ? p.decor : [];
  let face = "ok", line = "Something is wriggling in this egg…", petCls = "egg";
  if (p) {
    const m = mood(p, current(p, now), now);
    face = m.face; line = m.line;
    petCls = (p.asleep ? "asleep" : "") + (face === "sad" ? " sad" : "");
  } else if (state.petResolved) line = "Something is wriggling in here. Give me a name!";
  if (p && state.playing) line = "Pop the bubbles! Pop them all!";
  const sc = p ? [0.74, 0.85, 0.93, 1][stageOf(p.xp)] : 0.9;
  const nudge = activeNudge();
  const sky = night
    ? `<rect x="7" y="7" width="72" height="72" rx="9" style="fill:var(--sky-night)"/><circle cx="54" cy="26" r="11" fill="#FFF3C4"/><circle cx="59" cy="22" r="10" style="fill:var(--sky-night)"/>
       <circle class="twinkle" cx="20" cy="22" r="2" fill="#fff"/><circle class="twinkle" style="animation-delay:.8s" cx="34" cy="50" r="1.6" fill="#fff"/><circle class="twinkle" style="animation-delay:1.5s" cx="62" cy="58" r="2" fill="#fff"/>`
    : `<rect x="7" y="7" width="72" height="72" rx="9" style="fill:var(--sky-day)"/><circle cx="56" cy="26" r="11" fill="#FFD25E"/>
       <g class="cloud"><ellipse cx="20" cy="52" rx="14" ry="7" fill="#fff"/><ellipse cx="30" cy="47" rx="10" ry="8" fill="#fff"/></g>`;
  const svg = `<svg viewBox="0 0 400 275" role="img" aria-label="${p ? "Your sprout's room" : "An egg in a cozy room"}">
    <defs>
      <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.6" style="fill:var(--wall-dot)"/><circle cx="19" cy="19" r="2.6" style="fill:var(--wall-dot)"/></pattern>
      <clipPath id="win"><rect x="7" y="7" width="72" height="72" rx="9"/></clipPath>
    </defs>
    <rect width="400" height="205" style="fill:var(--wall)"/><rect width="400" height="205" fill="url(#dots)"/>
    <rect y="205" width="400" height="70" style="fill:var(--floor)"/>
    <path d="M0,230 H400 M0,255 H400 M90,205 V230 M230,205 V230 M330,205 V230 M40,230 V255 M170,230 V255 M300,230 V255" style="stroke:var(--floor-line)" stroke-width="2"/>
    <rect y="199" width="400" height="8" style="fill:var(--skirting)"/>
    <g transform="translate(40,40)">
      <rect width="86" height="86" rx="14" style="fill:var(--frame)"/>
      <g clip-path="url(#win)">${sky}</g>
      <rect x="41" y="7" width="4" height="72" style="fill:var(--frame)"/><rect x="7" y="41" width="72" height="4" style="fill:var(--frame)"/>
      <path d="M-6,-6 H24 C20,30 14,60 2,96 H-6 Z" style="fill:var(--curtain)"/><path d="M92,-6 H62 C66,30 72,60 84,96 H92 Z" style="fill:var(--curtain)"/>
      <rect x="-10" y="-10" width="106" height="7" rx="3.5" fill="#C9A2B8"/>
    </g>
    ${DECOR_ORDER.filter((k) => decorOn.includes(k)).map((k) => DECOR[k].svg(night)).join("")}
    ${P3.ready ? "" : `<g transform="translate(200,252) scale(${sc})" class="petHit" id="petG">${p ? petInner(p, face) : EGG}</g>`}
    ${nudge ? `<g transform="translate(118,268)"><rect x="-3" y="-58" width="6" height="58" rx="3" fill="#C9A27E"/><rect x="-46" y="-86" width="92" height="34" rx="9" fill="#FFF8EC" stroke="#C9A27E" stroke-width="3"/><text x="0" y="-63" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="13" fill="#3B2940">${NUDGES[nudge.reason][0]}</text></g>` : ""}
    ${giftReady() ? `<g class="gift" id="gift" transform="translate(312,270)" role="button" tabindex="0" aria-label="Open today's together gift"><rect x="-21" y="-32" width="42" height="32" rx="5" fill="#FF9EB8"/><rect x="-24" y="-40" width="48" height="11" rx="4" fill="#FF7EA2"/><rect x="-4" y="-40" width="8" height="40" fill="#FFD25E"/><path d="M0,-40 C-15,-58 -27,-44 -8,-40 Z M0,-40 C15,-58 27,-44 8,-40 Z" fill="#FFD25E" stroke="#E8A93A" stroke-width="1.5"/></g>` : ""}
    ${p && p.asleep ? `<rect width="400" height="275" style="fill:var(--dim)" opacity=".3" pointer-events="none"/><text x="262" y="118" font-family="Fredoka, sans-serif" font-weight="700" font-size="22" fill="#fff" opacity=".85" class="twinkle">z Z z</text>` : ""}
  </svg>`;
  const scene = $("#scene");
  const keep = [...scene.classList].filter((c) => c === "hop" || c === "boop" || c.startsWith("silly-"));
  if (svg !== lastScene) {
    lastScene = svg;
    scene.innerHTML = svg;
    if ($("#petG")) $("#petG").addEventListener("click", boop);
    const gift = $("#gift");
    if (gift) {
      gift.addEventListener("click", openGift);
      gift.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGift(); } });
    }
  }
  scene.className = [petCls, ...keep].join(" ").trim();
  if (P3.ready) P3.show(p, face, sc);
  $("#bubble").textContent = state.tempLine && now < state.tempUntil ? state.tempLine : line;
}

// Eyes follow the pointer
$("#room").addEventListener("pointermove", (e) => {
  const look = document.getElementById("look");
  if (!look || !state.pet || state.pet.asleep) return;
  const r = $("#room").getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.height * 275;
  const dx = Math.max(-1, Math.min(1, (x - 200) / 160)), dy = Math.max(-1, Math.min(1, (y - 180) / 120));
  look.setAttribute("transform", `translate(${(dx * 5).toFixed(1)},${(dy * 4).toFixed(1)})`);
});
$("#room").addEventListener("pointerleave", () => { const l = document.getElementById("look"); if (l) l.removeAttribute("transform"); });

// ================= Effects =================
const PET_X = 50, PET_Y = 66;
function burst(chars, n = 6, x = PET_X, y = PET_Y) {
  const fx = $("#fx");
  for (let i = 0; i < n; i++) {
    const s = el("span", { class: "particle", text: Array.isArray(chars) ? pick(chars) : chars });
    s.style.left = (x + (Math.random() - .5) * 18) + "%";
    s.style.top = (y + (Math.random() - .5) * 12) + "%";
    s.style.setProperty("--dx", ((Math.random() - .5) * 120).toFixed(0) + "px");
    s.style.animationDelay = (i * 60) + "ms";
    fx.append(s);
    setTimeout(() => s.remove(), 1500 + i * 60);
  }
}
function foam() {
  const fx = $("#fx");
  for (let i = 0; i < 14; i++) {
    const b = el("span", { class: "foam" });
    b.style.setProperty("--s", (12 + Math.random() * 22).toFixed(0) + "px");
    b.style.left = (36 + Math.random() * 28) + "%";
    b.style.top = (44 + Math.random() * 40) + "%";
    b.style.animationDelay = (i * 50) + "ms";
    fx.append(b);
    setTimeout(() => b.remove(), 1700 + i * 50);
  }
}
function snackFly(e) {
  const s = el("span", { class: "snackfly", text: e });
  s.style.left = PET_X + "%"; s.style.top = "18%";
  $("#fx").append(s);
  setTimeout(() => s.remove(), 800);
}
const ANIMS = ["hop", "boop", "silly-spin", "silly-dance", "silly-flop", "silly-sneeze"];
function animPet(cls, ms = 650) {
  if (P3.ready) P3.play(cls);
  for (const s of document.querySelectorAll("#scene, .petanim")) {
    s.classList.remove(...ANIMS); void s.offsetWidth; s.classList.add(cls);
    setTimeout(() => s.classList.remove(cls), ms);
  }
}
const petHop = () => animPet("hop");
function say(line, ms = 3500) {
  state.tempLine = line; state.tempUntil = Date.now() + ms;
  $("#bubble").textContent = line;
  setTimeout(() => { if (Date.now() >= state.tempUntil) renderRoom(); }, ms + 50);
}

function boop() {
  if (!state.pet) { animPet("boop"); play("boop"); return say("Not yet! I'm still in here!"); }
  if (state.pet.asleep) { play("yawn"); return say("Mmmh… five more minutes…"); }
  if (state.playing) return;
  if (Math.random() < .45) return silly(pick(["spin", "dance", "flop", "sneeze"]));
  animPet("boop"); play("boop"); burst(["♥", "♡"], 4);
  say(pick(BOOPS), 1800);
}
function silly(kind) {
  const p = state.pet, form = p.path && stageOf(p.xp) >= 2 ? p.path : null;
  if (kind === "spin") {
    animPet("silly-spin", 1200); play("happy"); say(form === "star" ? "Zero-gravity backflip!" : "Wheeeee!", 1200);
    setTimeout(() => { burst("💫", 4, 50, 48); say("Whoa… the room is spinning…", 2200); }, 1150);
  } else if (kind === "dance") {
    animPet("silly-dance", 1400); play("happy"); burst(["♪", "♫"], 6); say(form === "bun" ? "Zoomies dance!!" : "Dance party!", 1800);
  } else if (kind === "flop") {
    animPet("silly-flop", 1600); play("yawn"); say("Oof.", 1000);
    setTimeout(() => say("I meant to do that.", 2000), 1100);
  } else {
    animPet("silly-sneeze", 1200); say("Ah… ah…", 700);
    setTimeout(() => { play("pop"); burst(form === "dragon" ? ["✨", "🔥", "✨"] : ["💨", "✨"], 7, 50, 60); say(form === "dragon" ? "ACHOO! Sorry about the sparks." : "ACHOO!", 1800); }, 650);
  }
}

// ================= Data layer =================
const LOCAL_KEY = "sprout-local-v3";
function loadLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY) || localStorage.getItem("sprout-local-v2");
    const d = JSON.parse(raw || "null");
    if (!d) return;
    state.pet = cleanPet(d.pet);
    state.log = Array.isArray(d.log) ? d.log.slice(0, 30) : [];
    state.days = new Map((d.days || []).map((x) => [x.id, x]));
    state.note = d.note || null;
    state.gifts = new Set(d.gifts || []);
    state.matches = Array.isArray(d.matches) ? d.matches.slice(0, 100) : [];
    state.nick = new Map(Array.isArray(d.nick) ? d.nick : []);
    state.scores = Array.isArray(d.scores) ? d.scores.slice(0, 50) : [];
    state.drawings = Array.isArray(d.drawings) ? d.drawings.slice(0, 20).map(cleanDrawing).filter(Boolean) : [];
    state.claims = new Set(Array.isArray(d.claims) ? d.claims : []);
  } catch (e) {}
}
function saveLocal() {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ pet: state.pet && petDoc(state.pet), log: state.log, days: [...state.days.entries()].map(([id, v]) => ({ id, ...v })), note: state.note, gifts: [...state.gifts], matches: state.matches, nick: [...state.nick.entries()], scores: state.scores, drawings: state.drawings.slice(0, 20).map((x) => ({ ...x, strokes: undefined })), claims: [...state.claims] }));
  } catch (e) {}
}
function cleanDrawing(v) {
  if (!v || typeof v.d !== "string" || v.d.length > 200000) return null;
  let strokes;
  try { strokes = JSON.parse(v.d); } catch (e) { return null; }
  if (!Array.isArray(strokes)) return null;
  strokes = strokes.slice(0, 400).map((s) => ({
    c: int(s && s.c, 0, INKS.length - 1, 0), w: int(s && s.w, 0, WIDTHS.length - 1, 0),
    p: (Array.isArray(s && s.p) ? s.p : []).slice(0, 6000).map((x) => int(x, 0, 99999, 0)),
  })).filter((s) => s.p.length >= 3);
  return {
    id: str(v.id, 40), word: str(v.word, 30), by: typeof v.by === "string" ? v.by : null, at: num(v.at, 0), d: v.d, strokes,
    mode: v.mode === "phone" ? "phone" : "async", status: v.status === "done" ? "done" : "open",
    right: v.right === true ? true : v.right === false ? false : null, guess: str(v.guess, 40), guessedBy: typeof v.guessedBy === "string" ? v.guessedBy : null,
  };
}
const api = {
  async savePet(p) { if (db) return db.doc("pet/main").set(petDoc(p)); state.pet = cleanPet(p); saveLocal(); scheduleRender(); },
  async log(entry) { if (db) return db.collection("log").add(entry); state.log.unshift({ id: uid(), ...entry }); state.log = state.log.slice(0, 30); saveLocal(); scheduleRender(); },
  async markDay() {
    const date = dayKey(), id = date + "__" + ME();
    if (state.days.has(id)) return;
    if (db) return db.doc("days/" + id).set({ date, by: meId });
    state.days.set(id, { date, by: "local" }); saveLocal(); scheduleRender();
  },
  async setNote(n) { if (db) return db.doc("notes/collar").set(n); state.note = n; saveLocal(); scheduleRender(); },
  async gift(date) { if (db) return db.doc("gifts/" + date).set({ date, by: meId, at: Date.now() }); state.gifts.add(date); saveLocal(); },
  async setNick(id, name) { if (db) return db.doc("nicknames/" + id).set({ name, by: meId, at: Date.now() }); state.nick.set(id, name); saveLocal(); scheduleRender(); },
  async match(m) { if (db) return db.collection("matches").add(m); state.matches.unshift({ id: uid(), ...m }); state.matches = state.matches.slice(0, 100); saveLocal(); scheduleRender(); },
  async score(s) { if (db) return db.collection("scores").add(s); state.scores.push({ id: uid(), ...s }); state.scores.sort((a, b) => b.score - a.score); state.scores = state.scores.slice(0, 50); saveLocal(); scheduleRender(); },
  async drawing(d) {
    if (db) { const ref = await db.collection("drawings").add(d); return ref.id; }
    const id = uid(); const x = cleanDrawing({ id, ...d });
    state.drawings.unshift(x); state.drawings = state.drawings.slice(0, 20); saveLocal(); scheduleRender(); return id;
  },
  async drawingUpdate(id, patch) {
    if (db) return db.doc("drawings/" + id).update(patch);
    const x = state.drawings.find((y) => y.id === id); if (x) Object.assign(x, patch); saveLocal(); scheduleRender();
  },
  async claim(week) { if (db) return db.doc("tourney/" + week).set({ by: meId, at: Date.now() }); state.claims.add(week); saveLocal(); scheduleRender(); },
};
async function write(fn) {
  if (state.mode === "readonly") { toast("You can visit, but only keepers can care for this sprout. Ask the owner for access."); return false; }
  try { await fn(); return true; }
  catch (e) {
    const code = e && e.code;
    if (code === "invalid_argument") { setMode("readonly"); toast("You can visit, but only keepers can care for this sprout. Ask the owner for access."); }
    else if (code === "quota_exceeded") toast("Storage is full. Ask the owner to clear old activity.");
    else toast("Couldn't save that. Check your connection and try again.");
    return false;
  }
}

// ================= Care =================
async function commit(next, entry, after) {
  const prev = state.pet;
  const prevStage = stageOf(prev.xp);
  state.busy = true; renderActs();
  const ok = await write(async () => {
    await api.savePet(next);
    await Promise.all([api.log(entry), api.markDay()]);
  });
  state.busy = false; renderActs();
  if (!ok) return false;
  if (after) after();
  const ns = stageOf(next.xp);
  if (ns > prevStage) {
    if (ns === 2 && !next.path) toast(`${next.name} is ready to grow up! Choose how on the Home tab.`);
    else toast(`${next.name} grew into a ${stageName(next).toLowerCase()}!`);
    burst(["✨", "🌱", "♥"], 10); play("gift");
  }
  return true;
}
function base(now) { const p = state.pet; return { ...p, stats: roundStats(current(p, now)), t: now, pantry: { ...p.pantry }, owned: [...p.owned], decor: [...p.decor] }; }

async function feed(snack) {
  const p = state.pet; if (!p || state.busy) return;
  state.tray = false; renderActs();
  const now = Date.now(), n = base(now), c = n.stats;
  if (c.food > 92) { say("I'm stuffed! Maybe later."); return; }
  const isFav = snack.id === p.fav;
  n.stats = roundStats({ ...c, food: clamp(c.food + snack.food), joy: clamp(c.joy + snack.joy + (isFav ? 15 : 0)), clean: clamp(c.clean + snack.clean) });
  n.xp = p.xp + 2; n.coins = p.coins + (isFav ? 3 : 1);
  if (isFav) n.favKnown = true;
  snackFly(snack.e); play("nom");
  await commit(n, { action: "feed", detail: `fed ${p.name} ${snack.name}${isFav ? " (their favourite!)" : ""}`, by: meId, at: now }, () => {
    setTimeout(() => {
      petHop();
      burst(isFav ? ["♥", "✨", snack.e] : ["♥", snack.e], isFav ? 9 : 4);
      say(isFav ? (p.favKnown ? `${snack.label.toUpperCase()}! My favourite!!` : "WAIT. This is my favourite food in the whole world!!") : pick(["Nom nom nom!", "Yummy!", "Mmm, thank you!", "More please!"]));
      if (isFav) play("happy");
    }, 650);
  });
}
async function feedTreat(t) {
  const p = state.pet; if (!p || state.busy) return;
  const have = p.pantry[t.id] || 0;
  if (have < 1) return toast(`You're out of ${t.label.toLowerCase()}. Buy more in the shop.`);
  state.tray = false; renderActs();
  const now = Date.now(), n = base(now), c = n.stats;
  n.stats = roundStats({ ...c, food: clamp(c.food + t.food), joy: clamp(c.joy + t.joy), energy: clamp(c.energy + t.energy), clean: clamp(c.clean + t.clean) });
  n.xp = p.xp + t.xp;
  if (have - 1 > 0) n.pantry[t.id] = have - 1; else delete n.pantry[t.id];
  snackFly(t.e); play("nom");
  await commit(n, { action: "feed", detail: `fed ${p.name} ${t.name}`, by: meId, at: now }, () => {
    setTimeout(() => { petHop(); burst(["✨", "♥", t.e], 9); play("happy"); say(t.id === "candy" ? "I feel… SPARKLY! I'm growing!" : pick(["A treat?! For me?!", "Best. Day. Ever.", "Mmmmmm!!"])); }, 650);
  });
}

async function care(kind) {
  const p = state.pet; if (!p || state.busy || state.playing) return;
  if (kind === "feed") { state.tray = !state.tray; renderActs(); return; }
  state.tray = false;
  const now = Date.now(), n = base(now), c = n.stats;
  if (kind === "play") {
    if (c.energy < 15) return say("Too tired to play… nap first?");
    return startBubbles();
  }
  if (kind === "bath") {
    if (c.clean > 90) return say("I'm already squeaky clean!");
    n.stats = roundStats({ ...c, clean: 100, joy: clamp(c.joy + (c.clean < 40 ? 6 : -2)) });
    n.xp = p.xp + 2; n.coins = p.coins + 2;
    foam(); play("bath");
    return commit(n, { action: "bath", detail: `gave ${p.name} a bubble bath`, by: meId, at: now }, () => { say("Squeaky clean! I smell like strawberries."); setTimeout(() => burst(["✨", "🫧"], 6), 400); });
  }
  if (kind === "cuddle") {
    if (c.joy > 97) { petHop(); burst("♥", 5); play("happy"); return say("Hehe, more cuddles!"); }
    n.stats = roundStats({ ...c, joy: clamp(c.joy + 10) });
    n.xp = p.xp + 1; n.coins = p.coins + 1;
    return commit(n, { action: "cuddle", detail: `cuddled ${p.name}`, by: meId, at: now }, () => { petHop(); burst(["♥", "♡", "💕"], 8); play("happy"); say("Squishy hug! I love you."); });
  }
  if (kind === "nap") {
    if (c.energy > 85) return say("I'm not sleepy at all!");
    n.asleep = true; n.xp = p.xp + 1; n.coins = p.coins + 1;
    play("yawn");
    return commit(n, { action: "nap", detail: `tucked ${p.name} in for a nap`, by: meId, at: now });
  }
  if (kind === "wake") {
    n.asleep = false;
    return commit(n, { action: "wake", detail: `woke ${p.name} up`, by: meId, at: now }, () => { petHop(); play("happy"); say("Good morning!! What are we doing today?"); });
  }
}

// ---------- Bubble pop (solo, in the room) ----------
function startBubbles() {
  state.playing = true; renderActs(); renderRoom();
  const g = $("#bubbleGame"); g.hidden = false; g.replaceChildren();
  let popped = 0, left = 12;
  g.append(el("div", { class: "game-hud" }, el("span", { id: "gTime", text: "12s" }), el("span", { id: "gPop", text: "0 popped" })));
  const spawn = setInterval(() => {
    const b = el("button", { class: "gbub", type: "button", "aria-label": "Pop bubble" });
    b.style.setProperty("--s", (38 + Math.random() * 30).toFixed(0) + "px");
    b.style.setProperty("--d", (3 + Math.random() * 1.6).toFixed(2) + "s");
    b.style.left = (6 + Math.random() * 82) + "%";
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (b.classList.contains("popped")) return;
      b.classList.add("popped"); popped++; play("pop");
      $("#gPop").textContent = `${popped} popped`;
      if (popped % 3 === 0) petHop();
      setTimeout(() => b.remove(), 220);
    });
    b.addEventListener("animationend", (e) => { if (e.animationName === "rise") b.remove(); });
    g.append(b);
  }, 420);
  const tick = setInterval(() => {
    left--; const t = $("#gTime"); if (t) t.textContent = left + "s";
    if (left <= 0) { clearInterval(tick); clearInterval(spawn); endBubbles(popped); }
  }, 1000);
}
async function endBubbles(popped) {
  const g = $("#bubbleGame"); g.replaceChildren(); g.hidden = true;
  state.playing = false;
  const p = state.pet; if (!p) return render();
  const now = Date.now(), n = base(now), c = n.stats;
  const bonus = 1 + Math.floor(popped / 4);
  n.stats = roundStats({ ...c, joy: clamp(c.joy + Math.min(32, 8 + popped * 2)), energy: clamp(c.energy - 14), food: clamp(c.food - 6), clean: clamp(c.clean - 7) });
  n.xp = p.xp + 3; n.coins = p.coins + bonus;
  renderRoom();
  await commit(n, { action: "play", detail: `popped ${popped} bubble${popped === 1 ? "" : "s"} with ${p.name}`, by: meId, at: now }, () => {
    petHop(); burst(["♥", "✨", "🫧"], 8); play("happy");
    say(popped >= 15 ? `${popped} bubbles!! You're a bubble legend! +${bonus} coins` : popped >= 6 ? `${popped} bubbles! That was so fun! +${bonus} coins` : `Hehe, ${popped} bubbles. Again soon? +${bonus} coins`, 4200);
  });
}

// ---------- Gift ----------
async function openGift() {
  const p = state.pet; if (!p || !giftReady() || state.busy) return;
  const date = dayKey(), now = Date.now();
  const n = { ...p, coins: p.coins + 15 };
  state.busy = true;
  const ok = await write(async () => {
    await api.gift(date);
    await api.savePet(n);
    await api.log({ action: "gift", detail: "opened today's together gift (+15 coins)", by: meId, at: now });
  });
  state.busy = false;
  if (!ok) return;
  play("gift"); burst(["♥", "✨", "🎀", "🪙"], 14, 78, 84); petHop();
  say("A present from both of you! +15 coins!", 4000);
  render();
}

// ---------- Growing up ----------
function leaning() {
  const c = {};
  for (const l of state.log) { const k = LEAN[l.action]; if (k) c[k] = (c[k] || 0) + 1; }
  const best = Object.entries(c).sort((a, b) => b[1] - a[1]);
  return best.length && (!best[1] || best[0][1] > best[1][1]) ? best[0][0] : null;
}
const pathPreview = (p, path, xp = STAGES[3][0], vb = "-145 -205 290 225") => petSvg({ ...p, path, xp }, "happy", { noShadow: true, hat: null, face: null, neck: null }, vb);
function renderEvolve() {
  const p = state.pet, card = $("#evolveCard");
  const show = !!p && stageOf(p.xp) >= 2 && (!p.path || state.repicking);
  card.hidden = !show; if (!show) return;
  const ro = state.mode === "readonly";
  $("#evoHead").textContent = state.repicking ? `Change how ${p.name} grows` : `Choose how ${p.name} grows up`;
  $("#evoHint").textContent = state.repicking ? `Switching paths costs 30 coins. You have ${p.coins}.` : `${p.name} is ready to leave the baby stage. Pick a path together. At 300 care they reach their full form.`;
  const body = $("#evoBody");
  if (state.choosing) {
    const k = state.choosing, P = PATHS[k];
    const pv = el("div", { class: "pv duo" },
      el("figure", {}, el("div", { class: "pvimg", html: pathPreview(p, k, STAGES[2][0]) }), el("figcaption", { text: "Baby" })),
      el("figure", {}, el("div", { class: "pvimg", html: pathPreview(p, k) }), el("figcaption", { text: "Grown" })));
    const go = el("button", { class: "btn primary", type: "button", text: state.repicking ? "Switch (30 coins)" : "Grow!", onclick: () => choosePath(k) });
    go.disabled = ro || state.busy || (state.repicking && p.coins < 30);
    body.replaceChildren(el("div", { class: "confirm" }, pv,
      el("h3", { text: P.label }), el("p", { class: "hint", text: `${P.blurb} Grow ${p.name} into a ${P.young.toLowerCase()}? At 300 care they become a ${P.grown.toLowerCase()}. ${state.repicking ? "This costs 30 coins." : "You can switch later for 30 coins."}` }),
      el("div", { class: "row" }, go,
        el("button", { class: "btn", type: "button", text: "Back", onclick: () => { state.choosing = null; renderEvolve(); } }))));
    return;
  }
  const lean = leaning();
  const tiles = (g) => el("div", { class: "paths" }, ...Object.entries(PATHS).filter(([, P]) => P.group === g).map(([k, P]) => {
    const b = el("button", { class: "path", type: "button", "aria-label": `${P.label}: ${P.blurb}`, onclick: () => { state.choosing = k; renderEvolve(); } },
      el("div", { class: "pv", html: pathPreview(p, k, undefined, "-128 -200 256 212") }), el("b", { text: P.label }),
      lean === k ? el("span", { class: "lean", text: `${p.name}'s pick` }) : null);
    b.disabled = ro || (state.repicking && p.path === k);
    return b;
  }));
  body.replaceChildren(...[el("p", { class: "howto", text: "Animals" }), tiles("animal"), el("p", { class: "howto", text: "Magical" }), tiles("magic"), state.repicking ? el("div", { class: "row", style: "margin-top:10px" }, el("button", { class: "btn small", type: "button", text: "Keep current path", onclick: () => { state.repicking = false; renderEvolve(); } })) : null].filter(Boolean));
}
async function choosePath(k) {
  const p = state.pet; if (!p || state.busy) return;
  const re = state.repicking;
  if (re && p.coins < 30) return toast("You need 30 coins to switch paths.");
  const n = { ...p, path: k, coins: re ? p.coins - 30 : p.coins };
  state.busy = true;
  const ok = await write(async () => {
    await api.savePet(n);
    await Promise.all([api.log({ action: "evolve", detail: `chose for ${p.name} to grow into a ${PATHS[k].grown.toLowerCase()}`, by: meId, at: Date.now() }), api.markDay()]);
  });
  state.busy = false;
  if (!ok) return;
  state.choosing = null; state.repicking = false;
  setView("home");
  const f = el("div", { class: "flash" }); $("#fx").append(f); setTimeout(() => f.remove(), 1300);
  play("gift");
  setTimeout(() => { burst(["✨", "💫", "♥"], 14); petHop(); say(`Ta-da! I'm a ${stageName(n).toLowerCase()} now!`, 4500); }, 350);
  render();
  $("#room").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ---------- Shop ----------
async function buyWear(id) {
  const p = state.pet, it = WEAR[id]; if (!p || state.busy || !it) return;
  if (it.streak && streak() < it.streak) return toast(`Unlocks with a ${it.streak}-day together streak.`);
  if (p.coins < it.cost) return toast(`You need ${it.cost - p.coins} more coins.`);
  const n = { ...p, coins: p.coins - it.cost, owned: [...p.owned, id], [it.slot]: id };
  await shopWrite(n, it.cost ? `got ${p.name} the ${it.name.toLowerCase()}` : `unlocked the ${it.name.toLowerCase()}`, "Ooh! How do I look?");
}
async function buyDecor(id) {
  const p = state.pet, it = DECOR[id]; if (!p || state.busy || !it) return;
  if (p.coins < it.cost) return toast(`You need ${it.cost - p.coins} more coins.`);
  const n = { ...p, coins: p.coins - it.cost, owned: [...p.owned, id], decor: [...p.decor, id] };
  await shopWrite(n, `got the ${it.name.toLowerCase()} for the room`, "Our room looks so cozy!");
}
async function buyTreat(t) {
  const p = state.pet; if (!p || state.busy) return;
  if (p.coins < t.cost) return toast(`You need ${t.cost - p.coins} more coins.`);
  const n = { ...p, coins: p.coins - t.cost, pantry: { ...p.pantry, [t.id]: Math.min(99, (p.pantry[t.id] || 0) + 1) } };
  await shopWrite(n, `bought ${t.name}`, null);
  toast(`${t.label} added to the snack tray.`);
}
async function shopWrite(n, detail, line) {
  state.busy = true;
  const ok = await write(async () => { await api.savePet(n); await api.log({ action: "buy", detail, by: meId, at: Date.now() }); });
  state.busy = false;
  if (!ok) return;
  play("buy"); petHop(); burst(["✨", "♥"], 8);
  if (line) say(line);
  render();
}
async function toggleWear(id) {
  const p = state.pet, it = WEAR[id]; if (!p || state.busy || !it) return;
  const n = { ...p, [it.slot]: p[it.slot] === id ? null : id };
  state.busy = true; const ok = await write(() => api.savePet(n)); state.busy = false;
  if (ok) { play("boop"); if (n[it.slot]) { petHop(); say("Fancy!"); } render(); }
}
async function toggleDecor(id) {
  const p = state.pet; if (!p || state.busy) return;
  const n = { ...p, decor: p.decor.includes(id) ? p.decor.filter((x) => x !== id) : [...p.decor, id] };
  state.busy = true; const ok = await write(() => api.savePet(n)); state.busy = false;
  if (ok) { play("boop"); render(); }
}

// ================= Nudges =================
function activeNudge() {
  const n = state.nudge;
  if (!n || !n.by || n.by === meId || !NUDGES[n.reason]) return null;
  if (Date.now() - n.at > 3 * 864e5 || n.at <= nudgeDone) return null;
  if (state.log.some((l) => l.by === meId && l.at > n.at && CARE.includes(l.action))) return null;
  return n;
}
async function sendNudge(k) {
  const p = state.pet; if (!p || !db) return;
  const n = state.nudge;
  if (n && n.by === meId && Date.now() - n.at < 60000) return toast("You just sent one. Give them a minute.");
  const now = Date.now();
  const ok = await write(async () => {
    await db.doc("nudges/latest").set({ reason: k, by: meId, at: now });
    await api.log({ action: "nudge", detail: `sent a nudge: “${p.name} ${NUDGES[k][1]}”`, by: meId, at: now });
  });
  if (ok) { toast("Nudge sent! They'll see it when they open Sprout Together."); play("boop"); }
}
function renderBanner() {
  const n = activeNudge(), b = $("#banner");
  if (!n || !state.pet) { b.hidden = true; return; }
  b.replaceChildren(
    el("p", { text: `${nameOf(n.by)} sent you a nudge: “${state.pet.name} ${NUDGES[n.reason][1]}!” Go take care of ${state.pet.name}.` }),
    el("button", { type: "button", text: "On my way", onclick: () => {
      nudgeDone = n.at;
      try { localStorage.setItem("sprout-nudge-done", String(n.at)); } catch (e) {}
      b.hidden = true; setView(n.reason === "play" ? "games" : "home"); renderRoom();
    } }));
  b.hidden = false;
}

// ================= Games: shared helpers =================
function later(g, fn, ms) { const id = setTimeout(() => { if (!g.ended) fn(); }, ms); g.timers.push(id); return id; }
function emit(topic, data) { if (room) room.emit(topic, data).catch(() => {}); }
function stageBody() { return $("#stageBody"); }
function openStage(g, title) {
  if (state.game) closeStage();
  state.game = g;
  document.body.classList.add("in-game");
  g.timers = g.timers || []; g.waiters = g.waiters || []; g.ended = false;
  const st = $("#stage");
  st.hidden = false; $("#gamesHub").hidden = true;
  const mini = el("div", { class: "minipet petanim", id: "miniPet", html: state.pet ? petSvg(state.pet, "happy", { noShadow: true }) : "" });
  st.replaceChildren(
    el("div", { class: "stage-head" }, el("div", { class: "stage-title" }, mini, el("h2", { text: title })),
      el("button", { class: "btn small", type: "button", text: "Leave game", onclick: quitGame })),
    el("div", { id: "stageBody", class: "stage-body" }));
  setView("games");
  requestAnimationFrame(() => { const y = st.getBoundingClientRect().top + window.scrollY - 8; if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y, behavior: "smooth" }); });
}
function closeStage() {
  const g = state.game;
  if (g) { g.ended = true; g.timers.forEach(clearTimeout); (g.intervals || []).forEach(clearInterval); g.waiters.forEach((w) => w.res(null)); g.waiters = []; }
  state.game = null;
  document.body.classList.remove("in-game");
  const st = $("#stage"); st.hidden = true; st.replaceChildren();
  renderGamesHub();
}
function quitGame() {
  const g = state.game;
  if (g && g.mode === "live" && !g.ended) {
    if (g.waitingInvite) emit("invite", { t: "cancel", m: g.m });
    else emit(g.kind, { t: "quit", m: g.m });
  }
  closeStage();
}
function showWait(text, sub) {
  stageBody().replaceChildren(el("div", { class: "wait-box" }, el("p", { class: "big", text }), sub ? el("p", { class: "hint", text: sub }) : null));
}
function finalBox({ title, lines, reward, again, againText, extra }) {
  const box = el("div", { class: "final" }, el("p", { class: "final-title", text: title }), ...lines.filter(Boolean).map((l) => el("p", { text: l })));
  if (reward) { const r = el("p", { class: "reward" }); r.innerHTML = COIN; r.append(reward); box.append(r); }
  box.append(el("div", { class: "row", style: "justify-content:center;margin-top:6px" },
    again ? el("button", { class: "btn primary", type: "button", text: againText || "Play again", onclick: () => { closeStage(); again(); } }) : null,
    ...(extra || []),
    el("button", { class: "btn", type: "button", text: "Back to games", onclick: closeStage })));
  return box;
}
function showFinal(o) { stageBody().replaceChildren(finalBox(o)); }
async function gameReward({ coins, xp, joy, detail, logBy, match }) {
  const p = state.pet; if (!p) return;
  const now = Date.now(), n = base(now);
  n.stats = roundStats({ ...n.stats, joy: clamp(n.stats.joy + joy) });
  n.xp = p.xp + xp; n.coins = p.coins + coins;
  const ok = await commit(n, { action: "game", detail, by: logBy === undefined ? meId : logBy, at: now });
  if (ok && match) await write(() => api.match({ ...match, by: meId, at: now }));
}
function waitMsg(g, pred, ms) {
  return new Promise((res) => {
    const w = { pred, res };
    g.waiters.push(w);
    later(g, () => { const i = g.waiters.indexOf(w); if (i >= 0) { g.waiters.splice(i, 1); res(null); } }, ms);
  });
}
function liveEnded(g, msg) {
  if (!g || g.ended || g !== state.game) return;
  g.ended = true; g.timers.forEach(clearTimeout); (g.intervals || []).forEach(clearInterval);
  stageBody().replaceChildren(el("div", { class: "wait-box" }, el("p", { class: "big", text: msg }),
    el("button", { class: "btn primary", type: "button", text: "Back to games", onclick: closeStage })));
}
function onGameMsg(msg) {
  const d = msg && msg.data;
  if (!d || typeof d !== "object" || msg.sameTab) return;
  const g = state.game;
  if (!g || g.mode !== "live" || g.ended || d.m !== g.m || msg.topic !== g.kind) return;
  if (g.partnerPeer && msg.peer !== g.partnerPeer) return;
  if (d.t === "quit") return liveEnded(g, `${g.pname} left the game.`);
  for (const w of [...g.waiters]) if (w.pred(d)) { g.waiters.splice(g.waiters.indexOf(w), 1); w.res(d); return; }
  if (g.kind === "fast" && g.role === "guest") fastGuestMsg(g, d);
  if (g.kind === "mem") memMsg(g, d);
  if (g.kind === "feed") feedMsg(g, d);
  if (g.kind === "rps") rpsMsg(g, d);
}

// ---------- Live invites ----------
async function challenge(kind) {
  const peer = partnerOnline();
  if (!peer || !room || !state.pet) return toast(`${partnerName()} isn't here right now.`);
  const pid = peerUid(peer);
  const g = { kind, mode: "live", role: "host", m: uid(), partnerPeer: peer.peer, partnerBy: pid, pname: pid ? nameOf(pid) : "Your partner", waitingInvite: true };
  openStage(g, GAME_TITLES[kind]);
  showWait(`Waiting for ${g.pname} to accept…`, "They'll see an invite on their screen.");
  emit("invite", { t: "ask", m: g.m, game: kind, to: peer.peer });
  const ans = await new Promise((res) => { g.inviteRes = res; later(g, () => res(null), 30000); });
  g.waitingInvite = false;
  if (g.ended || g !== state.game) return;
  if (!ans) return liveEnded(g, `${g.pname} didn't answer. Try again, or play on one phone.`);
  if (ans === "no") return liveEnded(g, `${g.pname} can't play right now.`);
  if (ans === "busy") return liveEnded(g, `${g.pname} is already in a game.`);
  if (kind === "fast") { setupFastLive(g); fastLiveHost(g); }
  else if (kind === "mem") { memInit(g); memBuild(g); memSync(g); }
  else if (kind === "feed") { const seed = Math.floor(Math.random() * 2e9); emit("feed", { t: "start", m: g.m, seed }); feedLiveStart(g, seed); }
  else if (kind === "rps") rpsLiveSetup(g);
}
function onInvite(msg) {
  const d = msg && msg.data;
  if (!d || typeof d !== "object" || msg.isMe) return;
  const m = str(d.m, 40);
  if (d.t === "ask") {
    if (d.to !== state.myPeer || !LIVE_GAMES.includes(d.game)) return;
    if (state.game || !state.pet) { emit("invite", { t: "busy", m }); return; }
    state.invite = { m, game: d.game, peer: msg.peer, by: msg.by || null, at: Date.now() };
    renderInvite(); play("gift");
    setTimeout(() => { if (state.invite && state.invite.m === m) { state.invite = null; renderInvite(); } }, 30000);
  } else if (d.t === "cancel") {
    if (state.invite && state.invite.m === m) { state.invite = null; renderInvite(); toast("The invite was cancelled."); }
  } else if (d.t === "yes" || d.t === "no" || d.t === "busy") {
    const g = state.game;
    if (g && g.mode === "live" && g.role === "host" && g.m === m && g.inviteRes && msg.peer === g.partnerPeer) {
      if (msg.by) g.partnerBy = msg.by;
      g.inviteRes(d.t);
    }
  }
}
function renderInvite() {
  const inv = state.invite, b = $("#inviteBanner");
  if (!inv) { b.hidden = true; return; }
  b.replaceChildren(
    el("p", { text: `${nameOf(inv.by)} challenges you to ${GAME_TITLES[inv.game]}` }),
    el("button", { class: "go", type: "button", text: "Play!", onclick: acceptInvite }),
    el("button", { type: "button", text: "Not now", onclick: () => { emit("invite", { t: "no", m: inv.m }); state.invite = null; renderInvite(); } }));
  b.hidden = false;
}
function acceptInvite() {
  const inv = state.invite; if (!inv) return;
  state.invite = null; renderInvite();
  const g = { kind: inv.game, mode: "live", role: "guest", m: inv.m, partnerPeer: inv.peer, partnerBy: inv.by, pname: nameOf(inv.by) };
  openStage(g, GAME_TITLES[inv.game]);
  emit("invite", { t: "yes", m: inv.m });
  if (g.kind === "fast") { setupFastLive(g); g.msgEl.textContent = "Starting…"; }
  else if (g.kind === "mem") showWait("Shuffling the cards…");
  else if (g.kind === "feed") showWait("Getting the fruit ready…");
  else if (g.kind === "rps") rpsLiveSetup(g);
}

// ---------- Who's Faster ⚡ ----------
const fmtRt = (rt) => (rt === -1 ? "too soon" : rt >= 9999 ? "no tap" : `${rt} ms`);
function fastDecide(a, b) {
  if (a === -1 && b === -1) return null;
  if (a === -1) return 1;
  if (b === -1) return 0;
  const va = a < 9999, vb = b < 9999;
  if (va && vb) return a < b ? 0 : b < a ? 1 : null;
  if (va) return 0;
  if (vb) return 1;
  return null;
}
function startFastPhone() {
  if (!state.pet) return;
  const pid = partnerId();
  const g = { kind: "fast", mode: "phone", round: 0, score: [0, 0], phase: "idle", t0: 0, names: [myLabel(), pid ? nameOf(pid) : "Player 2"], ids: [ME(), pid || "p2"] };
  openStage(g, GAME_TITLES.fast);
  const zone = (i, cls) => {
    const z = el("button", { class: `zone ${cls}`, type: "button", "aria-label": `${g.names[i]}: tap here` },
      el("span", { class: "zn", text: g.names[i] }), el("span", { class: "zs", text: "0 points" }), el("span", { class: "zm", text: "Get ready…" }));
    z.addEventListener("pointerdown", (e) => { e.preventDefault(); fastPhoneTap(g, i); });
    return z;
  };
  g.zones = [zone(0, "p1"), zone(1, "p2 top")];
  g.sym = el("div", { class: "sym", text: "⚡", "aria-live": "assertive" });
  g.info = el("p", { class: "rinfo", text: "Tap your side as soon as the symbol appears. Tapping early loses the round." });
  stageBody().replaceChildren(
    el("div", { class: "duel" }, g.zones[1], el("div", { class: "mid" }, g.sym, g.info, el("p", { class: "keys", text: "On a keyboard: Q for the top player, P for the bottom player." })), g.zones[0]));
  g.onKey = (e) => { const k = e.key.toLowerCase(); if (k === "p") fastPhoneTap(g, 0); else if (k === "q") fastPhoneTap(g, 1); };
  later(g, () => fastPhoneRound(g), 1400);
}
function fastPhoneRound(g) {
  g.round++; g.phase = "wait";
  g.sym.textContent = "…"; g.info.textContent = `Round ${g.round} of 3 · wait for it…`;
  g.zones.forEach((z) => { z.classList.remove("won", "oops"); z.querySelector(".zm").textContent = "Wait for it…"; });
  later(g, () => {
    if (g.phase !== "wait") return;
    g.phase = "show";
    g.sym.textContent = pick(FAST_SYMS); g.sym.classList.remove("pop"); void g.sym.offsetWidth; g.sym.classList.add("pop");
    g.t0 = performance.now(); play("go");
    g.zones.forEach((z) => { z.querySelector(".zm").textContent = "TAP!"; });
    later(g, () => { if (g.phase === "show") fastPhoneRoundEnd(g, null, "Nobody tapped! No point this round."); }, 4000);
  }, 1500 + Math.random() * 2500);
}
function fastPhoneTap(g, i) {
  if (g.ended || g !== state.game) return;
  if (g.phase === "wait") { play("bad"); g.zones[i].classList.add("oops"); fastPhoneRoundEnd(g, 1 - i, `Too soon, ${g.names[i]}! Point to ${g.names[1 - i]}.`); }
  else if (g.phase === "show") { const rt = Math.round(performance.now() - g.t0); fastPhoneRoundEnd(g, i, `${g.names[i]} wins the round! ${rt} ms`); }
}
function fastPhoneRoundEnd(g, w, msg) {
  g.phase = "result";
  if (w !== null) { g.score[w]++; g.zones[w].classList.add("won"); play("match"); petHop(); }
  g.info.textContent = msg;
  g.zones.forEach((z, i) => {
    z.querySelector(".zs").textContent = `${g.score[i]} ${g.score[i] === 1 ? "point" : "points"}`;
    z.querySelector(".zm").textContent = w === i ? "Point!" : w === null ? "" : "So close!";
  });
  later(g, () => (g.round >= 3 ? fastFinish(g, g.score) : fastPhoneRound(g)), 1900);
}
function fastFinish(g, score) {
  g.phase = "done";
  const [a, b] = score;
  const w = a > b ? 0 : b > a ? 1 : null;
  const pet = state.pet ? state.pet.name : "your sprout";
  const title = w === null ? "It's a tie!" : g.names[w] === "You" ? "You win!" : `${g.names[w]} wins!`;
  const lines = [`${g.names[0]} ${a} – ${b} ${g.names[1]}`, w === null ? `${pet} gets +3 XP for the effort.` : `${g.names[w] === "You" ? "You" : g.names[w]} earned ${pet} +6 XP.`];
  if (g.mode === "phone" || g.role === "host") {
    const sc = `${Math.max(a, b)}–${Math.min(a, b)}`;
    gameReward({ coins: 12, xp: w === null ? 3 : 6, joy: 12, logBy: w === null ? meId : g.ids[w],
      detail: w === null ? `tied at Who's Faster (${sc})` : `won Who's Faster ${sc}`,
      match: { game: "fast", winner: w === null ? null : g.ids[w], loser: w === null ? null : g.ids[1 - w], score: sc, mode: g.mode } });
  }
  showFinal({ title, lines, reward: `+12 coins for your purse · +12 happiness for ${pet}`, again: g.mode === "phone" ? startFastPhone : null });
  if (w !== null) { play("win"); petHop(); burst(["✨", "♥"], 8); }
}
function setupFastLive(g) {
  g.score = [0, 0];
  g.names = ["You", g.pname];
  g.ids = [meId, g.partnerBy];
  g.symEl = el("span", { class: "sym", text: "⚡" });
  g.msgEl = el("span", { class: "rmsg", text: "Get ready…" });
  g.zone = el("button", { class: "reflex", type: "button", "aria-label": "Tap here" }, g.symEl, g.msgEl);
  g.scoreEl = el("p", { class: "duel-score" });
  g.info = el("p", { class: "rinfo", text: "Tap the big square as soon as the symbol appears. Tapping early loses the round. 3 rounds." });
  stageBody().replaceChildren(g.scoreEl, g.zone, g.info);
  g.onKey = (e) => { if ((e.key === " " || e.key === "Enter") && g.keyTap) { e.preventDefault(); g.keyTap(); } };
  fastScore(g);
}
const fastScore = (g) => { g.scoreEl.textContent = `You ${g.score[0]} – ${g.score[1]} ${g.pname}`; };
function fastLocalRound(g, n, delay, sym) {
  return new Promise((resolve) => {
    let phase = "wait", t0 = 0, done = false;
    g.zone.dataset.phase = "wait";
    g.symEl.textContent = "…"; g.msgEl.textContent = `Round ${n} of 3 · wait for it…`;
    const finish = (rt, text) => {
      if (done) return; done = true;
      g.zone.onpointerdown = null; g.keyTap = null; g.zone.dataset.phase = "done";
      g.msgEl.textContent = text; resolve(rt);
    };
    const tap = () => {
      if (phase === "wait") { play("bad"); finish(-1, "Too soon!"); }
      else if (phase === "show") { const rt = Math.round(performance.now() - t0); finish(rt, `${rt} ms! Waiting for ${g.pname}…`); }
    };
    g.zone.onpointerdown = (e) => { e.preventDefault(); tap(); };
    g.keyTap = tap;
    later(g, () => {
      if (done) return;
      phase = "show"; t0 = performance.now(); g.zone.dataset.phase = "show";
      g.symEl.textContent = sym; g.symEl.classList.remove("pop"); void g.symEl.offsetWidth; g.symEl.classList.add("pop");
      g.msgEl.textContent = "TAP!"; play("go");
    }, delay);
    later(g, () => finish(9999, "Too slow!"), delay + 3500);
  });
}
function fastShowResult(g, n, mine, theirs, w) {
  if (w === 0) { play("match"); petHop(); }
  fastScore(g);
  g.msgEl.textContent = `${w === 0 ? "You win" : w === 1 ? `${g.pname} wins` : "No point for"} round ${n}! · You: ${fmtRt(mine)} · ${g.pname}: ${fmtRt(theirs)}`;
}
async function fastLiveHost(g) {
  await sleep(1200);
  for (let n = 1; n <= 3; n++) {
    if (g.ended) return;
    const delay = Math.round(1500 + Math.random() * 2500), sym = pick(FAST_SYMS);
    emit("fast", { t: "round", m: g.m, n, delay, sym });
    const [a, b] = await Promise.all([
      fastLocalRound(g, n, delay, sym),
      waitMsg(g, (d) => d.t === "tap" && d.n === n, delay + 6000).then((d) => (d ? int(d.rt, -1, 9999, 9999) : 9999)),
    ]);
    if (g.ended) return;
    const w = fastDecide(a, b);
    if (w !== null) g.score[w]++;
    emit("fast", { t: "result", m: g.m, n, rts: [a, b], win: w, score: g.score });
    fastShowResult(g, n, a, b, w);
    await sleep(2400);
  }
  if (g.ended) return;
  emit("fast", { t: "final", m: g.m, score: g.score });
  fastFinish(g, g.score);
}
function fastGuestMsg(g, d) {
  if (d.t === "round") {
    const n = int(d.n, 1, 3, 1);
    fastLocalRound(g, n, int(d.delay, 500, 6000, 2000), FAST_SYMS.includes(d.sym) ? d.sym : "⚡").then((rt) => { if (!g.ended) emit("fast", { t: "tap", m: g.m, n, rt }); });
  } else if (d.t === "result") {
    const rts = Array.isArray(d.rts) ? d.rts : [];
    const sc = Array.isArray(d.score) ? d.score : [0, 0];
    g.score = [int(sc[1], 0, 3, 0), int(sc[0], 0, 3, 0)];
    const w = d.win === 0 ? 1 : d.win === 1 ? 0 : null;
    fastShowResult(g, int(d.n, 1, 3, 1), int(rts[1], -1, 9999, 9999), int(rts[0], -1, 9999, 9999), w);
  } else if (d.t === "final") {
    const sc = Array.isArray(d.score) ? d.score : [0, 0];
    fastFinish(g, [int(sc[1], 0, 3, 0), int(sc[0], 0, 3, 0)]);
  }
}

// ---------- Memory Match 🧠 ----------
function startMemPhone() {
  if (!state.pet) return;
  const pid = partnerId();
  const g = { kind: "mem", mode: "phone", names: [myLabel(), pid ? nameOf(pid) : "Player 2"] };
  openStage(g, GAME_TITLES.mem);
  memInit(g); memBuild(g); memSync(g);
}
function memInit(g) {
  g.deck = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7]);
  g.done = Array(16).fill(false); g.up = []; g.moves = 0; g.turn = 0; g.lock = false; g.over = false;
  g.start = Date.now();
}
const memMyTurn = (g) => g.mode === "phone" || (g.role === "host" ? g.turn === 0 : g.turn === 1);
function memTurnName(g) {
  if (g.mode === "phone") return `${g.names[g.turn]}'s turn`;
  return memMyTurn(g) ? "Your turn" : `${g.pname}'s turn`;
}
function memBuild(g) {
  g.built = true;
  g.hud = { turn: el("span", { class: "turn" }), moves: el("span"), pairs: el("span"), time: el("span", { text: "0s" }) };
  g.cards = Array.from({ length: 16 }, (_, i) => {
    const f = el("span", { class: "f" });
    const b = el("button", { class: "mcard", type: "button", "aria-label": `Card ${i + 1}` }, el("span", { class: "in" }, el("span", { class: "b", text: "♥" }), f));
    b.addEventListener("click", () => memTap(g, i));
    b._face = f;
    return b;
  });
  stageBody().replaceChildren(el("div", { class: "memwrap" },
    el("div", { class: "memhud" }, g.hud.turn, g.hud.moves, g.hud.pairs, g.hud.time),
    el("div", { class: "memgrid" }, ...g.cards),
    el("p", { class: "hint", style: "text-align:center", text: `Take turns flipping two cards. Find all 8 pairs within ${MEM_MOVES} moves. The faster you finish, the more coins you get.` })));
  g.intervals = [setInterval(() => { if (!g.over && !g.ended) g.hud.time.textContent = Math.round((Date.now() - g.start) / 1000) + "s"; }, 1000)];
}
function memRender(g) {
  if (!g.built) return;
  const mine = memMyTurn(g);
  g.cards.forEach((c, i) => {
    const shown = g.done[i] || g.up.includes(i);
    c.classList.toggle("up", g.up.includes(i));
    c.classList.toggle("done", g.done[i]);
    c._face.textContent = shown ? MEM_FACES[g.deck[i]] : "";
    c.disabled = g.over || g.done[i] || g.lock || !mine;
    c.setAttribute("aria-label", shown ? `Card ${i + 1}: ${MEM_FACES[g.deck[i]]}` : `Card ${i + 1}, face down`);
  });
  g.hud.turn.textContent = g.over ? "Finished" : memTurnName(g);
  g.hud.moves.textContent = `Moves ${g.moves}/${MEM_MOVES}`;
  g.hud.pairs.textContent = `Pairs ${g.done.filter(Boolean).length / 2}/8`;
}
function memTap(g, i) {
  if (g.ended || g.over || g !== state.game) return;
  if (!memMyTurn(g)) return toast(`It's ${g.pname}'s turn.`);
  if (g.mode === "live" && g.role === "guest") {
    if (g.lock || g.done[i] || g.up.includes(i)) return;
    emit("mem", { t: "flip", m: g.m, i });
    return;
  }
  memFlip(g, i);
}
function memFlip(g, i) {
  if (g.lock || g.over || i < 0 || i > 15 || g.done[i] || g.up.includes(i)) return;
  g.up.push(i); play("flip");
  if (g.up.length < 2) return memSync(g);
  g.moves++;
  const [a, b] = g.up;
  if (g.deck[a] === g.deck[b]) {
    g.done[a] = g.done[b] = true; g.up = []; play("match"); petHop();
    g.turn = 1 - g.turn;
    if (g.done.every(Boolean)) { memSync(g); return memEnd(g, true); }
    if (g.moves >= MEM_MOVES) { memSync(g); return memEnd(g, false); }
    return memSync(g);
  }
  g.lock = true; memSync(g);
  later(g, () => {
    g.up = []; g.lock = false; g.turn = 1 - g.turn;
    memSync(g);
    if (g.moves >= MEM_MOVES) memEnd(g, false);
  }, 900);
}
function memSync(g) {
  memRender(g);
  if (g.mode === "live" && g.role === "host") emit("mem", { t: "state", m: g.m, deck: g.deck, done: g.done, up: g.up, moves: g.moves, turn: g.turn, lock: g.lock, secs: Math.round((Date.now() - g.start) / 1000) });
}
function memEnd(g, win, secsIn, coinsIn) {
  if (g.over && secsIn === undefined) return;
  g.over = true; memRender(g);
  const secs = secsIn !== undefined ? secsIn : Math.round((Date.now() - g.start) / 1000);
  const coins = coinsIn !== undefined ? coinsIn : win ? Math.min(50, 10 + Math.max(0, 30 - Math.floor(secs / 4)) + (MEM_MOVES - g.moves)) : 3;
  const host = g.mode === "phone" || g.role === "host";
  if (host) {
    gameReward({ coins, xp: win ? 5 : 1, joy: win ? 15 : 5, detail: win ? `found all 8 pairs in Memory Match (${secs}s, ${g.moves} moves)` : "ran out of moves in Memory Match" });
    if (g.mode === "live") emit("mem", { t: "end", m: g.m, win, secs, moves: g.moves, coins });
  }
  later(g, () => {
    const pet = state.pet ? state.pet.name : "your sprout";
    showFinal({
      title: win ? "You found them all!" : "Out of moves!",
      lines: win ? [`All 8 pairs in ${secs} seconds and ${g.moves} moves.`, `${pet} cheered the whole time.`] : [`So close. ${pet} still had fun watching.`],
      reward: `+${coins} coins for your purse`,
      again: g.mode === "phone" ? startMemPhone : null,
    });
    if (win) { play("win"); burst(["✨", "♥"], 8); }
  }, 1100);
}
function memMsg(g, d) {
  if (g.role === "host") {
    if (d.t === "flip" && g.turn === 1) memFlip(g, int(d.i, -1, 15, -1));
    return;
  }
  if (d.t === "state") {
    const deck = Array.isArray(d.deck) && d.deck.length === 16 ? d.deck.map((x) => int(x, 0, 7, 0)) : null;
    if (!deck) return;
    g.deck = deck;
    g.done = Array.isArray(d.done) && d.done.length === 16 ? d.done.map(Boolean) : Array(16).fill(false);
    g.up = Array.isArray(d.up) ? d.up.slice(0, 2).map((x) => int(x, 0, 15, 0)) : [];
    g.moves = int(d.moves, 0, MEM_MOVES, 0); g.turn = d.turn === 1 ? 1 : 0; g.lock = !!d.lock;
    if (!g.built) { g.over = false; g.start = Date.now() - int(d.secs, 0, 3600, 0) * 1000; memBuild(g); }
    if (g.up.length) play("flip");
    memRender(g);
  } else if (d.t === "end") {
    memEnd(g, !!d.win, int(d.secs, 0, 3600, 0), int(d.coins, 0, 50, 0));
  }
}

// ---------- How Well Do You Know Me? ❤️ ----------
function quizStatus() {
  const q = state.quiz;
  if (!q) return { phase: "none" };
  const r = q.round;
  const mine = state.quizAns.get(r + "__" + meId);
  const theirs = [...state.quizAns.values()].find((a) => a.round === r && a.by !== meId) || null;
  const myJudge = state.quizJudge.get(r + "__" + meId) || null;
  const theirJudge = theirs ? state.quizJudge.get(r + "__" + theirs.by) || null : null;
  const phase = !mine ? "answer" : !theirs ? "waitAnswer" : !myJudge ? "judge" : !theirJudge ? "waitJudge" : "done";
  const stale = phase !== "done" && Date.now() - q.at > 7 * 864e5;
  return { q, r, mine, theirs, myJudge, theirJudge, phase, stale };
}
const quizPartnerName = (s) => (s && s.theirs ? nameOf(s.theirs.by) : partnerName());
const topicOf = (i) => TOPICS[int(i, 0, TOPICS.length - 1, 0)];
async function quizStart() {
  if (!db || !meId) return toast("This game needs two-phone couple mode, which isn't live yet.");
  const qs = shuffle([...TOPICS.keys()]).slice(0, 5);
  const round = "r" + Date.now().toString(36);
  const ok = await write(() => db.doc("quiz/current").set({ round, qs, by: meId, at: Date.now() }));
  if (ok) openQuiz();
}
function openQuiz() {
  if (!db) return toast("This game needs two-phone couple mode, which isn't live yet.");
  const g = { kind: "quiz", mode: "async" };
  openStage(g, GAME_TITLES.quiz);
  renderQuiz(true);
}
function renderQuiz(force) {
  const g = state.game;
  if (!g || g.kind !== "quiz") return;
  const s = quizStatus();
  if (!force && g.editing && g.phase === s.phase) return;
  g.phase = s.phase; g.editing = false;
  const P = quizPartnerName(s);
  const body = stageBody();
  if (s.phase === "none") {
    body.replaceChildren(el("div", { class: "wait-box" }, el("p", { class: "big", text: "Start a round?" }),
      el("p", { class: "hint", text: "You'll both answer 5 questions about yourselves and guess the other's answers. Then you compare." }),
      el("button", { class: "btn primary", type: "button", text: "Start a round", onclick: quizStart })));
    return;
  }
  const qs = s.q.qs;
  if (s.phase === "answer") {
    g.editing = true;
    const rows = qs.map((ti, i) => {
      const a = el("input", { id: `qa${i}`, maxlength: "60", required: "", placeholder: "Your answer" });
      const b = el("input", { id: `qg${i}`, maxlength: "60", required: "", placeholder: `What would ${P} say?` });
      return el("div", { class: "qitem" }, el("h4", { text: topicOf(ti) }),
        el("div", { class: "two" }, el("label", { class: "field" }, el("span", { text: "About you" }), a), el("label", { class: "field" }, el("span", { text: `${P}'s answer (your guess)` }), b)));
    });
    const form = el("form", { class: "qlist", autocomplete: "off" }, el("p", { class: "hint", text: `Answer for yourself, then guess what ${P} will answer about themselves. Keep it secret!` }), ...rows,
      el("button", { class: "btn primary", type: "submit", text: "Lock in my answers", style: "justify-self:start" }));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const self = qs.map((_, i) => $(`#qa${i}`).value.trim().slice(0, 60));
      const guess = qs.map((_, i) => $(`#qg${i}`).value.trim().slice(0, 60));
      if ([...self, ...guess].some((x) => !x)) return toast("Fill in every answer and guess first.");
      const now = Date.now();
      const ok = await write(async () => {
        await db.doc(`quizans/${s.r}__${meId}`).set({ round: s.r, by: meId, self, guess, at: now });
        await api.log({ action: "quiz", detail: "answered a round of How Well Do You Know Me?", by: meId, at: now });
      });
      if (ok) { play("happy"); g.editing = false; renderQuiz(true); }
    });
    body.replaceChildren(form);
    return;
  }
  if (s.phase === "waitAnswer") {
    body.replaceChildren(el("div", { class: "wait-box" }, el("p", { class: "big", text: `Your answers are locked in. Waiting for ${P}…` }),
      el("p", { class: "hint", text: "You'll compare as soon as they answer. A nudge might help." }),
      el("div", { class: "row", style: "justify-content:center" },
        el("button", { class: "btn primary", type: "button", text: `Nudge ${P} to play`, onclick: () => sendNudge("play") }),
        s.stale ? el("button", { class: "btn", type: "button", text: "Start a new round", onclick: quizStart }) : null)));
    return;
  }
  const mine = s.mine, theirs = s.theirs;
  if (s.phase === "judge") {
    g.editing = true;
    const marks = Array(qs.length).fill(null);
    const submit = el("button", { class: "btn primary", type: "button", text: "Save my scores", style: "justify-self:start" });
    submit.disabled = true;
    const rows = qs.map((ti, i) => {
      const yes = el("button", { class: "yes", type: "button", text: "✓ Got it", "aria-pressed": "false" });
      const no = el("button", { class: "no", type: "button", text: "✗ Nope", "aria-pressed": "false" });
      const set = (v) => { marks[i] = v; yes.setAttribute("aria-pressed", String(v === true)); no.setAttribute("aria-pressed", String(v === false)); submit.disabled = marks.some((m) => m === null); };
      yes.onclick = () => set(true); no.onclick = () => set(false);
      return el("div", { class: "qitem" }, el("h4", { text: topicOf(ti) }),
        el("p", { class: "qline" }, el("b", { text: "You said: " }), `“${str(mine.self[i], 60)}”`),
        el("p", { class: "qline" }, el("b", { text: `${P} guessed: ` }), `“${str(theirs.guess[i], 60)}”`),
        el("div", { class: "verdict" }, yes, no),
        el("p", { class: "qline hint" }, `${P} said about themselves: “${str(theirs.self[i], 60)}” · you guessed “${str(mine.guess[i], 60)}”`));
    });
    submit.onclick = async () => {
      if (marks.some((m) => m === null)) return;
      const now = Date.now();
      const right = marks.filter(Boolean).length;
      const second = !!s.theirJudge;
      const ok = await write(() => db.doc(`quizjudge/${s.r}__${meId}`).set({ round: s.r, by: meId, marks, at: now }));
      if (!ok) return;
      let match = null;
      if (second) {
        const iKnew = s.theirJudge.marks.filter(Boolean).length;
        const theyKnew = right;
        const w = iKnew > theyKnew ? meId : theyKnew > iKnew ? theirs.by : null;
        match = { game: "quiz", winner: w, loser: w === null ? null : w === meId ? theirs.by : meId, score: `${Math.max(iKnew, theyKnew)}–${Math.min(iKnew, theyKnew)}`, mode: "async" };
      }
      await gameReward({ coins: 5 * right, xp: second ? 5 : 1, joy: 8, detail: `checked the quiz guesses: ${right}/5 right`, match });
      play("happy"); g.editing = false; renderQuiz(true);
    };
    body.replaceChildren(el("div", { class: "qlist" },
      el("p", { class: "hint", text: `Did ${P} know you? Mark each guess. Every right guess adds 5 coins.` }), ...rows, submit));
    return;
  }
  // waitJudge or done: show what is known
  const myMarks = s.myJudge ? s.myJudge.marks : [];
  const theirMarks = s.theirJudge ? s.theirJudge.marks : null;
  const theyKnew = myMarks.filter(Boolean).length;
  const iKnew = theirMarks ? theirMarks.filter(Boolean).length : null;
  const verdict = (v) => el("span", { class: "tagv", text: v === true ? "✓ right" : v === false ? "✗ wrong" : "waiting" });
  const rows = qs.map((ti, i) => el("div", { class: "qitem" }, el("h4", { text: topicOf(ti) }),
    el("p", { class: "qline" }, el("b", { text: "You: " }), `“${str(mine.self[i], 60)}” · ${P} guessed “${str(theirs.guess[i], 60)}” `, verdict(myMarks[i])),
    el("p", { class: "qline" }, el("b", { text: `${P}: ` }), `“${str(theirs.self[i], 60)}” · you guessed “${str(mine.guess[i], 60)}” `, verdict(theirMarks ? theirMarks[i] : null))));
  let head;
  if (s.phase === "done") {
    const title = iKnew > theyKnew ? "You know them best!" : theyKnew > iKnew ? `${P} knows you best!` : "You know each other equally well!";
    head = el("div", { class: "final" }, el("p", { class: "final-title", text: title }),
      el("p", { text: `You knew ${iKnew} of 5 about ${P}. ${P} knew ${theyKnew} of 5 about you.` }),
      el("div", { class: "row", style: "justify-content:center" }, el("button", { class: "btn primary", type: "button", text: "Play another round", onclick: quizStart }), el("button", { class: "btn", type: "button", text: "Back to games", onclick: closeStage })));
    if (!g.cheered) { g.cheered = true; play("win"); petHop(); }
  } else {
    head = el("div", { class: "wait-box" }, el("p", { class: "big", text: `${P} knew ${theyKnew} of 5 about you. Waiting for ${P} to score your guesses…` }),
      el("button", { class: "btn", type: "button", text: `Nudge ${P}`, onclick: () => sendNudge("play") }));
  }
  body.replaceChildren(head, el("div", { class: "qlist" }, ...rows));
}

// ---------- Feed the Sprout 🍓 ----------
const sshuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const feedCoins = (s) => Math.max(1, Math.min(30, Math.floor(s / 8)));
const bestScore = (id) => Math.max(0, ...state.scores.filter((s) => s.game === "feed" && (s.by || "local") === id).map((s) => s.score));
// Plays one 30-second round in the stage; resolves with the score. Same seed = same fruit in the same order.
function runCatch(g, seed, onScore, oppName) {
  return new Promise((resolve) => {
    const p = state.pet, r = seeded(seed);
    const wants = sshuffle(FRUITS.slice(), r).slice(0, 3);
    const others = FRUITS.filter((f) => !wants.includes(f));
    const face = (e) => petSvg(p, e, { noShadow: true });
    const cv = el("canvas", { "aria-hidden": "true" });
    const catcher = el("div", { class: "catcher petanim", html: face("happy") });
    const hudT = el("span", { text: `${FEED_SECS}s` }), hudS = el("span", { text: "0 points" }), hudO = el("span", { text: oppName ? `${oppName}: 0` : "" });
    if (!oppName) hudO.hidden = true;
    const count = el("div", { class: "count", text: "3" });
    const area = el("div", { class: "catch", "aria-label": "Drag, or use the arrow keys, to move your sprout" }, cv, el("div", { class: "ground" }), catcher, el("div", { class: "hud" }, hudT, hudO, hudS), count);
    const wantRow = el("div", { class: "wants" }, el("span", { text: `${p.name} wants:` }), ...wants.map((w) => el("span", { class: "e", text: w })));
    stageBody().replaceChildren(wantRow, area, el("p", { class: "hint", style: "text-align:center", text: "Each one is +10. Any other fruit is −5, a chili is −15, a star is +25. Drag to move." }));
    g.oppHud = hudO;
    requestAnimationFrame(() => area.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    let petX = .5, target = .5, t = 0, next = .5, score = 0, last = 0, live = false, sadUntil = 0, sad = false;
    const items = [], pops = [];
    const setT = (e) => { const b = area.getBoundingClientRect(); target = Math.max(.08, Math.min(.92, (e.clientX - b.left) / b.width)); };
    area.addEventListener("pointerdown", (e) => { e.preventDefault(); try { area.setPointerCapture(e.pointerId); } catch (x) {} setT(e); });
    area.addEventListener("pointermove", setT);
    g.onKey = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") { e.preventDefault(); target = Math.max(.08, target - .09); }
      else if (e.key === "ArrowRight" || e.key === "d") { e.preventDefault(); target = Math.min(.92, target + .09); }
    };
    const ctx = cv.getContext("2d");
    const catchIt = (it, y) => {
      const d = it.kind === "good" ? 10 : it.kind === "star" ? 25 : it.kind === "chili" ? -15 : -5;
      score += d; hudS.textContent = `${score} points`;
      pops.push({ x: it.x, y, text: (d > 0 ? "+" : "−") + Math.abs(d), good: d > 0, life: 1 });
      if (d > 0) { play(it.kind === "star" ? "match" : "nom"); animPet("boop", 450); }
      else { play("bad"); sad = true; sadUntil = performance.now() + 700; catcher.innerHTML = face("sad"); }
      if (onScore) onScore(score);
    };
    const frame = (now) => {
      if (g.ended || !area.isConnected) return;
      const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
      const W = area.clientWidth, H = area.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      petX += (target - petX) * Math.min(1, dt * 14);
      catcher.style.left = (petX * 100) + "%";
      if (live) {
        t += dt;
        const prog = Math.min(1, t / FEED_SECS);
        while (t >= next && t < FEED_SECS - .8) {
          const roll = r();
          const kind = roll < .5 ? "good" : roll < .86 ? "bad" : roll < .95 ? "chili" : "star";
          const e = kind === "good" ? wants[Math.floor(r() * 3)] : kind === "bad" ? others[Math.floor(r() * others.length)] : kind === "chili" ? "🌶️" : "⭐";
          items.push({ e, kind, x: .08 + r() * .84, y: -.05, v: (.32 + prog * .3) * (.85 + r() * .3) * (kind === "star" ? 1.3 : 1), rot: r() });
          next += Math.max(.3, .8 - prog * .45) * (.7 + r() * .6);
        }
        hudT.textContent = Math.max(0, Math.ceil(FEED_SECS - t)) + "s";
      }
      const cw = catcher.offsetWidth, ch = catcher.offsetHeight;
      const mouthY = H * .96 - ch * .5;
      const fs = Math.max(28, Math.min(46, W * .085));
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `${fs}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i], py = it.y * H;
        it.y += it.v * dt;
        const ny = it.y * H;
        if (live && ny >= H * .96 - ch * .92 && py <= H * .96 && Math.abs(it.x - petX) * W < cw * .5 + fs * .3) { items.splice(i, 1); catchIt(it, Math.min(ny, mouthY)); continue; }
        if (it.y > 1.1) { items.splice(i, 1); continue; }
        ctx.save(); ctx.translate(it.x * W, ny); ctx.rotate(Math.sin(t * 3 + it.rot * 10) * .25); ctx.fillText(it.e, 0, 0); ctx.restore();
      }
      ctx.font = `700 ${Math.round(fs * .6)}px Fredoka, sans-serif`;
      for (let i = pops.length - 1; i >= 0; i--) {
        const q = pops[i]; q.life -= dt * 1.2;
        if (q.life <= 0) { pops.splice(i, 1); continue; }
        ctx.globalAlpha = q.life; ctx.fillStyle = q.good ? "#2E9E84" : "#E5527A";
        ctx.fillText(q.text, q.x * W, q.y - (1 - q.life) * 50);
        ctx.globalAlpha = 1;
      }
      if (sad && now > sadUntil) { sad = false; catcher.innerHTML = face("happy"); }
      if (live && t >= FEED_SECS) { live = false; hudT.textContent = "0s"; count.textContent = "Time!"; count.hidden = false; play("win"); later(g, () => resolve(score), 900); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    play("boop");
    later(g, () => { count.textContent = "2"; play("boop"); }, 700);
    later(g, () => { count.textContent = "1"; play("boop"); }, 1400);
    later(g, () => { count.hidden = true; live = true; play("go"); }, 2100);
  });
}
function startFeedSolo() {
  if (!state.pet) return;
  const g = { kind: "feed", mode: "solo" };
  openStage(g, GAME_TITLES.feed);
  runCatch(g, Math.floor(Math.random() * 2e9)).then(async (score) => {
    if (g.ended) return;
    const prev = bestScore(ME()), coins = feedCoins(score);
    const pid = partnerId(), theirs = pid ? bestScore(pid) : 0;
    showFinal({
      title: score > prev && prev > 0 ? "New personal best!" : `${score} points!`,
      lines: [score >= 150 ? `${state.pet.name} is so full and happy!` : `${state.pet.name} munched happily.`,
        pid && theirs ? (score > theirs ? `You beat ${nameOf(pid)}'s best (${theirs})!` : `${nameOf(pid)}'s best is ${theirs}. Can you beat it?`) : `Your best: ${Math.max(prev, score)}`],
      reward: `+${coins} coins for your purse`, again: startFeedSolo,
    });
    await gameReward({ coins, xp: 3, joy: 10, detail: `scored ${score} in Feed the Sprout` });
    await write(() => api.score({ game: "feed", by: meId, score, at: Date.now() }));
  });
}
function startFeedPhone() {
  if (!state.pet) return;
  const pid = partnerId();
  const g = { kind: "feed", mode: "phone", names: [myLabel(), pid ? nameOf(pid) : "Player 2"], ids: [ME(), pid || "p2"], scores: [] };
  const seed = Math.floor(Math.random() * 2e9);
  openStage(g, GAME_TITLES.feed);
  const turn = (i) => {
    g.onKey = null;
    stageBody().replaceChildren(el("div", { class: "wait-box" },
      el("p", { class: "big", text: `${g.names[i]}'s turn` }),
      el("p", { class: "hint", text: i === 0 ? `Catch only what ${state.pet.name} wants, then pass the phone.` : `Same fruit, same order. Beat ${g.scores[0]} points!` }),
      el("button", { class: "btn primary", type: "button", text: "Ready!", onclick: () => runCatch(g, seed).then((s) => { if (g.ended) return; g.scores[i] = s; if (i === 0) turn(1); else feedPhoneEnd(g); }) })));
  };
  turn(0);
}
function feedPhoneEnd(g) {
  const [a, b] = g.scores, w = a > b ? 0 : b > a ? 1 : null;
  const coins = feedCoins(Math.max(a, b)), sc = `${Math.max(a, b)}–${Math.min(a, b)}`;
  gameReward({ coins, xp: w === null ? 2 : 4, joy: 12, logBy: w === null ? meId : g.ids[w],
    detail: w === null ? `tied at Feed the Sprout (${sc})` : `won Feed the Sprout ${sc}`,
    match: { game: "feed", winner: w === null ? null : g.ids[w], loser: w === null ? null : g.ids[1 - w], score: sc, mode: "phone" } })
    .then(() => write(async () => {
      await api.score({ game: "feed", by: meId, score: a, at: Date.now() });
      if (g.ids[1] !== "p2") await api.score({ game: "feed", by: g.ids[1], score: b, at: Date.now() });
    }));
  showFinal({ title: w === null ? "It's a tie!" : `${g.names[w]} wins!`, lines: [`${g.names[0]} ${a} – ${b} ${g.names[1]}`],
    reward: `+${coins} coins for your purse`, again: startFeedPhone });
  play("win"); petHop();
}
function feedLiveStart(g, seed) {
  if (g.started) return;
  g.started = true; g.myScore = 0;
  if (g.theirDone === undefined) g.theirDone = null;
  let lastSent = 0, queued = false;
  const send = () => { lastSent = Date.now(); emit("feed", { t: "score", m: g.m, s: g.myScore }); };
  runCatch(g, seed, (s) => {
    g.myScore = s;
    if (Date.now() - lastSent > 400) send();
    else if (!queued) { queued = true; later(g, () => { queued = false; send(); }, 450); }
  }, g.pname).then(async (s) => {
    if (g.ended) return;
    g.onKey = null;
    emit("feed", { t: "end", m: g.m, s });
    let theirs = g.theirDone;
    if (theirs === null) {
      showWait(`You scored ${s}! Waiting for ${g.pname}…`);
      const d = await waitMsg(g, (x) => x.t === "end", 8000);
      theirs = d ? int(d.s, -9999, 9999, 0) : null;
    }
    if (g.ended) return;
    const w = theirs === null ? null : s > theirs ? 0 : theirs > s ? 1 : null;
    const coins = feedCoins(Math.max(s, theirs === null ? s : theirs));
    const sc = theirs === null ? "" : `${Math.max(s, theirs)}–${Math.min(s, theirs)}`;
    showFinal({
      title: theirs === null ? `${s} points!` : w === 0 ? "You win!" : w === 1 ? `${g.pname} wins!` : "It's a tie!",
      lines: theirs === null ? [`We didn't hear back from ${g.pname}.`] : [`You ${s} – ${theirs} ${g.pname}`],
      reward: `+${coins} coins for your purse`,
    });
    if (w === 0) play("win");
    if (g.role === "host" || theirs === null) {
      await gameReward({ coins, xp: 4, joy: 12, logBy: w === 1 ? g.partnerBy : meId,
        detail: theirs === null ? `scored ${s} in Feed the Sprout` : w === null ? `tied at Feed the Sprout (${sc})` : `won Feed the Sprout ${sc}`,
        match: theirs === null ? null : { game: "feed", winner: w === null ? null : w === 0 ? meId : g.partnerBy, loser: w === null ? null : w === 0 ? g.partnerBy : meId, score: sc, mode: "live" } });
    }
    await write(() => api.score({ game: "feed", by: meId, score: s, at: Date.now() }));
  });
}
function feedMsg(g, d) {
  if (d.t === "start" && g.role === "guest") feedLiveStart(g, int(d.seed, 0, 2e9, 1));
  else if (d.t === "score") { if (g.oppHud) { g.oppHud.hidden = false; g.oppHud.textContent = `${g.pname}: ${int(d.s, -9999, 9999, 0)}`; } }
  else if (d.t === "end") g.theirDone = int(d.s, -9999, 9999, 0);
}

// ---------- Draw & Guess 🎨 ----------
function paintStrokes(cv, strokes, upTo = Infinity) {
  const ctx = cv.getContext("2d"), S = cv.width / 1000;
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const s of strokes) {
    const p = s.p;
    if (p.length < 3 || p[2] > upTo) continue;
    ctx.strokeStyle = INKS[s.c]; ctx.lineWidth = WIDTHS[s.w] * S;
    ctx.beginPath(); ctx.moveTo(p[0] * S, p[1] * S);
    if (p.length === 3) ctx.lineTo(p[0] * S + .01, p[1] * S);
    for (let i = 3; i < p.length; i += 3) { if (p[i + 2] > upTo) break; ctx.lineTo(p[i] * S, p[i + 1] * S); }
    ctx.stroke();
  }
}
const normWord = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z]/g, "");
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 1) return 2;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function guessOk(guess, word) {
  const a = normWord(guess), b = normWord(word);
  if (!a) return false;
  if (a === b || a === b + "s" || a === b + "es") return true;
  return b.length >= 5 && lev(a, b) <= 1;
}
const drawingsForMe = () => state.drawings.filter((d) => d.status === "open" && d.mode === "async" && (d.by || "local") !== ME());
function makePad() {
  const cv = el("canvas", { class: "paper", width: "800", height: "800", "aria-label": "Drawing paper" });
  const pad = { cv, strokes: [], cur: null, color: 0, width: 0, t0: performance.now(), on: true, total: 0 };
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [int((e.clientX - r.left) / r.width * 1000, 0, 1000, 0), int((e.clientY - r.top) / r.height * 1000, 0, 1000, 0)]; };
  const tnow = () => Math.round((performance.now() - pad.t0) / 10);
  cv.addEventListener("pointerdown", (e) => {
    if (!pad.on || pad.total > 9000) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    const [x, y] = pos(e);
    pad.cur = { c: pad.color, w: pad.width, p: [x, y, tnow()] };
    pad.strokes.push(pad.cur); pad.total += 3;
    paintStrokes(cv, pad.strokes);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!pad.cur || !pad.on) return;
    const [x, y] = pos(e), p = pad.cur.p;
    const px = p[p.length - 3], py = p[p.length - 2];
    if ((x - px) ** 2 + (y - py) ** 2 < 25 || pad.total > 9000) return;
    p.push(x, y, tnow()); pad.total += 3;
    const ctx = cv.getContext("2d"), S = cv.width / 1000;
    ctx.strokeStyle = INKS[pad.cur.c]; ctx.lineWidth = WIDTHS[pad.cur.w] * S; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(px * S, py * S); ctx.lineTo(x * S, y * S); ctx.stroke();
  });
  const up = () => { pad.cur = null; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  paintStrokes(cv, []);
  const tools = el("div", { class: "tools" });
  const renderTools = () => tools.replaceChildren(
    ...INKS.map((c, i) => { const b = el("button", { class: "pen", type: "button", "aria-label": `Colour ${i + 1}`, "aria-pressed": String(pad.color === i), onclick: () => { pad.color = i; renderTools(); } }); b.style.background = c; return b; }),
    el("button", { class: "tab", type: "button", text: pad.width ? "Thick pen" : "Thin pen", onclick: () => { pad.width = 1 - pad.width; renderTools(); } }),
    el("button", { class: "tab", type: "button", text: "Undo", onclick: () => { const s = pad.strokes.pop(); if (s) pad.total -= s.p.length; paintStrokes(cv, pad.strokes); } }),
    el("button", { class: "tab", type: "button", text: "Clear", onclick: () => { pad.strokes = []; pad.total = 0; paintStrokes(cv, []); } }));
  renderTools();
  pad.tools = tools;
  return pad;
}
function drawRound(g, word, { doneLabel, header }) {
  return new Promise((resolve) => {
    const pad = makePad();
    const timer = el("span", { class: "timer", text: `${DRAW_SECS}s` });
    let finished = false;
    const finish = (early) => { if (finished) return; finished = true; pad.on = false; pad.cur = null; resolve({ strokes: pad.strokes, early }); };
    stageBody().replaceChildren(el("div", { class: "drawwrap" },
      el("p", { class: "word" }, el("small", { text: header }), word), timer, pad.cv, pad.tools,
      el("button", { class: "btn primary", type: "button", text: doneLabel, onclick: () => finish(true) })));
    const end = performance.now() + DRAW_SECS * 1000;
    const iv = setInterval(() => {
      if (g.ended || finished) return clearInterval(iv);
      const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      timer.textContent = left + "s"; timer.classList.toggle("hurry", left <= 5);
      if (left <= 0) { clearInterval(iv); play("go"); finish(false); }
    }, 200);
    (g.intervals = g.intervals || []).push(iv);
  });
}
function pickWord(title, sub, onPick) {
  const show = () => {
    const words = shuffle(WORDS.slice()).slice(0, 3);
    stageBody().replaceChildren(el("div", { class: "wait-box" },
      el("p", { class: "big", text: title }), sub ? el("p", { class: "hint", text: sub }) : null,
      el("div", { class: "wordpick" }, ...words.map((w) => el("button", { class: "btn", type: "button", text: w, onclick: () => onPick(w) }))),
      el("button", { class: "linkbtn", type: "button", text: "Show me different words", onclick: show })));
  };
  show();
}
function startDrawAsync() {
  if (!state.pet) return;
  if (!db) return toast("Drawing for your partner needs two-phone couple mode, which isn't live yet. Try one phone instead.");
  const g = { kind: "draw", mode: "async" }, P = partnerName();
  openStage(g, GAME_TITLES.draw);
  pickWord("Pick something to draw", `You have ${DRAW_SECS} seconds. ${P} will watch it being drawn, stroke by stroke, and try to guess.`, async (word) => {
    const res = await drawRound(g, word, { doneLabel: "Send it now", header: "Draw:" });
    if (g.ended) return;
    if (!res.strokes.length) return showFinal({ title: "Nothing drawn!", lines: ["A quick doodle is fine. Try again?"], again: startDrawAsync });
    showWait("Sending…");
    const ok = await write(() => api.drawing({ word, by: meId, at: Date.now(), d: JSON.stringify(res.strokes), mode: "async", status: "open", right: null, guess: "", guessedBy: null }));
    if (g.ended) return;
    if (!ok) return showFinal({ title: "Couldn't send it", lines: ["Check your connection and try again."], again: startDrawAsync });
    play("happy");
    showFinal({ title: "Sent!", lines: [`${P} will find it in Games and watch it being drawn.`, "It's in your gallery too."], reward: "+3 coins for your purse",
      again: startDrawAsync, againText: "Draw another",
      extra: [el("button", { class: "btn", type: "button", text: `Nudge ${P}`, onclick: (e) => { e.currentTarget.disabled = true; sendNudge("play"); } })] });
    gameReward({ coins: 3, xp: 2, joy: 6, detail: "drew something for Draw & Guess. Can you guess it?" });
  });
}
function openGuess(id) {
  const d0 = state.drawings.find((x) => x.id === id);
  if (!d0 || d0.status !== "open") return toast("That drawing was already guessed.");
  const g = { kind: "draw", mode: "guess" };
  openStage(g, GAME_TITLES.draw);
  stageBody().replaceChildren(el("div", { class: "wait-box" },
    el("p", { class: "big", text: `${nameOf(d0.by)} drew something for you!` }),
    el("p", { class: "hint", text: `Watch it being drawn and type your guesses. You have ${DRAW_SECS} seconds.` }),
    el("button", { class: "btn primary", type: "button", text: "Start!", onclick: () => runGuess(g, d0) })));
}
function runGuess(g, d0) {
  const artist = nameOf(d0.by);
  const cv = el("canvas", { class: "paper view", width: "800", height: "800", "aria-label": `${artist}'s drawing` });
  const timer = el("span", { class: "timer", text: `${DRAW_SECS}s` });
  const wrong = el("div", { class: "guesses", "aria-live": "polite" });
  const input = el("input", { maxlength: "30", placeholder: "Type your guess", "aria-label": "Your guess", autocomplete: "off" });
  const form = el("form", { class: "inline-form", style: "width:min(100%,440px)" }, input, el("button", { class: "btn primary", type: "submit", text: "Guess" }));
  stageBody().replaceChildren(el("div", { class: "drawwrap" }, timer, cv, form, wrong));
  input.focus();
  const dur = Math.max(1, ...d0.strokes.map((s) => s.p[s.p.length - 1]));
  const speed = Math.max(1, dur / 2000);
  const t0 = performance.now(), end = t0 + DRAW_SECS * 1000;
  let done = false, last = "";
  const finish = async (right, left = 0) => {
    if (done) return;
    done = true;
    paintStrokes(cv, d0.strokes);
    const coins = right ? 8 + Math.ceil(left / 3) : 2;
    const ok = await write(() => api.drawingUpdate(d0.id, { status: "done", right, guess: right ? d0.word : str(last, 40), guessedBy: meId, guessedAt: Date.now() }));
    if (g.ended) return;
    stageBody().replaceChildren(el("div", { class: "drawwrap" }, cv, finalBox({
      title: right ? "You got it!" : "Time's up!",
      lines: [right ? `It was “${d0.word}”, with ${left} seconds to spare.` : `It was “${d0.word}”.`, "It's saved in your gallery."],
      reward: ok ? `+${coins} coins for your purse` : null,
      extra: [el("button", { class: "btn primary", type: "button", text: `Draw one for ${artist}`, onclick: () => { closeStage(); startDrawAsync(); } })],
    })));
    if (right) { play("win"); petHop(); } else play("yawn");
    if (ok) gameReward({ coins, xp: right ? 4 : 1, joy: right ? 12 : 4, detail: right ? `guessed a drawing of “${d0.word}” with ${left}s to spare` : `couldn't guess a drawing of “${d0.word}”` });
  };
  const frame = (now) => {
    if (g.ended || done) return;
    paintStrokes(cv, d0.strokes, ((now - t0) / 10) * speed);
    const left = Math.max(0, Math.ceil((end - now) / 1000));
    timer.textContent = left + "s"; timer.classList.toggle("hurry", left <= 5);
    if (now >= end) return finish(false);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value.trim().slice(0, 30);
    if (!v || done) return;
    input.value = ""; last = v;
    if (guessOk(v, d0.word)) finish(true, Math.max(0, Math.ceil((end - performance.now()) / 1000)));
    else { play("bad"); wrong.prepend(el("span", { text: v })); }
  });
}
function startDrawPhone(drawer = 0) {
  if (!state.pet) return;
  const pid = partnerId();
  const g = { kind: "draw", mode: "phone", names: [myLabel(), pid ? nameOf(pid) : "Player 2"] };
  const ids = [meId, pid || "p2"];
  openStage(g, GAME_TITLES.draw);
  const D = g.names[drawer], G = g.names[1 - drawer];
  pickWord(`${D} draws, ${G} guesses out loud`, `${G}, look away while ${D} picks a word!`, async (word) => {
    const res = await drawRound(g, word, { doneLabel: `${G} got it!`, header: `${D}, draw:` });
    if (g.ended) return;
    let right = res.early;
    if (!right) {
      right = await new Promise((resolve) => stageBody().replaceChildren(el("div", { class: "wait-box" },
        el("p", { class: "big", text: `Time's up! Did ${G} guess “${word}”?` }),
        el("div", { class: "row", style: "justify-content:center" },
          el("button", { class: "btn primary", type: "button", text: "Yes!", onclick: () => resolve(true) }),
          el("button", { class: "btn", type: "button", text: "No", onclick: () => resolve(false) })))));
      if (g.ended) return;
    }
    const coins = right ? 8 : 2;
    const cv = el("canvas", { class: "paper view", width: "800", height: "800", "aria-label": `Drawing of ${word}` });
    paintStrokes(cv, res.strokes);
    stageBody().replaceChildren(el("div", { class: "drawwrap" }, cv, finalBox({
      title: right ? "Nice drawing!" : "So close!",
      lines: [`It was “${word}”.`, res.strokes.length ? "Saved to your gallery." : null],
      reward: `+${coins} coins for your purse`,
      extra: [el("button", { class: "btn primary", type: "button", text: `Swap: ${G} draws`, onclick: () => { closeStage(); startDrawPhone(1 - drawer); } })],
    })));
    if (right) play("win");
    if (res.strokes.length) await write(() => api.drawing({ word, by: ids[drawer], at: Date.now(), d: JSON.stringify(res.strokes), mode: "phone", status: "done", right, guess: right ? word : "", guessedBy: ids[1 - drawer] }));
    gameReward({ coins, xp: right ? 3 : 1, joy: right ? 12 : 5, detail: `played Draw & Guess on one phone: “${word}” ${right ? "was guessed!" : "stumped everyone"}` });
  });
}
function drawingCaption(d) {
  if (d.status === "open") return `by ${nameOf(d.by)} · waiting for ${partnerName()} to guess`;
  return `by ${nameOf(d.by)} · ${d.right ? "✓ guessed" : "✗ not guessed"}${d.guessedBy ? ` by ${nameOf(d.guessedBy)}` : ""} · ${ago(d.at)}`;
}
function openReplay(d0) {
  const g = { kind: "draw", mode: "replay" };
  openStage(g, GAME_TITLES.draw);
  const cv = el("canvas", { class: "paper view", width: "800", height: "800", "aria-label": `Drawing of ${d0.word}` });
  const dur = Math.max(1, ...d0.strokes.map((s) => s.p[s.p.length - 1]));
  const speed = Math.max(1, dur / 1500);
  let run = 0;
  const replay = () => {
    const me = ++run, t0 = performance.now();
    const frame = (now) => {
      if (g.ended || me !== run) return;
      const t = ((now - t0) / 10) * speed;
      paintStrokes(cv, d0.strokes, t);
      if (t <= dur) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  stageBody().replaceChildren(el("div", { class: "drawwrap" },
    el("p", { class: "word" }, el("small", { text: `${nameOf(d0.by)} drew` }), `“${d0.word}”`), cv,
    el("p", { class: "hint", style: "text-align:center", text: drawingCaption(d0) }),
    el("div", { class: "row" }, el("button", { class: "btn", type: "button", text: "Replay", onclick: replay }), el("button", { class: "btn", type: "button", text: "Back to games", onclick: closeStage }))));
  replay();
}
const thumbs = new Map();
function thumb(d) {
  const k = d.id + ":" + d.d.length;
  let c = thumbs.get(k);
  if (!c) { c = el("canvas", { width: "240", height: "240", "aria-hidden": "true" }); paintStrokes(c, d.strokes); thumbs.set(k, c); }
  return c;
}
function galleryCard() {
  const list = state.drawings.slice(0, 12);
  return el("section", { class: "card" }, el("div", { class: "card-head" }, el("h2", { text: "Our gallery" })),
    list.length ? el("div", { class: "gallery" }, ...list.map((d) => {
      if (d.status === "open" && (d.by || "local") !== ME()) {
        return el("button", { class: "gitem", type: "button", onclick: () => openGuess(d.id) }, el("div", { class: "mystery", text: "?" }), el("b", { text: "Guess it!" }), el("small", { text: `by ${nameOf(d.by)} · ${ago(d.at)}` }));
      }
      return el("button", { class: "gitem", type: "button", "aria-label": `Replay drawing of ${d.word}`, onclick: () => openReplay(d) }, thumb(d), el("b", { text: d.word }), el("small", { text: drawingCaption(d) }));
    })) : el("p", { class: "empty", text: "Drawings from Draw & Guess will hang here." }));
}

// ---------- Rock Paper Scissors ✊ ----------
const pipsEl = () => el("div", { class: "pips", "aria-hidden": "true" }, el("i"), el("i"), el("i"));
const setPips = (p, n) => [...p.children].forEach((x, i) => x.classList.toggle("on", i < n));
const rpsWinner = (a, b) => (a === b ? null : BEATS[a] === b ? 0 : 1);
function throwRow(onPick) {
  const btns = Object.entries(RPS).map(([k, [h, label]]) => el("button", { class: "throw", type: "button", "aria-label": label, onclick: () => onPick(k) }, el("span", { class: "h", text: h }), el("span", { text: label })));
  return { row: el("div", { class: "rps-row" }, ...btns), btns };
}
function rpsPetReact(g, sad) {
  const kind = pick(["silly-flop", "silly-spin", "silly-sneeze"]);
  animPet(kind, kind === "silly-flop" ? 1600 : 1200);
  play(kind === "silly-sneeze" ? "pop" : "yawn");
  if (sad && g.petEl && state.pet) {
    const p = state.pet;
    g.petEl.innerHTML = petSvg(p, "sad", { noShadow: true });
    later(g, () => { g.petEl.innerHTML = petSvg(p, "happy", { noShadow: true }); }, 1500);
  }
}
function rpsBoard(g, leftName, rightName, msg, onPick) {
  g.petEl = el("div", { class: "rps-pet petanim", html: petSvg(state.pet, "happy", { noShadow: true }) });
  g.hands = [el("span", { class: "h", text: "✊" }), el("span", { class: "h", text: "✊" })];
  g.pips = [pipsEl(), pipsEl()];
  g.msg = el("p", { class: "rps-msg", "aria-live": "polite", text: msg });
  const side = (n, h, pp) => el("div", { class: "side" }, h, el("span", { text: n }), pp);
  const tr = throwRow(onPick);
  g.btns = tr.btns;
  stageBody().replaceChildren(g.petEl,
    el("div", { class: "face-off" }, side(leftName, g.hands[0], g.pips[0]), el("span", { class: "vs", text: "vs" }), side(rightName, g.hands[1], g.pips[1])),
    g.msg, tr.row);
}
const rpsLock = (g, on, chosen) => g.btns.forEach((b, i) => { b.disabled = on; b.setAttribute("aria-pressed", String(!!on && Object.keys(RPS)[i] === chosen)); });
async function rpsShoot(g, hands, a, b) {
  hands.forEach((h) => { h.textContent = "✊"; h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake"); });
  g.msg.textContent = "Rock… paper… scissors…"; play("flip");
  await sleep(950);
  if (g.ended) return undefined;
  hands.forEach((h) => h.classList.remove("shake"));
  hands[0].textContent = RPS[a][0]; hands[1].textContent = RPS[b][0];
  play("pop");
  return rpsWinner(a, b);
}
function startRpsPet() {
  if (!state.pet) return;
  const g = { kind: "rps", mode: "pet", score: [0, 0], busy: false };
  openStage(g, GAME_TITLES.rps);
  rpsBoard(g, "You", state.pet.name, `Best of 5 against ${state.pet.name}. First to 3 wins!`, (k) => rpsPetThrow(g, k));
}
async function rpsPetThrow(g, k) {
  if (g.busy || g.ended) return;
  g.busy = true; rpsLock(g, true, k);
  const pk = pick(Object.keys(RPS)), name = state.pet.name;
  const w = await rpsShoot(g, g.hands, k, pk);
  if (w === undefined) return;
  if (w === null) g.msg.textContent = `Tie! ${name}: “Great minds think alike!”`;
  else {
    g.score[w]++; setPips(g.pips[w], g.score[w]);
    if (w === 0) { rpsPetReact(g, true); g.msg.textContent = `You win the round! ${name}: “${pick(RPS_LOSE[pk])}”`; }
    else { animPet("silly-dance", 1400); play("happy"); g.msg.textContent = `${name} wins the round! “${pick(RPS_WIN)}”`; }
  }
  await sleep(1600);
  if (g.ended) return;
  if (Math.max(...g.score) >= 3) {
    const won = g.score[0] >= 3, sc = `${g.score[0]}–${g.score[1]}`;
    showFinal({ title: won ? `You beat ${name}!` : `${name} wins!`, lines: [won ? `${name} is pretending not to be upset.` : `${name} is doing a victory lap.`, `You ${sc} ${name}`], reward: `+${won ? 6 : 2} coins for your purse`, again: startRpsPet });
    if (won) rpsPetReact(g, false); else { animPet("silly-dance", 1400); play("happy"); }
    gameReward({ coins: won ? 6 : 2, xp: 2, joy: won ? 8 : 15, detail: won ? `beat ${name} at Rock Paper Scissors ${sc}` : `lost to ${name} at Rock Paper Scissors ${sc}` });
    return;
  }
  g.busy = false; rpsLock(g, false);
}
function startRpsPhone() {
  if (!state.pet) return;
  const pid = partnerId();
  const g = { kind: "rps", mode: "phone", names: [myLabel(), pid ? nameOf(pid) : "Player 2"], ids: [ME(), pid || "p2"], score: [0, 0], picks: [null, null], busy: false };
  openStage(g, GAME_TITLES.rps);
  g.petEl = el("div", { class: "rps-pet petanim", style: "width:84px;height:76px", html: petSvg(state.pet, "happy", { noShadow: true }) });
  g.msg = el("p", { class: "rps-msg", "aria-live": "polite", text: "Both pick secretly. First to 3 wins!" });
  const zone = (i, cls) => {
    const z = { hand: el("span", { class: "sym" }), status: el("span", { class: "zm locked" }), pips: pipsEl() };
    const tr = throwRow((k) => {
      if (g.busy || g.picks[i]) return;
      g.picks[i] = k; play("flip");
      tr.row.hidden = true; z.status.textContent = "Locked in ✓";
      if (g.picks[0] && g.picks[1]) rpsPhoneShoot(g);
    });
    z.row = tr.row;
    z.el = el("div", { class: `zone ${cls}` }, el("span", { class: "zn", text: g.names[i] }), z.pips, z.hand, z.status, tr.row);
    return z;
  };
  g.z = [zone(0, "p1"), zone(1, "p2 top")];
  stageBody().replaceChildren(el("div", { class: "duel rps" }, g.z[1].el, el("div", { class: "mid" }, g.petEl, g.msg), g.z[0].el));
  rpsPhoneRound(g);
}
function rpsPhoneRound(g) {
  g.picks = [null, null]; g.busy = false;
  g.z.forEach((z) => { z.row.hidden = false; z.hand.textContent = ""; z.status.textContent = "Pick one!"; z.el.classList.remove("won"); });
}
async function rpsPhoneShoot(g) {
  g.busy = true;
  g.z.forEach((z) => { z.status.textContent = ""; });
  const [a, b] = g.picks;
  const w = await rpsShoot(g, g.z.map((z) => z.hand), a, b);
  if (w === undefined) return;
  if (w === null) g.msg.textContent = `Tie! ${state.pet.name}: “Again!”`;
  else {
    g.score[w]++; setPips(g.z[w].pips, g.score[w]); g.z[w].el.classList.add("won");
    rpsPetReact(g, false);
    g.msg.textContent = `${g.names[w]} wins the round! ${state.pet.name}: “${pick(RPS_LOSE[g.picks[1 - w]])}”`;
  }
  await sleep(2000);
  if (g.ended) return;
  if (Math.max(...g.score) >= 3) return rpsMatchEnd(g);
  rpsPhoneRound(g);
}
function rpsLiveSetup(g) {
  g.score = [0, 0]; g.n = 1; g.picks = {}; g.revealing = false;
  g.names = ["You", g.pname]; g.ids = [meId, g.partnerBy];
  rpsBoard(g, "You", g.pname, `Best of 5 against ${g.pname}. Pick secretly!`, (k) => rpsLivePick(g, k));
}
function rpsLivePick(g, k) {
  const r = (g.picks[g.n] = g.picks[g.n] || {});
  if (r.me || g.revealing || g.ended) return;
  r.me = k; rpsLock(g, true, k); play("flip");
  emit("rps", { t: "pick", m: g.m, n: g.n, v: k });
  g.msg.textContent = r.them ? "Both picked!" : `Waiting for ${g.pname}…`;
  rpsLiveReveal(g);
}
function rpsMsg(g, d) {
  if (d.t !== "pick" || !RPS[d.v] || !g.picks) return;
  const n = int(d.n, 1, 999, 1);
  const r = (g.picks[n] = g.picks[n] || {});
  if (r.them) return;
  r.them = d.v;
  if (n === g.n && !r.me && !g.revealing) g.msg.textContent = `${g.pname} has picked! Your turn.`;
  rpsLiveReveal(g);
}
async function rpsLiveReveal(g) {
  const r = g.picks[g.n];
  if (!r || !r.me || !r.them || g.revealing || g.ended) return;
  g.revealing = true;
  const w = await rpsShoot(g, g.hands, r.me, r.them);
  if (w === undefined) return;
  if (w === null) g.msg.textContent = `Tie! ${state.pet.name}: “Again!”`;
  else {
    g.score[w]++; setPips(g.pips[w], g.score[w]);
    rpsPetReact(g, false);
    g.msg.textContent = `${w === 0 ? "You win" : `${g.pname} wins`} the round! ${state.pet.name}: “${pick(RPS_LOSE[w === 0 ? r.them : r.me])}”`;
  }
  await sleep(1800);
  if (g.ended) return;
  if (Math.max(...g.score) >= 3) return rpsMatchEnd(g);
  g.n++; g.revealing = false; rpsLock(g, false);
  const nx = g.picks[g.n];
  g.msg.textContent = nx && nx.them ? `${g.pname} has picked! Your turn.` : `Round ${g.n}: pick one!`;
}
function rpsMatchEnd(g) {
  const s = g.score, w = s[0] > s[1] ? 0 : 1;
  const sc = `${Math.max(...s)}–${Math.min(...s)}`;
  const loser = g.names[1 - w];
  showFinal({ title: g.names[w] === "You" ? "You win!" : `${g.names[w]} wins!`,
    lines: [`${g.names[0]} ${s[0]} – ${s[1]} ${g.names[1]}`, `${state.pet.name} fainted dramatically on behalf of ${loser === "You" ? "you" : loser}.`, "This counts toward this week's tournament."],
    reward: "+10 coins for your purse", again: g.mode === "phone" ? startRpsPhone : null });
  play("win"); animPet("silly-flop", 1600);
  if (g.mode === "phone" || g.role === "host") {
    gameReward({ coins: 10, xp: 4, joy: 12, logBy: g.ids[w], detail: `won Rock Paper Scissors ${sc}`,
      match: { game: "rps", winner: g.ids[w], loser: g.ids[1 - w], score: sc, mode: g.mode } });
  }
}
function rpsTally(from, to) {
  let mine = 0, theirs = 0;
  for (const m of state.matches) if (m.game === "rps" && m.winner && m.at >= from && m.at < to) { if (m.winner === ME()) mine++; else theirs++; }
  return [mine, theirs];
}
async function claimTrophy(week) {
  const p = state.pet; if (!p || state.busy) return;
  state.busy = true;
  const ok = await write(async () => {
    await api.claim(week);
    await api.savePet({ ...p, coins: p.coins + 25 });
    await api.log({ action: "gift", detail: "won last week's Rock Paper Scissors tournament 🏆 (+25 coins)", by: meId, at: Date.now() });
  });
  state.busy = false;
  if (ok) { play("gift"); toast("Champion! +25 coins."); render(); }
}

// ================= Rendering =================
function renderHeader() {
  const p = state.pet;
  $("#petName").textContent = p ? p.name : (state.petResolved ? "A new egg" : "Your sprout");
  const sub = $("#petSub");
  sub.replaceChildren();
  if (p) {
    const days = Math.floor((Date.now() - p.born) / 864e5);
    const st = stageOf(p.xp);
    const next = STAGES[st + 1] && Math.ceil(STAGES[st + 1][0] - p.xp);
    const nextTxt = st === 0 ? `${next} care to sprout` : st === 1 ? `${next} care until they grow up` : st === 2 && !p.path ? "time to choose a path!" : st === 2 ? `${next} care to full form` : "fully grown";
    sub.append(el("span", { class: "pill", text: stageName(p) }), el("span", { text: days === 0 ? "born today" : days === 1 ? "1 day old" : `${days} days old` }), el("span", { class: "goal", text: nextTxt }));
    if (p.favKnown) { const f = SNACKS.find((s) => s.id === p.fav); sub.append(el("span", { class: "pill fav", text: `Loves ${f.e} ${f.label.toLowerCase()}` })); }
    const cp = $("#coinPill"); cp.hidden = false; cp.innerHTML = COIN; cp.append(String(p.coins)); cp.title = "Coins in your shared purse";
  } else {
    sub.textContent = state.petResolved ? "Waiting for a name" : "Hatching…";
    $("#coinPill").hidden = true;
  }
}

function renderNeeds() {
  const p = state.pet;
  $("#needsCard").hidden = !p;
  $("#adoptCard").hidden = !!p || !state.petResolved;
  $("#tabbar").hidden = !p;
  if (!p) return;
  const cur = current(p);
  $("#needs").replaceChildren(...NEEDS.map(([k, label, v]) => {
    const val = Math.round(cur[k]);
    const bar = el("i"); bar.style.width = val + "%";
    const n = el("div", { class: "need" + (val < 25 ? " low" : "") },
      el("div", { class: "need-top" }, el("span", { text: label }), el("span", { text: val + "%" })),
      el("div", { class: "bar", role: "meter", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(val), "aria-label": label }, bar));
    n.style.setProperty("--c", `var(${v})`);
    return n;
  }));
  renderActs();
}

function renderActs() {
  const p = state.pet; if (!p) return;
  const ro = state.mode === "readonly", asleep = p.asleep;
  const defs = [
    ["feed", "Feed", "snacks & treats", "--food"],
    ["play", "Play", "bubble pop", "--joy"],
    ["bath", "Bath", "bubbly", "--clean"],
    ["cuddle", "Cuddle", "squishy hug", "--joy"],
    asleep ? ["wake", "Wake", "rise & shine", "--energy"] : ["nap", "Nap", "sweet dreams", "--energy"],
  ];
  $("#acts").replaceChildren(...defs.map(([k, label, sub, v]) => {
    const b = el("button", { class: "act", type: "button", html: ICONS[k], onclick: () => care(k) },
      el("span", { text: label }), el("small", { text: asleep && k !== "wake" ? "sleeping" : sub }));
    if (k === "feed") b.setAttribute("aria-expanded", String(state.tray));
    b.style.setProperty("--c", `var(${v})`);
    b.disabled = ro || state.busy || state.playing || (asleep && k !== "wake");
    return b;
  }));
  const tray = $("#tray");
  tray.hidden = !state.tray || asleep;
  if (tray.hidden) return;
  const treats = TREATS.filter((t) => (p.pantry[t.id] || 0) > 0);
  tray.replaceChildren(
    el("p", { text: p.favKnown ? `Snacks are free. ${p.name} has a favourite, and you know which one.` : `Snacks are free. ${p.name} has a secret favourite. Can you find it?` }),
    el("div", { class: "row" }, ...SNACKS.map((s) => el("button", { class: "snack", type: "button", "aria-label": `Feed ${s.label}`, onclick: () => feed(s) },
      el("span", { class: "e", text: s.e }), el("span", { text: s.label }),
      p.favKnown && s.id === p.fav ? el("span", { class: "favh", text: "♥" }) : null))),
    treats.length
      ? el("div", { class: "row" }, ...treats.map((t) => el("button", { class: "snack", type: "button", "aria-label": `Feed ${t.label} (${p.pantry[t.id]} left)`, onclick: () => feedTreat(t) },
          el("span", { class: "e", text: t.e }), el("span", { text: t.label }), el("span", { class: "cnt", text: "×" + p.pantry[t.id] }))))
      : el("p", {}, "No special treats yet. ", el("button", { class: "linkbtn", type: "button", text: "Buy some in the shop", onclick: () => { state.shopTab = "treats"; setView("shop"); } })));
}

function renderShop() {
  const p = state.pet; if (!p) return;
  $("#shopPet").innerHTML = petSvg(p, "happy", { noShadow: false }, "-130 -210 260 225");
  const purse = $("#purse"); purse.innerHTML = COIN; purse.append(String(p.coins));
  document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === state.shopTab)));
  const ro = state.mode === "readonly";
  const buyBtn = (cost, label, onclick, disabled) => {
    const b = el("button", { type: "button", "aria-label": label, onclick });
    b.innerHTML = COIN; b.append(String(cost)); b.disabled = disabled; return b;
  };
  const shop = $("#shop");
  if (state.shopTab === "wear") {
    const st = streak();
    shop.replaceChildren(...SLOTS.map(([slot, label]) => el("div", { class: "shop-sec" }, el("h3", { text: label }),
      el("div", { class: "shop" }, ...Object.entries(WEAR).filter(([, it]) => it.slot === slot).map(([id, it]) => {
        const owned = p.owned.includes(id), on = p[slot] === id;
        const pv = el("div", { class: "pv", html: petSvg({ ...p, path: null, xp: 50 }, "happy", { noShadow: true, hat: slot === "hat" ? id : null, face: slot === "face" ? id : null, neck: slot === "neck" ? id : null }, slot === "neck" ? "-95 -150 190 160" : "-95 -195 190 165") });
        let btn;
        if (owned) btn = el("button", { type: "button", class: on ? "ghost" : "", text: on ? "Take off" : "Wear", onclick: () => toggleWear(id) });
        else if (it.streak) btn = el("button", { type: "button", text: st >= it.streak ? "Unlock" : `${it.streak}-day streak`, onclick: () => buyWear(id) });
        else btn = buyBtn(it.cost, `Buy ${it.name} for ${it.cost} coins`, () => buyWear(id), false);
        btn.disabled = ro || state.busy || (!owned && (it.streak ? st < it.streak : p.coins < it.cost));
        return el("div", { class: "item" + (on ? " on" : "") }, pv, el("b", { text: it.name }), btn);
      })))));
  } else if (state.shopTab === "treats") {
    shop.replaceChildren(el("p", { class: "hint", text: "Treats go into the snack tray. They give bigger boosts than everyday snacks." }),
      el("div", { class: "shop" }, ...TREATS.map((t) => {
        const parts = [t.food && `+${t.food} tummy`, t.joy && `+${t.joy} happy`, t.energy && `+${t.energy} energy`, t.xp >= 5 && `+${t.xp} XP`].filter(Boolean).join(", ");
        const have = p.pantry[t.id] || 0;
        return el("div", { class: "item" }, el("div", { class: "pv" }, el("span", { class: "e", text: t.e })), el("b", { text: t.label }), el("small", { text: parts + (have ? ` · ${have} in tray` : "") }),
          buyBtn(t.cost, `Buy ${t.label} for ${t.cost} coins`, () => buyTreat(t), ro || state.busy || p.coins < t.cost));
      })));
  } else {
    shop.replaceChildren(el("div", { class: "shop" }, ...DECOR_ORDER.map((id) => {
      const it = DECOR[id], owned = p.owned.includes(id), on = p.decor.includes(id);
      const pv = el("div", { class: "pv", html: `<svg viewBox="${it.box}" aria-hidden="true">${it.svg(false)}</svg>` });
      const btn = owned
        ? el("button", { type: "button", class: on ? "ghost" : "", text: on ? "Put away" : "Place", onclick: () => toggleDecor(id) })
        : buyBtn(it.cost, `Buy ${it.name} for ${it.cost} coins`, () => buyDecor(id), false);
      btn.disabled = ro || state.busy || (!owned && p.coins < it.cost);
      return el("div", { class: "item" + (on ? " on" : "") }, pv, el("b", { text: it.name }), btn);
    })));
  }
}
document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { state.shopTab = b.dataset.tab; renderShop(); }));

function renderSide() {
  const ro = state.mode === "readonly";
  const n = streak();
  $("#streakNum").textContent = String(n);
  const keepers = new Set([...state.days.values()].map((d) => d.by || "local"));
  keepers.add(ME());
  const pid = partnerId();
  if (pid) keepers.add(pid);
  const today = dayCarers(dayKey());
  const onlineUid = peerUid(partnerOnline());
  const kEls = [...keepers].sort((a, b) => (a === ME() ? -1 : b === ME() ? 1 : 0)).map((id) => {
    const done = today.has(id);
    const k = el("span", { class: "keeper" });
    const av = safeAvatar(prof[id]);
    if (av) k.append(el("img", { src: av, alt: "" })); else k.classList.add("solo");
    k.append(el("span", { text: nameOf(id) }), el("span", { class: done ? "chk" : "no", text: done ? "✓ today" : "not yet today" }));
    if (id !== ME() && id === onlineUid) k.append(el("span", { class: "live-dot", title: "Here right now" }));
    return k;
  });
  if (keepers.size < 2) kEls.push(el("span", { class: "keeper solo" }, el("span", { class: "no", text: db ? "Your partner hasn't visited yet" : "Take turns caring on this phone" })));
  $("#keepers").replaceChildren(...kEls);
  $("#streakHint").textContent = giftReady() ? "You both showed up today. There's a present in the room!" : bothToday() ? "You both showed up today. Your sprout noticed." : "A day counts when you both look after your sprout. Both of you on the same day unlocks a gift.";

  const days = [];
  const fmt = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const c = dayCarers(dayKey(d)).size;
    const style = c >= 2 ? "fill:var(--joy)" : c === 1 ? "fill:none;stroke:var(--joy);stroke-width:2.2" : "fill:var(--heart-off)";
    days.push(el("div", { class: i === 0 ? "today" : "", title: c >= 2 ? "Both of you" : c === 1 ? "One of you" : "Nobody" },
      el("span", { html: heartSvg(style) }), el("span", { text: i === 0 ? "Today" : fmt.format(d) })));
  }
  $("#week").replaceChildren(...days);

  const canN = !!db && !!state.pet && !ro;
  $("#nudgeHint").textContent = !db ? "Nudges need two-phone couple mode, which isn't live yet." : `Ask ${partnerName()} to check on ${state.pet ? state.pet.name : "your sprout"}. They'll see it the next time they open this page, or right away if it's open.`;
  $("#nudges").replaceChildren(...Object.entries(NUDGES).map(([k, [t]]) => { const b = el("button", { class: "nudge", type: "button", text: `“${t}”`, onclick: () => sendNudge(k) }); b.disabled = !canN; return b; }));

  $("#log").replaceChildren(...state.log.slice(0, 15).map((l) => {
    const pip = el("span", { class: "pip" });
    pip.style.setProperty("--c", `var(${LOG_COLOR[l.action] || "--muted"})`);
    return el("li", {}, pip, el("span", { class: "what", text: `${nameOf(l.by)} ${l.detail}` }), el("span", { class: "when", text: ago(l.at) }));
  }));
  $("#logEmpty").hidden = state.log.length > 0;
}

function renderUs() {
  const p = state.pet, ro = state.mode === "readonly";
  const pid = partnerId();
  const realName = pid && prof[pid] && prof[pid].name;
  const inp = $("#nickInput"), btn = $("#nickBtn");
  const can = !!db && !!pid && !ro;
  $("#nickHint").textContent = !db ? "Nicknames need two-phone couple mode, which isn't live yet." : !pid ? "Once your partner opens Sprout Together, you can pick a nickname for them here." : `Pick a nickname for ${realName || "your partner"}. You'll both see it everywhere in Sprout Together.`;
  inp.disabled = !can; btn.disabled = !can;
  if (document.activeElement !== inp) inp.value = pid ? nickOf(pid) : "";
  const myNick = nickOf(meId), mine = $("#nickMine");
  mine.hidden = !pid;
  if (pid) mine.textContent = myNick ? `${realName || "Your partner"} calls you “${myNick}”.` : `${realName || "Your partner"} hasn't picked a nickname for you yet.`;

  const ns = $("#noteShow");
  ns.hidden = !state.note;
  if (state.note) ns.replaceChildren(`“${state.note.text}”`, el("small", { text: `${nameOf(state.note.by)} · ${ago(state.note.at)}` }));
  $("#noteText").disabled = ro || !p;
  $("#noteBtn").disabled = ro || !p;

  $("#settingsCard").hidden = !p || ro;
  const ps = $("#pathSetting");
  if (p) {
    const st = stageOf(p.xp);
    ps.replaceChildren(el("h3", { text: "Growth path" }), el("p", { class: "hint", text: p.path ? `${p.name} is growing into a ${PATHS[p.path].grown.toLowerCase()}. You can switch for 30 coins.` : st >= 2 ? `${p.name} is ready to choose. Pick a path on the Home tab.` : `At 120 care you'll choose what ${p.name} grows into.` }),
      p.path ? (() => { const b = el("button", { class: "btn small", type: "button", text: "Change growth path", onclick: () => { state.repicking = true; state.choosing = null; setView("home"); renderEvolve(); $("#evolveCard").scrollIntoView({ behavior: "smooth", block: "start" }); } }); b.disabled = ro; b.style.justifySelf = "start"; return b; })() : null);
  }
}

function renderGamesHub() {
  const hub = $("#gamesHub");
  const badge = $("#gamesBadge");
  const qs = quizStatus();
  const quizNeedsMe = qs.phase === "answer" || qs.phase === "judge";
  badge.hidden = !quizNeedsMe && !state.invite && !drawingsForMe().length;
  badge.textContent = "!";
  if (state.game) { hub.hidden = true; return; }
  hub.hidden = false;
  if (!state.pet) { hub.replaceChildren(); return; }
  const online = partnerOnline();
  const P = online ? (peerUid(online) ? nameOf(peerUid(online)) : "Your partner") : partnerName();
  const ro = state.mode === "readonly";

  // Score
  const pid = partnerId();
  const mineW = state.matches.filter((m) => m.winner && m.winner === ME()).length;
  const theirW = state.matches.filter((m) => m.winner && m.winner !== ME()).length;
  const recent = state.matches.slice(0, 4).map((m) => el("li", {},
    el("span", { class: "pip", style: "--c:var(--gold)" }),
    el("span", { class: "what", text: m.winner ? `${nameOf(m.winner)} won ${GAME_SHORT[m.game] || "a game"} ${m.score}` : `${GAME_SHORT[m.game] || "A game"} ended in a tie (${m.score})` }),
    el("span", { class: "when", text: ago(m.at) })));
  const status = el("p", { class: "status-line" },
    online ? el("span", { class: "live-dot" }) : null,
    online ? `${cap(P)} is here right now. Play live on your own phones!` : (room ? `${cap(P)} isn't here right now. Play together on one phone, or nudge them.` : "Play together on one phone."));
  const scoreCard = el("section", { class: "card" },
    el("div", { class: "card-head" }, el("h2", { text: "Play together" }),
      !online && db ? el("button", { class: "btn small", type: "button", text: `Nudge ${P} to play`, onclick: () => sendNudge("play"), disabled: ro ? "" : null }) : null),
    status,
    el("div", { class: "scoreline" },
      el("div", { class: "who" }, el("span", { class: "big", text: String(mineW) }), el("span", { text: "You" })),
      el("span", { class: "vs", text: "wins" }),
      el("div", { class: "who" }, el("span", { class: "big", text: String(theirW) }), el("span", { text: pid ? nameOf(pid) : "Partner" }))),
    recent.length ? el("ul", { class: "log" }, ...recent) : el("p", { class: "empty", text: "No games yet. Every game makes your sprout happier and fills your coin purse." }));

  const liveBtn = (kind, label) => {
    const b = el("button", { class: online && room ? "btn primary" : "btn", type: "button", text: label, onclick: () => challenge(kind) });
    b.disabled = !online || !room;
    if (!online) b.title = `${P} needs to have Sprout Together open`;
    return b;
  };
  // Each game is a small tile; tapping it opens how-to-play and the ways to play.
  const TILE_REWARD = { fast: "+12 coins", mem: "Up to 50 coins", quiz: "5 coins a guess", feed: "Up to 30 coins", draw: "Up to 18 coins", rps: "+10 coins a match" };
  const card = (kind, desc, reward, btns, extra, chip) => {
    const r = el("p", { class: "reward" }); r.innerHTML = COIN; r.append(reward);
    const d = el("details", { class: "card game-card", "data-kind": kind });
    d.append(
      el("summary", {}, el("span", { class: "gemoji", "aria-hidden": "true", text: GAME_TITLES[kind].split(" ").pop() }),
        el("span", { class: "gname" }, el("span", { class: "gt", text: GAME_SHORT[kind] }), el("span", { class: "gchip" + (chip && chip.hot ? " hot" : ""), text: chip ? chip.text : TILE_REWARD[kind] }))),
      el("div", { class: "gbody" }, el("p", { class: "howto", text: "How to play" }), el("p", { class: "hint", text: desc }), r, extra || null, el("p", { class: "howto", text: "Pick a way to play" }), el("div", { class: "btns" }, ...btns)));
    if (state.openGame === kind) d.open = true;
    d.addEventListener("toggle", () => {
      if (!d.isConnected) return;
      if (d.open) {
        const was = state.openGame === kind;
        state.openGame = kind;
        hub.querySelectorAll("details.game-card[open]").forEach((x) => { if (x !== d) x.open = false; });
        if (!was) requestAnimationFrame(() => d.scrollIntoView({ block: "nearest", behavior: "smooth" }));
      } else if (state.openGame === kind) state.openGame = null;
    });
    return d;
  };
  const pet = state.pet.name, PN = pid ? nameOf(pid) : "Partner";
  const fast = card("fast", `A symbol pops up and you both race to tap it. 3 rounds. The winner earns ${state.pet.name} XP.`, "+12 coins · winner gives +6 XP", [
    liveBtn("fast", online ? `Challenge ${P} live` : "Live · partner offline"),
    el("button", { class: "btn", type: "button", text: "Play on one phone", onclick: startFastPhone })]);
  const mem = card("mem", `Find all 8 pairs together, taking turns. You have ${MEM_MOVES} moves. Faster means more coins.`, "Up to 50 coins", [
    liveBtn("mem", online ? `Play live with ${P}` : "Live · partner offline"),
    el("button", { class: "btn", type: "button", text: "Play on one phone", onclick: startMemPhone })]);
  let quizText, quizBtn;
  const QP = quizPartnerName(qs);
  if (!db) { quizText = "Each of you answers on your own phone, so this needs two-phone couple mode, which isn't live yet."; quizBtn = el("button", { class: "btn", type: "button", text: "Unavailable here", disabled: "" }); }
  else if (qs.phase === "none" || (qs.phase === "done")) { quizText = qs.phase === "done" ? "Last round is done. Ready for new questions?" : "Answer 5 questions about yourselves and guess each other's answers."; quizBtn = el("button", { class: "btn primary", type: "button", text: qs.phase === "done" ? "See last results" : "Start a round", onclick: qs.phase === "done" ? openQuiz : quizStart }); }
  else if (qs.phase === "answer") { quizText = "A round is waiting for your answers."; quizBtn = el("button", { class: "btn primary", type: "button", text: "Answer now", onclick: openQuiz }); }
  else if (qs.phase === "waitAnswer") { quizText = `Waiting for ${QP} to answer.`; quizBtn = el("button", { class: "btn", type: "button", text: "Open round", onclick: openQuiz }); }
  else if (qs.phase === "judge") { quizText = "Answers are in! Time to compare and score."; quizBtn = el("button", { class: "btn primary", type: "button", text: "Compare answers", onclick: openQuiz }); }
  else { quizText = `Waiting for ${QP} to score your guesses.`; quizBtn = el("button", { class: "btn", type: "button", text: "Open round", onclick: openQuiz }); }
  if (ro && quizBtn) quizBtn.disabled = true;
  const quiz = card("quiz", quizText, "5 coins per right guess", [quizBtn], null, quizNeedsMe ? { text: "Your turn!", hot: true } : qs.phase === "waitAnswer" || qs.phase === "waitJudge" ? { text: `Waiting for ${QP}` } : null);

  const myBest = bestScore(ME()), theirBest = pid ? bestScore(pid) : 0;
  const feed = card("feed", `Fruit rains from the sky. Catch only what ${pet} wants; the wrong fruit costs points. Pure reflexes.`, "Up to 30 coins", [
    el("button", { class: "btn primary", type: "button", text: "Play", onclick: startFeedSolo }),
    liveBtn("feed", online ? `Race ${P} live` : "Live · partner offline"),
    el("button", { class: "btn", type: "button", text: "Pass the phone", onclick: startFeedPhone })],
    myBest || theirBest ? el("p", { class: "trophy", text: `Best scores · You ${myBest}${pid ? ` · ${PN} ${theirBest}` : ""}` }) : null,
    myBest ? { text: `Your best: ${myBest}` } : null);

  const forMe = drawingsForMe();
  const drawBtns = [];
  if (forMe.length) { const d = forMe[forMe.length - 1]; drawBtns.push(el("button", { class: "btn primary", type: "button", text: `Guess ${nameOf(d.by)}'s drawing`, onclick: () => openGuess(d.id) })); }
  const dB = el("button", { class: forMe.length ? "btn" : "btn primary", type: "button", text: `Draw for ${partnerName()}`, onclick: startDrawAsync });
  if (!db || ro) dB.disabled = true;
  drawBtns.push(dB, el("button", { class: "btn", type: "button", text: "Play on one phone", onclick: () => startDrawPhone(0) }));
  const draw = card("draw", `One draws, the other guesses. ${DRAW_SECS} seconds per drawing, random words, and every drawing goes into your gallery.`, "Up to 18 coins per drawing", drawBtns,
    forMe.length ? el("p", { class: "trophy", text: `🎨 ${forMe.length === 1 ? "A drawing is" : `${forMe.length} drawings are`} waiting for you to guess!` }) : null,
    forMe.length ? { text: forMe.length === 1 ? "1 to guess!" : `${forMe.length} to guess!`, hot: true } : null);

  const ws = weekStart(), WK = 7 * 864e5;
  const [tw0, tw1] = rpsTally(ws, ws + WK), [lw0, lw1] = rpsTally(ws - WK, ws);
  const lastKey = weekKey(new Date(ws - 3 * 864e5));
  const daysLeft = Math.max(1, Math.ceil((ws + WK - Date.now()) / 864e5));
  const tour = el("div", { class: "trophy" }, el("span", { text: `🏆 This week's tournament: You ${tw0} · ${PN} ${tw1} · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left` }));
  if (lw0 !== lw1) {
    const champMe = lw0 > lw1;
    tour.append(el("span", { class: "hint", text: `Last week's champion: ${champMe ? "you" : PN} (${Math.max(lw0, lw1)}–${Math.min(lw0, lw1)})` }));
    if (champMe && !state.claims.has(lastKey)) { const cb = el("button", { class: "btn small primary", type: "button", text: "Claim 25 coins", onclick: () => claimTrophy(lastKey) }); cb.disabled = ro; tour.append(cb); }
  }
  const rps = card("rps", `Best of 5. Match wins count toward a weekly tournament, and ${pet} reacts very dramatically to every loss.`, "+10 coins per match", [
    liveBtn("rps", online ? `Challenge ${P} live` : "Live · partner offline"),
    el("button", { class: "btn", type: "button", text: "Play on one phone", onclick: startRpsPhone }),
    el("button", { class: "btn", type: "button", text: `Practice vs ${pet}`, onclick: startRpsPet })], tour,
    lw0 > lw1 && !state.claims.has(lastKey) ? { text: "Prize to claim!", hot: true } : tw0 + tw1 ? { text: `This week ${tw0}–${tw1}` } : null);
  hub.replaceChildren(scoreCard, el("div", { class: "games" }, fast, mem, quiz, feed, draw, rps), galleryCard());
}

function ago(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + "m ago";
  const h = Math.floor(m / 60);
  if (h < 24) return h + "h ago";
  const d = Math.floor(h / 24);
  return d === 1 ? "yesterday" : d + "d ago";
}
function swatches(container, getSel, setSel) {
  container.replaceChildren(...Object.entries(COLORS).map(([k, [fill, , label]]) => {
    const b = el("button", { class: "swatch", type: "button", "aria-label": label, "aria-pressed": String(getSel() === k), onclick: () => { setSel(k); swatches(container, getSel, setSel); } });
    b.style.background = fill;
    return b;
  }));
}

// ---------- Views ----------
const VIEWS = ["home", "games", "shop", "us"];
function setView(v) {
  if (!VIEWS.includes(v) || !state.pet) v = "home";
  state.view = v;
  for (const x of VIEWS) $("#view-" + x).hidden = x !== v;
  if (v === "shop") renderShop();
  document.querySelectorAll("#tabbar [data-view]").forEach((b) => { if (b.dataset.view === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  const want = v === "home" ? "" : "#" + v;
  if (location.hash !== want && !(want === "" && location.hash === "#home")) {
    try { history.replaceState(null, "", want || location.pathname + location.search); } catch (e) { location.hash = v; }
  }
}
document.querySelectorAll("#tabbar [data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
window.addEventListener("hashchange", () => setView(location.hash.slice(1) || "home"));

function render() {
  renderHeader();
  if (!state.playing) renderRoom();
  renderNeeds();
  renderEvolve();
  if (state.view === "shop") renderShop();
  renderSide();
  renderUs();
  renderGamesHub();
  renderBanner();
  renderInvite();
  if (state.game && state.game.kind === "quiz") renderQuiz(false);
  const ro = state.mode === "readonly";
  $("#adoptBtn").disabled = ro; $("#adoptName").disabled = ro;
  if (!state.pet && state.view !== "home") setView("home");
}
let rq = 0;
function scheduleRender() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; render(); }); }

// ---------- Sync status ----------
const MODE_TEXT = {
  loading: "Finding your pet…",
  shared: "Shared pet · you both see every change",
  local: "Saved on this device",
  readonly: "Visiting · ask the owner for access to help care",
  stale: "Can't reach your shared pet right now",
};
const MODE_SHORT = { loading: "Connecting…", shared: "Shared", local: "On this device", readonly: "Visiting", stale: "Offline" };
function setMode(m) {
  state.mode = m; $("#sync").dataset.mode = m; $("#sync").title = MODE_TEXT[m];
  $("#syncText").replaceChildren(el("span", { class: "short", text: MODE_SHORT[m] }), el("span", { class: "long", text: MODE_TEXT[m] }));
  render();
}

let toastTimer;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 3600); }

// ---------- Forms ----------
swatches($("#adoptSwatches"), () => state.adoptColor, (k) => { state.adoptColor = k; });
$("#adoptForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#adoptName").value.trim().slice(0, 20);
  if (!name) return $("#adoptName").focus();
  const now = Date.now();
  const pet = { name, color: state.adoptColor, born: now, xp: 0, stats: { food: 75, joy: 80, energy: 85, clean: 95 }, t: now, asleep: false, coins: 15, owned: [], hat: null, face: null, neck: null, decor: [], fav: pick(SNACKS).id, favKnown: false, path: null, pantry: {} };
  $("#adoptBtn").disabled = true;
  const ok = await write(async () => {
    await api.savePet(pet);
    await Promise.all([api.log({ action: "hatch", detail: `hatched ${name}`, by: meId, at: now }), api.markDay()]);
  });
  $("#adoptBtn").disabled = false;
  if (ok) { play("gift"); setTimeout(() => { burst(["✨", "♥", "🌱"], 12); petHop(); say(`Hi! I'm ${name}! Here are 15 coins to start.`, 4500); }, 150); }
});
swatches($("#setSwatches"), () => state.setColor, (k) => { state.setColor = k; });
$("#settingsForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = state.pet; if (!p) return;
  const name = $("#setName").value.trim().slice(0, 20);
  if (!name) return;
  const ok = await write(async () => {
    await api.savePet({ ...p, name, color: state.setColor });
    if (name !== p.name) await api.log({ action: "rename", detail: `renamed ${p.name} to ${name}`, by: meId, at: Date.now() });
  });
  if (ok) toast("Saved.");
});
$("#noteForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = $("#noteText").value.trim().slice(0, 120);
  if (!text) return $("#noteText").focus();
  const ok = await write(() => api.setNote({ text, by: meId, at: Date.now() }));
  if (ok) { $("#noteText").value = ""; toast("Pinned to the collar."); }
});
$("#nickForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pid = partnerId(); if (!pid) return;
  const name = $("#nickInput").value.trim().slice(0, 20);
  if (!name) return $("#nickInput").focus();
  const realName = (prof[pid] && prof[pid].name) || "their partner";
  const ok = await write(async () => {
    await api.setNick(pid, name);
    await api.log({ action: "nick", detail: `came up with a nickname: “${name}” 💕`, by: meId, at: Date.now() });
  });
  if (ok) { $("#nickInput").blur(); toast(`Saved. ${realName} is now “${name}”.`); play("happy"); }
});
document.addEventListener("keydown", (e) => {
  const g = state.game;
  if (!g || !g.onKey || state.view !== "games") return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  g.onKey(e);
});
function syncSettingsForm() { const p = state.pet; if (!p) return; if (document.activeElement !== $("#setName")) $("#setName").value = p.name; }

// Live decay: refresh every 30 s (no writes).
setInterval(() => { renderHeader(); if (!state.playing) renderRoom(); renderNeeds(); }, 30000);

// ================= Boot =================
renderSoundBtn();
$("#legend").innerHTML = `<span>${heartSvg("fill:var(--joy)")}Both of you</span><span>${heartSvg("fill:none;stroke:var(--joy);stroke-width:2.2")}One of you</span><span>${heartSvg("fill:var(--heart-off)")}Nobody</span>`;
render();
init3D();

async function connect() {
  const c = window.claude;
  const goLocal = () => { loadLocal(); state.petResolved = true; if (state.pet) state.setColor = state.pet.color; setMode("local"); syncSettingsForm(); setView(location.hash.slice(1) || "home"); };
  if (!c || typeof c.use !== "function") return goLocal();
  const [dbNs, userNs, roomNs] = await Promise.all([c.use("db").catch(() => null), c.use("user").catch(() => null), c.use("room").catch(() => null)]);
  user = userNs;
  if (user) {
    try { meId = await user.id(); } catch (e) {}
    try { const me = await user.me(); state.myName = me && me.name ? str(me.name, 30) : ""; } catch (e) {}
  }
  if (roomNs) {
    room = roomNs;
    room.onPeers((ch) => {
      const self = ch.peers.find((x) => x.sameTab);
      if (self) state.myPeer = self.peer;
      state.peers = ch.peers.filter((x) => !x.isMe && x.kind === "viewer");
      const g = state.game;
      if (g && g.mode === "live" && ch.left.some((x) => x.peer === g.partnerPeer)) liveEnded(g, `${g.pname} left the game.`);
      if (state.invite && ch.left.some((x) => x.peer === state.invite.peer)) { state.invite = null; }
      people(state.peers.map(peerUid)).then(scheduleRender);
      scheduleRender();
    }, () => {});
    room.presence({ uid: meId || null }).catch(() => {});
    room.on("invite", onInvite, () => {});
    room.on("fast", onGameMsg, () => {});
    room.on("mem", onGameMsg, () => {});
    room.on("feed", onGameMsg, () => {});
    room.on("rps", onGameMsg, () => {});
  }
  if (!dbNs) return goLocal();
  db = dbNs;
  let readonly = false;
  if (user) { try { readonly = (await user.can("data.write")) === false; } catch (e) {} }

  const keys = ["pet", "log", "days", "note", "gifts", "nudge", "nick", "matches", "quiz", "qa", "qj", "scores", "drawings", "tourney"];
  const fresh = new Set();
  let failed = false;
  const timer = setTimeout(() => { if (fresh.size < keys.length && !failed) { state.petResolved = state.petResolved || !!state.pet; setMode("stale"); } }, 10000);
  const onFresh = (k, meta) => {
    if (meta.fromCache || fresh.has(k)) return;
    fresh.add(k);
    if (fresh.size === keys.length) { clearTimeout(timer); if (!failed) { setMode(readonly ? "readonly" : "shared"); setView(location.hash.slice(1) || "home"); } }
  };
  const onErr = () => { failed = true; clearTimeout(timer); setMode("stale"); };
  const ids = () => people([...state.log.map((l) => l.by), ...[...state.days.values()].map((d) => d.by), state.note && state.note.by, meId, ...state.matches.map((m) => m.winner), ...[...state.quizAns.values()].map((a) => a.by), ...state.scores.map((x) => x.by), ...state.drawings.flatMap((d) => [d.by, d.guessedBy])]).then(scheduleRender);

  db.doc("pet/main").onSnapshot((snap) => {
    state.pet = snap.exists ? cleanPet(snap.data()) : null;
    if (snap.exists || !snap.metadata.fromCache) state.petResolved = true;
    if (state.pet && document.activeElement !== $("#setName")) { state.setColor = state.pet.color; syncSettingsForm(); swatches($("#setSwatches"), () => state.setColor, (k) => { state.setColor = k; }); }
    onFresh("pet", snap.metadata); scheduleRender();
  }, onErr);

  let logPrimed = false;
  db.collection("log").orderBy("at", "desc").limit(30).onSnapshot((snap) => {
    state.log = snap.docs.map((d) => {
      const v = d.data() || {};
      return { id: d.id, action: str(v.action, 20), detail: str(v.detail, 140), by: typeof v.by === "string" ? v.by : null, at: num(v.at, 0) };
    });
    if (logPrimed) {
      for (const ch of snap.docChanges()) {
        const v = ch.doc.data() || {};
        if (ch.type === "added" && v.by && v.by !== meId && v.action !== "nudge" && num(v.at, 0) > Date.now() - 120000) partnerPing(v);
      }
    }
    if (!snap.metadata.fromCache) logPrimed = true;
    onFresh("log", snap.metadata); ids(); scheduleRender();
  }, onErr);

  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 120);
  db.collection("days").where("date", ">=", dayKey(cutoff)).onSnapshot((snap) => {
    state.days = new Map(snap.docs.map((d) => { const v = d.data() || {}; return [d.id, { date: str(v.date, 10), by: typeof v.by === "string" ? v.by : null }]; }));
    onFresh("days", snap.metadata); ids(); scheduleRender();
  }, onErr);
  db.doc("notes/collar").onSnapshot((snap) => {
    const v = snap.exists ? snap.data() || {} : null;
    state.note = v && v.text ? { text: str(v.text, 120), by: typeof v.by === "string" ? v.by : null, at: num(v.at, 0) } : null;
    onFresh("note", snap.metadata); scheduleRender();
  }, onErr);
  db.collection("gifts").orderBy("date", "desc").limit(5).onSnapshot((snap) => {
    state.gifts = new Set(snap.docs.map((d) => d.id));
    onFresh("gifts", snap.metadata); scheduleRender();
  }, onErr);
  let nudgePrimed = false;
  db.doc("nudges/latest").onSnapshot((snap) => {
    const v = snap.exists ? snap.data() || {} : null;
    state.nudge = v && NUDGES[v.reason] ? { reason: v.reason, by: typeof v.by === "string" ? v.by : null, at: num(v.at, 0) } : null;
    if (nudgePrimed && activeNudge()) { play("gift"); petHop(); }
    if (!snap.metadata.fromCache) nudgePrimed = true;
    onFresh("nudge", snap.metadata); scheduleRender();
  }, onErr);
  db.collection("nicknames").onSnapshot((snap) => {
    state.nick = new Map(snap.docs.map((d) => [d.id, str((d.data() || {}).name, 20)]).filter(([, n]) => n));
    onFresh("nick", snap.metadata); scheduleRender();
  }, onErr);
  db.collection("matches").orderBy("at", "desc").limit(100).onSnapshot((snap) => {
    state.matches = snap.docs.map((d) => {
      const v = d.data() || {};
      return { id: d.id, game: GAME_SHORT[v.game] ? v.game : "fast", winner: typeof v.winner === "string" ? v.winner : null, score: str(v.score, 9), at: num(v.at, 0) };
    });
    onFresh("matches", snap.metadata); ids(); scheduleRender();
  }, onErr);
  db.doc("quiz/current").onSnapshot((snap) => {
    const v = snap.exists ? snap.data() || {} : null;
    state.quiz = v && typeof v.round === "string" && Array.isArray(v.qs) && v.qs.length === 5 ? { round: str(v.round, 30), qs: v.qs.map((x) => int(x, 0, TOPICS.length - 1, 0)), by: typeof v.by === "string" ? v.by : null, at: num(v.at, 0) } : null;
    onFresh("quiz", snap.metadata); scheduleRender();
  }, onErr);
  const five = (a) => (Array.isArray(a) ? a.slice(0, 5).map((x) => str(x, 60)) : []).concat(["", "", "", "", ""]).slice(0, 5);
  db.collection("quizans").orderBy("at", "desc").limit(20).onSnapshot((snap) => {
    state.quizAns = new Map(snap.docs.map((d) => { const v = d.data() || {}; return [d.id, { round: str(v.round, 30), by: typeof v.by === "string" ? v.by : null, self: five(v.self), guess: five(v.guess), at: num(v.at, 0) }]; }).filter(([id, a]) => a.by && id === `${a.round}__${a.by}`));
    onFresh("qa", snap.metadata); ids(); scheduleRender();
  }, onErr);
  db.collection("quizjudge").orderBy("at", "desc").limit(20).onSnapshot((snap) => {
    state.quizJudge = new Map(snap.docs.map((d) => { const v = d.data() || {}; return [d.id, { round: str(v.round, 30), by: typeof v.by === "string" ? v.by : null, marks: (Array.isArray(v.marks) ? v.marks.slice(0, 5).map((x) => x === true) : []).concat([false, false, false, false, false]).slice(0, 5) }]; }).filter(([id, j]) => j.by && id === `${j.round}__${j.by}`));
    onFresh("qj", snap.metadata); scheduleRender();
  }, onErr);
  db.collection("scores").orderBy("score", "desc").limit(60).onSnapshot((snap) => {
    state.scores = snap.docs.map((d) => { const v = d.data() || {}; return { id: d.id, game: str(v.game, 10), by: typeof v.by === "string" ? v.by : null, score: int(v.score, -9999, 9999, 0), at: num(v.at, 0) }; });
    onFresh("scores", snap.metadata); ids(); scheduleRender();
  }, onErr);
  db.collection("drawings").orderBy("at", "desc").limit(24).onSnapshot((snap) => {
    state.drawings = snap.docs.map((d) => cleanDrawing({ ...(d.data() || {}), id: d.id })).filter(Boolean);
    onFresh("drawings", snap.metadata); ids(); scheduleRender();
  }, onErr);
  db.collection("tourney").onSnapshot((snap) => {
    state.claims = new Set(snap.docs.map((d) => d.id));
    onFresh("tourney", snap.metadata); scheduleRender();
  }, onErr);
}

async function partnerPing(v) {
  await people([v.by]);
  toast(`${nameOf(v.by)} ${str(v.detail, 100)}`);
  if (!state.playing && state.pet && !state.pet.asleep) { petHop(); burst("♥", 3); }
}

connect();

// Offline support and install.
if ("serviceWorker" in navigator && window.isSecureContext && import.meta.env.PROD) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
