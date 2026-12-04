// Test double for window.claude used only in local Playwright tests.
// db lives in localStorage (shared by pages of one browser context); room uses BroadcastChannel.
(function () {
  const ME = window.__MOCK_USER;
  const PEER = ME.id + "-" + Math.random().toString(36).slice(2, 6);
  const bc = new BroadcastChannel("mockdb"), rc = new BroadcastChannel("mockroom");
  const load = () => JSON.parse(localStorage.getItem("mockdb") || "{}");
  const listeners = new Set();
  const notify = () => setTimeout(() => listeners.forEach((f) => f()), 0);
  const save = (s) => { localStorage.setItem("mockdb", JSON.stringify(s)); bc.postMessage(1); notify(); };
  bc.onmessage = notify;
  let auto = 0;
  const mkDoc = (id, data) => ({ id, exists: data !== undefined, data: () => (data === undefined ? undefined : JSON.parse(JSON.stringify(data))) });
  function docRef(path) {
    return {
      id: path.split("/").pop(),
      async set(d) { const s = load(); s[path] = JSON.parse(JSON.stringify(d)); save(s); },
      async update(d) { const s = load(); s[path] = { ...(s[path] || {}), ...JSON.parse(JSON.stringify(d)) }; save(s); },
      async delete() { const s = load(); delete s[path]; save(s); },
      onSnapshot(next) {
        let last = "@";
        const f = () => { const v = load()[path]; const k = JSON.stringify(v); if (k === last) return; last = k; next({ ...mkDoc(path.split("/").pop(), v), metadata: { fromCache: false } }); };
        listeners.add(f); setTimeout(f, 30);
        return () => listeners.delete(f);
      },
    };
  }
  function query(col, ops) {
    return {
      where(f, op, v) { return query(col, [...ops, ["where", f, op, v]]); },
      orderBy(f, dir = "asc") { return query(col, [...ops, ["order", f, dir]]); },
      limit(n) { return query(col, [...ops, ["limit", n]]); },
      onSnapshot(next) {
        let last = "@", prevIds = new Set();
        const f = () => {
          let rows = Object.entries(load()).filter(([k]) => k.startsWith(col + "/") && k.split("/").length === 2).map(([k, v]) => ({ id: k.split("/")[1], v }));
          for (const o of ops) {
            if (o[0] === "where") rows = rows.filter((r) => (o[2] === ">=" ? r.v[o[1]] >= o[3] : o[2] === "==" ? r.v[o[1]] === o[3] : true));
            if (o[0] === "order") rows.sort((a, b) => (a.v[o[1]] > b.v[o[1]] ? 1 : a.v[o[1]] < b.v[o[1]] ? -1 : 0) * (o[2] === "desc" ? -1 : 1));
            if (o[0] === "limit") rows = rows.slice(0, o[1]);
          }
          const k = JSON.stringify(rows); if (k === last) return; last = k;
          const docs = rows.map((r) => mkDoc(r.id, r.v));
          const changes = docs.filter((d) => !prevIds.has(d.id)).map((d) => ({ type: "added", doc: d }));
          prevIds = new Set(docs.map((d) => d.id));
          next({ docs, metadata: { fromCache: false }, docChanges: () => changes });
        };
        listeners.add(f); setTimeout(f, 30);
        return () => listeners.delete(f);
      },
      async add(d) { const id = "x" + Date.now().toString(36) + (auto++) + Math.random().toString(36).slice(2, 5); await docRef(col + "/" + id).set(d); return { id }; },
    };
  }
  const db = { doc: docRef, collection: (c) => query(c, []) };
  const NAMES = { u_ana: "Ana", u_ben: "Ben" };
  const user = {
    async id() { return ME.id; },
    async me() { return { id: ME.id, name: ME.name, email: null }; },
    async can() { return true; },
    async profiles(ids) { const o = {}; for (const i of ids) o[i] = { name: NAMES[i] || "", avatarUrl: null, isMe: i === ME.id }; return o; },
  };
  const peers = new Map();
  let myPresence = {};
  const self = () => ({ peer: PEER, by: ME.id, isMe: true, sameTab: true, kind: "viewer", presence: myPresence });
  const peerHandlers = new Set(), topicHandlers = {};
  const snapshot = () => [self(), ...[...peers.values()].map((p) => ({ ...p, isMe: false, sameTab: false, kind: "viewer" }))];
  const firePeers = (joined = [], left = []) => { const ps = snapshot(); peerHandlers.forEach((h) => h({ peers: ps, joined, left, updated: [] })); };
  rc.onmessage = (e) => {
    const m = e.data;
    if (m.type === "hello" || m.type === "here" || m.type === "presence") {
      const isNew = !peers.has(m.peer);
      peers.set(m.peer, { peer: m.peer, by: m.by, presence: m.presence || {} });
      if (m.type === "hello") rc.postMessage({ type: "here", peer: PEER, by: ME.id, presence: myPresence });
      firePeers(isNew ? [peers.get(m.peer)] : [], []);
    } else if (m.type === "bye") { const p = peers.get(m.peer); peers.delete(m.peer); if (p) firePeers([], [p]); }
    else if (m.type === "msg") { (topicHandlers[m.topic] || []).forEach((h) => h({ topic: m.topic, data: m.data, peer: m.peer, by: m.by, isMe: false, sameTab: false, kind: "viewer" })); }
  };
  window.addEventListener("beforeunload", () => rc.postMessage({ type: "bye", peer: PEER }));
  const room = {
    async emit(topic, data) {
      rc.postMessage({ type: "msg", topic, data, peer: PEER, by: ME.id });
      (topicHandlers[topic] || []).forEach((h) => h({ topic, data, peer: PEER, by: ME.id, isMe: true, sameTab: true, kind: "viewer" }));
    },
    on(topic, h) { (topicHandlers[topic] = topicHandlers[topic] || []).push(h); return () => {}; },
    onPeers(h) { peerHandlers.add(h); setTimeout(() => h({ peers: snapshot(), joined: snapshot(), left: [], updated: [] }), 10); return () => peerHandlers.delete(h); },
    peers: snapshot,
    async presence(patch) { myPresence = { ...myPresence, ...patch }; rc.postMessage({ type: "presence", peer: PEER, by: ME.id, presence: myPresence }); },
  };
  setTimeout(() => rc.postMessage({ type: "hello", peer: PEER, by: ME.id, presence: myPresence }), 50);
  window.claude = { async use(n) { return n === "db" ? db : n === "user" ? user : n === "room" ? room : null; } };
})();
