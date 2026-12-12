const rt = {
  status: "IDLE",
  searchUrl: "",
  query: "",
  totalFound: 0,
  joinedCount: 0,
  requestedCount: 0,
  alreadyJoinedCount: 0,
  failedCount: 0,
  skippedCount: 0,
  currentIndex: 0,
  currentGroupName: "",
  countdownSec: 0,
  message: "Enter any Facebook search link to start auto-joining.",
  groups: []
}, j = {
  general: {
    extensionName: "AI Group Poster",
    theme: "dark",
    notificationsEnabled: !0,
    defaultLanguage: "Bangla"
  },
  queue: {
    autoOpenNextGroup: !0,
    requireConfirmation: !0,
    delayBetweenItemsSec: 0,
    maxItemsPerSession: 50,
    multiGroupBatchSize: 9,
    enableMultiGroupCrossPost: !0
  },
  ai: {
    provider: "openai",
    endpoint: "https://api.openai.com/v1",
    apiKey: "",
    model: "gpt-4o-mini",
    temperature: 0.7,
    defaultLanguage: "Bangla",
    defaultStyle: "Marketplace"
  },
  facebook: {
    supportedDomains: ["facebook.com", "web.facebook.com", "m.facebook.com"],
    pageDetectionIntervalMs: 1500,
    helperDockEnabled: !0,
    helperDockCollapsedDefault: !1
  },
  webhook: {
    enabled: !1,
    endpoint: "",
    secret: ""
  },
  hasCompletedOnboarding: !1
}, qe = [
  {
    id: "tpl_marketplace_sale",
    name: "Standard Marketplace Sale",
    content: `🔥 {product_name} 🔥

💰 Price: {price} {old_price_tag}

📝 Details:
{description}

✨ Key Features:
{features}

📍 Location: {location}
🚚 Delivery: {delivery_info}
📞 Contact: {contact_info}

👉 {call_to_action}`,
    variables: ["product_name", "price", "old_price", "description", "features", "location", "delivery_info", "contact_info", "call_to_action"],
    isDefault: !0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "tpl_bike_vehicle",
    name: "Bike & Vehicle Sale",
    content: `🏍️ {product_name} For Sale

💵 Asking Price: {price}
📍 Location: {location}

📋 Condition & Description:
{description}

⚙️ Specifications:
{features}

📦 Delivery / Hand-to-Hand: {delivery_info}
📱 Call/WhatsApp: {contact_info}

{call_to_action}`,
    variables: ["product_name", "price", "description", "features", "location", "delivery_info", "contact_info", "call_to_action"],
    isDefault: !1,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "tpl_minimal_quick",
    name: "Minimalist Quick Post",
    content: `{product_name}

Price: {price}
Location: {location}

{description}

Inbox for direct order!`,
    variables: ["product_name", "price", "location", "description"],
    isDefault: !1,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
], v = {
  GROUPS: "agp_groups",
  ACCOUNT_GROUPS: "agp_facebook_groups_by_account",
  POSTS: "agp_posts",
  TEMPLATES: "agp_templates",
  QUEUE: "agp_queue",
  QUEUE_STATE: "agp_queue_state",
  HISTORY: "agp_history",
  LOGS: "agp_logs",
  SETTINGS: "agp_settings",
  FACEBOOK_ACCOUNT: "agp_facebook_account",
  AUTO_JOIN_STATE: "agp_auto_join_state",
  AUTO_JOIN_CONFIG: "agp_auto_join_config"
}, $e = () => {
  var e;
  return typeof chrome < "u" && !!((e = chrome.storage) != null && e.local);
}, pe = {};
async function q(e, a) {
  if ($e())
    return new Promise((t) => {
      chrome.storage.local.get([e], (i) => {
        if (chrome.runtime.lastError) {
          console.warn(`Storage get error for ${e}:`, chrome.runtime.lastError), t(pe[e] !== void 0 ? pe[e] : a);
          return;
        }
        i && i[e] !== void 0 ? t(i[e]) : t(a);
      });
    });
  try {
    if (typeof window < "u" && window.localStorage) {
      const t = window.localStorage.getItem(e);
      if (t !== null)
        return JSON.parse(t);
    }
  } catch (t) {
    console.warn("LocalStorage access failed:", t);
  }
  return pe[e] !== void 0 ? pe[e] : a;
}
async function W(e, a) {
  if (pe[e] = a, $e())
    return new Promise((t, i) => {
      chrome.storage.local.set({ [e]: a }, () => {
        chrome.runtime.lastError ? i(chrome.runtime.lastError) : t();
      });
    });
  try {
    typeof window < "u" && window.localStorage && window.localStorage.setItem(e, JSON.stringify(a));
  } catch (t) {
    console.warn("LocalStorage set failed:", t);
  }
}
function Be(e) {
  return e && e.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi, "_") || "default_account";
}
async function Te() {
  return q(v.ACCOUNT_GROUPS, {});
}
let Re = !1;
async function ke() {
  const e = await Te(), a = /* @__PURE__ */ new Map(), t = (d) => {
    if (!d || !d.id || Ie(d)) return;
    const p = (d.groupId || d.url || d.id).toLowerCase();
    if (!a.has(p))
      a.set(p, { ...d });
    else {
      const w = a.get(p);
      d.name && (!w.name || d.name.length > w.name.length) && (w.name = d.name), d.imageUrl && !w.imageUrl && (w.imageUrl = d.imageUrl), d.privacy && d.privacy !== "UNKNOWN" && (w.privacy = d.privacy);
    }
  };
  for (const d of Object.keys(e)) {
    const p = e[d];
    p && Array.isArray(p.groups) && p.groups.forEach(t);
  }
  (await q(v.GROUPS, [])).forEach(t);
  const s = Array.from(a.values());
  return s.filter((d) => d.selected).length > 50 && (s.forEach((d) => {
    d.selected = !1;
  }), Re || (Re = !0, it().catch(() => {
  }))), s;
}
async function it() {
  var i;
  const e = await Te();
  let a = !1;
  for (const s of Object.keys(e))
    (i = e[s]) != null && i.groups && Array.isArray(e[s].groups) && (e[s].groups = e[s].groups.map((l) => ({ ...l, selected: !1 })), a = !0);
  a && await W(v.ACCOUNT_GROUPS, e);
  const t = await q(v.GROUPS, []);
  if (t.some((s) => s.selected)) {
    const s = t.map((l) => ({ ...l, selected: !1 }));
    await W(v.GROUPS, s);
  }
}
async function Q(e) {
  if (e === "all")
    return ke();
  const a = await B(), t = Be(e || (a == null ? void 0 : a.userId) || (a == null ? void 0 : a.name)), i = await Te();
  if (i[t] && Array.isArray(i[t].groups) && i[t].groups.length > 0) {
    const w = i[t].groups.filter((m) => !Ie(m));
    if (w.length > 0)
      return w.filter((m) => m.selected).length > 50 && w.forEach((m) => {
        m.selected = !1;
      }), w;
  }
  const l = (await q(v.GROUPS, [])).filter((p) => !Ie(p));
  if (l.length > 0)
    return l.filter((p) => p.selected).length > 50 && l.forEach((p) => {
      p.selected = !1;
    }), l;
  const d = await ke();
  return d.length > 0 ? d : [];
}
async function _e(e, a) {
  const t = (e || []).filter((p) => !Ie(p)), i = await B(), s = Be(a || (i == null ? void 0 : i.userId) || (i == null ? void 0 : i.name)), l = await Te(), d = l[s] || {
    accountContext: s,
    accountInfo: i || { isLoggedIn: !0, name: "Facebook User", lastSyncedAt: Date.now() },
    groups: [],
    lastSyncedAt: Date.now()
  };
  l[s] = {
    ...d,
    groups: t,
    lastSyncedAt: Date.now()
  }, await W(v.ACCOUNT_GROUPS, l), await W(v.GROUPS, t);
}
function Ie(e) {
  if (!e) return !0;
  const a = (e.name || "").trim().toLowerCase(), t = (e.url || "").trim().toLowerCase();
  if (a.startsWith("unread") || a.includes("commented on") || a.includes("also commented") || a.includes("likes your") || a.includes("liked your") || a.includes("reacted to") || a.includes("shared a post") || a.includes("shared your post") || a.includes("invited you") || a.includes("mentioned you") || a.includes("requested to join") || a.includes("মন্তব্য করেছেন") || a.includes("মতামত দিয়েছেন") || a.includes("লাইক দিয়েছেন") || a.includes("শেয়ার করেছেন") || t.includes("/permalink/") || t.includes("/posts/") || t.includes("/user/") || t.includes("/profile.php") || t.includes("/friends/") || t.includes("/people/") || t.includes("/photos/") || t.includes("/videos/") || t.includes("/events/") || t.includes("/files/") || t.includes("comment_id=") || t.includes("notif_id=") || t.includes("notif_t=") || t.includes("reply_comment_id="))
    return !0;
  const i = /* @__PURE__ */ new Set([
    "about",
    "about group",
    "feed",
    "discover",
    "create",
    "notifications",
    "search",
    "categories",
    "joins",
    "settings",
    "help",
    "privacy",
    "terms",
    "policies",
    "support",
    "messages",
    "marketplace"
  ]), s = a.replace(/\s*group\s*$/i, "").trim();
  return !!(i.has(a) || i.has(s) || e.groupId && i.has(e.groupId.toLowerCase()));
}
async function re() {
  return q(v.POSTS, []);
}
async function nt(e) {
  await W(v.POSTS, e);
}
async function Qe() {
  return q(v.TEMPLATES, qe);
}
async function F() {
  return q(v.QUEUE, []);
}
async function Pe(e) {
  await W(v.QUEUE, e);
}
const st = {
  isRunning: !1,
  isPaused: !1,
  currentItemId: null,
  activeTabId: null,
  sessionStartedAt: null,
  pacingDelayRemaining: 0
};
async function A() {
  return q(v.QUEUE_STATE, st);
}
async function G(e) {
  await W(v.QUEUE_STATE, e);
}
async function Ke() {
  return q(v.HISTORY, []);
}
async function Ye(e) {
  await W(v.HISTORY, e);
}
async function ct(e) {
  const a = await Ke();
  a.unshift(e), a.length > 500 && (a.length = 500), await Ye(a);
}
async function ut() {
  return q(v.LOGS, []);
}
async function lt(e) {
  await W(v.LOGS, e);
}
async function dt(e) {
  const a = await ut();
  a.unshift(e), a.length > 300 && (a.length = 300), await lt(a);
}
async function oe() {
  const e = await q(v.SETTINGS, j);
  return {
    ...j,
    ...e,
    general: { ...j.general, ...(e == null ? void 0 : e.general) || {} },
    queue: { ...j.queue, ...(e == null ? void 0 : e.queue) || {} },
    ai: { ...j.ai, ...(e == null ? void 0 : e.ai) || {} },
    facebook: { ...j.facebook, ...(e == null ? void 0 : e.facebook) || {} },
    webhook: { ...j.webhook, ...(e == null ? void 0 : e.webhook) || {} }
  };
}
async function Ve(e) {
  const a = await oe(), t = {
    ...a,
    ...e,
    general: { ...a.general, ...e.general || {} },
    queue: { ...a.queue, ...e.queue || {} },
    ai: { ...a.ai, ...e.ai || {} },
    facebook: { ...a.facebook, ...e.facebook || {} },
    webhook: { ...a.webhook, ...e.webhook || {} }
  };
  return await W(v.SETTINGS, t), t;
}
async function B() {
  return q(v.FACEBOOK_ACCOUNT, null);
}
async function fe(e) {
  await W(v.FACEBOOK_ACCOUNT, e);
}
async function pt() {
  return q(v.AUTO_JOIN_STATE, rt);
}
async function Ne(e) {
  await W(v.AUTO_JOIN_STATE, e);
}
async function ft(e) {
  await W(v.AUTO_JOIN_CONFIG, e);
}
function be(e = "id") {
  const a = Math.random().toString(36).substring(2, 9), t = Date.now().toString(36);
  return `${e}_${t}_${a}`;
}
function Z(e) {
  if (!e) return "";
  if (!e.includes("{") || !e.includes("|")) return e;
  let a = e, t = 0;
  const i = /\{([^{}]+)\}/g;
  for (; t < 10 && i.test(a); )
    t++, a = a.replace(i, (s, l) => {
      if (l.includes("|")) {
        const d = l.split("|").map((p) => p.trim()).filter(Boolean);
        if (d.length > 0)
          return d[Math.floor(Math.random() * d.length)];
      }
      return s;
    });
  return a = a.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g, (s, l) => l.includes("|") ? l.split("|").map((p) => p.trim()).filter(Boolean)[0] || "" : s), a;
}
function mt(e) {
  if (!e) return "https://www.facebook.com/search/groups/?q=";
  const a = e.trim();
  if (a.startsWith("http://") || a.startsWith("https://"))
    try {
      const t = new URL(a);
      if (t.hostname.includes("facebook.com") || t.hostname.includes("fb.com")) {
        if (t.pathname.includes("/search/groups"))
          return a;
        const i = t.searchParams.get("q");
        return i ? `https://www.facebook.com/search/groups/?q=${encodeURIComponent(i)}` : a;
      }
    } catch {
    }
  return a.includes("facebook.com/search/groups") || a.includes("fb.com/search/groups") ? `https://${a.replace(/^https?:\/\//, "")}` : `https://www.facebook.com/search/groups/?q=${encodeURIComponent(a)}`;
}
class wt extends Error {
  constructor(a, t, i) {
    super(i || `Invalid queue transition from ${a} to ${t}`), this.from = a, this.to = t, this.name = "QueueTransitionError";
  }
}
const gt = {
  PENDING: ["READY", "IN_PROGRESS", "SKIPPED", "FAILED", "POSTED"],
  READY: ["IN_PROGRESS", "SKIPPED", "PENDING", "FAILED", "POSTED"],
  IN_PROGRESS: ["WAITING_FOR_USER", "FAILED", "SKIPPED", "READY", "POSTED"],
  WAITING_FOR_USER: ["POSTED", "SKIPPED", "FAILED", "READY", "IN_PROGRESS"],
  POSTED: ["READY"],
  // Can reset/retry to ready
  SKIPPED: ["READY", "PENDING"],
  // Can un-skip or retry
  FAILED: ["READY", "PENDING", "SKIPPED"]
  // Can retry
};
function ht(e, a) {
  if (e === a) return !0;
  const t = gt[e];
  return !!(t && t.includes(a));
}
function je(e, a, t) {
  if (!ht(e.status, a))
    throw new wt(e.status, a);
  const i = Date.now(), s = {
    ...e,
    status: a
  };
  return a === "IN_PROGRESS" && !e.startedAt && (s.startedAt = i), (a === "POSTED" || a === "SKIPPED" || a === "FAILED") && (s.completedAt = i), a === "FAILED" ? (s.errorMessage = "Operation failed", s.retryCount = (e.retryCount || 0) + 1) : a === "READY" && e.status === "FAILED" && (s.errorMessage = void 0), s;
}
class It {
  async writeLog(a, t, i, s) {
    const l = {
      id: be("log"),
      timestamp: Date.now(),
      level: a,
      source: t,
      message: i,
      details: s
    }, d = `[AGP:${t.toUpperCase()}][${a}]`;
    a === "ERROR" ? console.error(d, i, s || "") : a === "WARNING" ? console.warn(d, i, s || "") : console.log(d, i, s || "");
    try {
      await dt(l);
    } catch (p) {
      console.warn("Failed to persist log entry:", p);
    }
    return l;
  }
  info(a, t, i) {
    return this.writeLog("INFO", a, t, i);
  }
  success(a, t, i) {
    return this.writeLog("SUCCESS", a, t, i);
  }
  warning(a, t, i) {
    return this.writeLog("WARNING", a, t, i);
  }
  error(a, t, i) {
    return this.writeLog("ERROR", a, t, i);
  }
}
const D = new It();
function bt(e) {
  const a = {
    total: e.length,
    pending: 0,
    ready: 0,
    inProgress: 0,
    waitingForUser: 0,
    posted: 0,
    skipped: 0,
    failed: 0
  };
  return e.forEach((t) => {
    switch (t.status) {
      case "PENDING":
        a.pending++;
        break;
      case "READY":
        a.ready++;
        break;
      case "IN_PROGRESS":
        a.inProgress++;
        break;
      case "WAITING_FOR_USER":
        a.waitingForUser++;
        break;
      case "POSTED":
        a.posted++;
        break;
      case "SKIPPED":
        a.skipped++;
        break;
      case "FAILED":
        a.failed++;
        break;
    }
  }), a;
}
async function yt(e, a, t = "READY", i, s) {
  const [l, d] = await Promise.all([Q(), re()]), p = i && i.length > 0 ? i : l, w = s || d.find((b) => b.id === a);
  let m = 0;
  const S = e.map((b) => {
    m++;
    const C = p.find(
      (r) => r.id === b || r.groupId && r.groupId.toLowerCase() === b.toLowerCase() || r.url && r.url.includes(b)
    );
    let o = C == null ? void 0 : C.url;
    return o || (b.startsWith("http") ? o = b : !b.startsWith("grp_") && !b.startsWith("queue_") ? o = `https://www.facebook.com/groups/${b}/` : o = ""), {
      id: be("queue"),
      groupId: b,
      groupName: C ? C.name : "Facebook Group",
      groupUrl: o,
      postId: a,
      caption: (w == null ? void 0 : w.caption) || (w == null ? void 0 : w.description) || void 0,
      media: void 0,
      // Lean: post.images will be used directly to avoid gigabytes of duplicate base64
      status: t,
      order: m,
      createdAt: Date.now()
    };
  });
  return await Pe(S), await D.info("queue", `Created clean posting queue for ${S.length} groups`), S;
}
function ve(e) {
  const a = e.find((t) => t.status === "READY");
  return a || e.find((t) => t.status === "PENDING") || null;
}
async function ie(e, a, t) {
  const i = await F(), s = i.findIndex((d) => d.id === e);
  if (s === -1)
    throw new Error(`Queue item ${e} not found`);
  const l = je(i[s], a);
  return i[s] = l, await Pe(i), { queue: i, updatedItem: l };
}
async function Et(e, a) {
  const t = Array.from(new Set(e.filter(Boolean)));
  if (t.length === 0) return [];
  const [i, s, l, d] = await Promise.all([
    F(),
    Q(),
    re(),
    Ke()
  ]), p = Date.now(), w = [], m = [];
  let S = !1;
  for (const C of t) {
    const o = i.findIndex((c) => c.id === C);
    if (o === -1 || i[o].status === "POSTED") continue;
    const r = je(i[o], "POSTED");
    i[o] = r, w.push(r);
    const u = s.find(
      (c) => c.id === r.groupId || c.groupId && c.groupId.toLowerCase() === r.groupId.toLowerCase()
    ), n = l.find((c) => c.id === r.postId), f = r.startedAt ? Math.max(1, Math.round((p - r.startedAt) / 1e3)) : void 0;
    m.push({
      id: be("hist"),
      queueItemId: r.id,
      groupId: r.groupId,
      groupName: u ? u.name : r.groupName || "Unknown Group",
      groupUrl: u ? u.url : r.groupUrl || "",
      postId: r.postId,
      postTitle: n ? n.title : "Untitled Post",
      productName: n ? n.productName : "",
      status: "POSTED",
      postedAt: p,
      notes: "Confirmed posting on Facebook",
      durationSeconds: f
    }), u && (u.postCount = (u.postCount || 0) + 1, u.lastPostedAt = p, u.status = "POSTED", S = !0);
  }
  if (w.length === 0) return [];
  const b = [Pe(i)];
  if (m.length > 0) {
    const C = [...m, ...d];
    C.length > 500 && (C.length = 500), b.push(Ye(C));
  }
  return S && b.push(_e(s)), await Promise.all(b), await D.success(
    "queue",
    `Marked ${w.length} group(s) as POSTED`
  ), w;
}
async function Ue(e, a = "User skipped") {
  const { updatedItem: t } = await ie(e, "SKIPPED"), [i, s] = await Promise.all([Q(), re()]), l = i.find((w) => w.id === t.groupId), d = s.find((w) => w.id === t.postId), p = {
    id: be("hist"),
    queueItemId: t.id,
    groupId: t.groupId,
    groupName: l ? l.name : "Unknown Group",
    groupUrl: l ? l.url : "",
    postId: t.postId,
    postTitle: d ? d.title : "Untitled Post",
    productName: d ? d.productName : "",
    status: "SKIPPED",
    postedAt: Date.now(),
    notes: a
  };
  return await ct(p), await D.info("queue", `Post marked as SKIPPED for group: ${l ? l.name : t.groupId}`), t;
}
function _t(e, a) {
  return {
    product_name: e.productName || "",
    title: e.title || "",
    price: e.price || "",
    old_price: e.oldPrice || "",
    old_price_tag: e.oldPrice ? `(Regular: ${e.oldPrice})` : "",
    description: e.description || "",
    features: e.features || "",
    location: e.location || "",
    delivery_info: e.deliveryInfo || "",
    contact_info: e.contactInfo || "",
    call_to_action: e.callToAction || "",
    caption: e.caption || ""
  };
}
function At(e, a) {
  if (!e) return "";
  const t = e.replace(/\{([a-zA-Z0-9_-]+)\}/g, (s, l) => {
    const d = l.toLowerCase();
    return d in a && a[d] !== void 0 ? a[d] : "";
  });
  return Z(t).split(`
`).filter((s) => {
    const l = s.trim();
    return l ? !/^(💰\s*Price:\s*|📍\s*Location:\s*|🚚\s*Delivery:\s*|📞\s*Contact:\s*|✨\s*Key Features:\s*|📝\s*Details:\s*|👉\s*|📋\s*Condition.*:\s*|⚙️\s*Specifications:\s*|📦\s*Delivery.*:\s*|📱\s*Call.*:\s*|💵\s*Asking Price:\s*)$/i.test(
      l
    ) : !0;
  }).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
function St(e, a) {
  if (e.caption && !a)
    return Z(e.caption);
  if (a) {
    const s = _t(e), l = At(a, s);
    if (l.trim()) return Z(l);
  }
  if (e.caption && e.caption.trim())
    return Z(e.caption.trim());
  const t = [], i = e.productName || e.title;
  if (i && i !== "Facebook Group Listing" && i !== "Untitled Post" && t.push(i), e.price && e.price.trim()) {
    const s = e.oldPrice ? `Price: ${e.price} (Prev: ${e.oldPrice})` : `Price: ${e.price}`;
    t.push(s);
  }
  return e.description && e.description.trim() && t.push(e.description.trim()), e.features && e.features.trim() && t.push(`Features:
${e.features.trim()}`), e.location && e.location.trim() && t.push(`Location: ${e.location.trim()}`), e.deliveryInfo && e.deliveryInfo.trim() && t.push(`Delivery: ${e.deliveryInfo.trim()}`), e.contactInfo && e.contactInfo.trim() && t.push(`Contact: ${e.contactInfo.trim()}`), e.callToAction && e.callToAction.trim() && t.push(e.callToAction.trim()), t.join(`

`).trim();
}
function Tt(e) {
  if (!e || typeof e != "string") return e || "";
  const a = e.trim();
  if (a.length < 30) return e;
  const t = a.length, i = Math.floor(t / 2);
  for (let l = -15; l <= 15; l++) {
    const d = i + l;
    if (d > 15 && d < t - 15) {
      const p = a.slice(0, d).trim(), w = a.slice(d).trim();
      if (p.length >= 15 && p === w)
        return p;
    }
  }
  const s = a.split(`
`).filter((l) => l.trim().length > 0);
  if (s.length >= 4) {
    const l = Math.floor(s.length / 2), d = s.slice(0, l).join(`
`).trim(), p = s.slice(l).join(`
`).trim();
    if (d.length >= 25 && d === p)
      return d;
  }
  return e;
}
async function ne(e, a) {
  try {
    const t = await oe();
    if (!t.webhook.enabled || !t.webhook.endpoint)
      return;
    const i = {
      "Content-Type": "application/json",
      "User-Agent": "AIGroupPoster-Extension/1.0"
    };
    t.webhook.secret && (i["x-agp-secret"] = t.webhook.secret);
    const s = {
      event: e,
      timestamp: Date.now(),
      payload: a
    };
    fetch(t.webhook.endpoint, {
      method: "POST",
      headers: i,
      body: JSON.stringify(s)
    }).catch((l) => {
      D.warning("queue", `Webhook dispatch to ${t.webhook.endpoint} failed: ${l}`);
    });
  } catch (t) {
    console.warn("Webhook error:", t);
  }
}
function Pt(e, a) {
  if (!e || !e.trim())
    return a ? a.split(/[-_.]+/).filter(Boolean).map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(" ") : "Facebook Group";
  let t = e.trim();
  return t = t.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i, ""), t = t.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i, ""), t = t.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i, ""), t = t.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i, ""), t = t.replace(/\s*·\s*\d+.*members.*$/i, ""), t = t.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i, ""), t = t.replace(/\s*·\s*[^\n]+/i, ""), (t.toLowerCase() === "visit" || t.toLowerCase() === "group" || t.toLowerCase() === "view group") && a ? a.split(/[-_.]+/).filter(Boolean).map((i) => i.charAt(0).toUpperCase() + i.slice(1)).join(" ") : t.trim() || "Facebook Group";
}
const De = "agp_discovery_progress";
function vt() {
  return {
    candidateCount: 0,
    verifiedCount: 0,
    duplicatesRemoved: 0,
    rejectedCount: 0,
    scrollIterations: 0,
    mutationEvents: 0,
    targetCount: null,
    targetCountStatus: "UNAVAILABLE",
    completionReason: null,
    scanDurationMs: 0,
    lastNewGroupTimestamp: null
  };
}
const Le = {
  state: "NOT_CONNECTED",
  foundCount: 0,
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  message: 'Click "Sync Facebook Groups" to discover all joined groups.',
  debugMetrics: vt()
};
async function Me() {
  var e;
  return typeof chrome < "u" && ((e = chrome.storage) != null && e.local) ? new Promise((a) => {
    chrome.storage.local.get([De], (t) => {
      a(t[De] || Le);
    });
  }) : Le;
}
async function J(e) {
  var a;
  typeof chrome < "u" && ((a = chrome.storage) != null && a.local) && await chrome.storage.local.set({ [De]: e });
}
async function He(e, a) {
  var f;
  const t = (a == null ? void 0 : a.accountContext) || ((f = await B()) == null ? void 0 : f.name) || "default_account", i = await Q(t), s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), p = (c) => c.trim().toLowerCase().replace(/\s+/g, " ");
  i.forEach((c) => {
    c.groupId && s.set(c.groupId.toLowerCase(), c), c.url && l.set(c.url.toLowerCase().replace(/\/$/, ""), c), c.name && d.set(p(c.name), c);
  });
  let w = 0, m = 0;
  const S = Date.now(), b = [], C = /* @__PURE__ */ new Set();
  for (const c of e) {
    if (Ie(c)) continue;
    const y = (c.groupId || "").toLowerCase(), E = (c.url || "").toLowerCase().replace(/\/$/, ""), I = p(c.name || "");
    let g = (y ? s.get(y) : void 0) || (E ? l.get(E) : void 0) || (I && I.length >= 3 ? d.get(I) : void 0);
    const R = Pt(c.name || "", c.groupId);
    if (g)
      m++, C.add(g.id), R && (!g.name || g.name.includes("·") || g.name.length < R.length) && (g.name = R), c.imageUrl && !g.imageUrl && (g.imageUrl = c.imageUrl), c.privacy && c.privacy !== "UNKNOWN" && (g.privacy = c.privacy), g.verified = !0, g.source = "facebook-ui", g.accountContext = t, g.discoveredAt = S, g.updatedAt = S;
    else {
      w++;
      const k = c.groupId ? `grp_${c.groupId.replace(/[^a-zA-Z0-9_-]/g, "")}` : be("grp"), K = c.url.startsWith("http") ? c.url : `https://www.facebook.com/groups/${c.groupId}/`, P = {
        id: k,
        name: R,
        url: K,
        groupId: c.groupId,
        privacy: c.privacy || "UNKNOWN",
        imageUrl: c.imageUrl,
        category: "Discovered",
        enabled: !0,
        selected: !1,
        // Do NOT auto-select by default; user explicitly picks groups
        status: "READY",
        postCount: 0,
        verified: !0,
        source: "facebook-ui",
        accountContext: t,
        discoveredAt: S,
        createdAt: S,
        updatedAt: S
      };
      b.push(P), y && s.set(y, P), E && l.set(E, P), I && d.set(I, P), C.add(P.id);
    }
  }
  let o;
  if ((a == null ? void 0 : a.syncMode) === "exact") {
    const c = (E) => E.source === "manual" || E.category && E.category !== "Discovered", y = i.filter((E) => C.has(E.id) || c(E));
    o = [...b, ...y];
  } else
    o = [...b, ...i];
  const r = [], u = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
  for (const c of o) {
    const y = c.url.toLowerCase().replace(/\/$/, "");
    !u.has(c.id) && !n.has(y) && (u.add(c.id), n.add(y), r.push(c));
  }
  return await _e(r, t), await D.info(
    "dashboard",
    `Group discovery merged (${(a == null ? void 0 : a.syncMode) || "merge"}): ${w} imported, ${m} duplicates, total ${r.length}`
  ), {
    imported: w,
    duplicates: m,
    totalStored: r.length,
    verifiedCount: r.filter((c) => c.verified).length
  };
}
console.log("[AGP:Background] Service Worker starting with Group Discovery...");
var xe;
typeof chrome < "u" && ((xe = chrome.action) != null && xe.onClicked) && chrome.action.onClicked.addListener(async () => {
  const e = chrome.runtime.getURL("src/pages/popup/index.html");
  try {
    const t = (await chrome.tabs.query({})).find((i) => i.url && i.url.includes("/pages/popup/index.html"));
    t != null && t.id ? await chrome.tabs.update(t.id, { active: !0 }) : await chrome.tabs.create({ url: e, active: !0 });
  } catch (a) {
    console.error("[AGP:Background] Failed to switch/create popup tab:", a);
    try {
      await chrome.tabs.create({ url: e, active: !0 });
    } catch {
    }
  }
});
function Ct() {
  var e, a, t, i, s, l, d;
  try {
    const p = ((t = (a = (e = chrome.runtime).getManifest) == null ? void 0 : a.call(e)) == null ? void 0 : t.content_scripts) || [], w = ((s = (i = p[0]) == null ? void 0 : i.js) == null ? void 0 : s[0]) || "facebook-content.js", m = (d = (l = p[1]) == null ? void 0 : l.js) == null ? void 0 : d[0];
    return { isolated: w, mainWorld: m };
  } catch {
    return { isolated: "facebook-content.js" };
  }
}
async function Ae(e) {
  var s;
  if (await new Promise((l) => {
    try {
      chrome.tabs.sendMessage(e, { type: "CHECK_FACEBOOK_SESSION" }, (d) => {
        l(!chrome.runtime.lastError && !!(d != null && d.success));
      });
    } catch {
      l(!1);
    }
  })) return !0;
  if (!((s = chrome.scripting) != null && s.executeScript)) return !1;
  const { isolated: t, mainWorld: i } = Ct();
  try {
    return i && await chrome.scripting.executeScript({
      target: { tabId: e },
      files: [i],
      world: "MAIN"
    }).catch(() => {
    }), await chrome.scripting.executeScript({
      target: { tabId: e },
      files: [t]
    }), await new Promise((l) => setTimeout(l, 350)), !0;
  } catch (l) {
    return console.warn("[AGP:Worker] Content script injection fallback note:", l), !1;
  }
}
async function Gt() {
  try {
    const e = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
    for (const a of e)
      a.id && await Ae(a.id);
  } catch {
  }
}
chrome.runtime.onInstalled.addListener(async (e) => {
  console.log("[AGP:Background] Extension installed/updated:", e.reason);
  try {
    const a = await oe();
    a ? a.queue && a.queue.delayBetweenItemsSec > 3 && (a.queue.delayBetweenItemsSec = 0, await Ve(a)) : await chrome.storage.local.set({ agp_settings: j }), await Je();
    const t = await Qe();
    (!t || t.length === 0) && await chrome.storage.local.set({ agp_templates: qe }), Gt().catch(() => {
    }), await D.info("background", `AI Group Poster installed/updated (${e.reason})`);
  } catch (a) {
    console.error("Error during onInstalled initialization:", a);
  }
});
async function Je(e = !1) {
  try {
    const a = await F();
    let t = !1;
    const i = a.map((s) => s.media && s.media.length > 0 ? (t = !0, { ...s, media: void 0 }) : s);
    if (t || e && a.length > 150) {
      const s = e && a.length > 150 ? i.filter((l) => l.status === "READY" || l.status === "IN_PROGRESS" || l.status === "PENDING") : i;
      await chrome.storage.local.set({ agp_queue: s }), console.log("[AGP:Background] Pruned media bloat from agp_queue.");
    }
  } catch (a) {
    console.warn("[AGP:Background] Clean storage bloat error:", a);
  }
}
async function X(e, a) {
  try {
    if (!(await oe()).general.notificationsEnabled) return;
    chrome.notifications && chrome.notifications.create(
      {
        type: "basic",
        iconUrl: chrome.runtime.getURL("icons/icon48.png"),
        title: e,
        message: a,
        priority: 1
      },
      () => {
        chrome.runtime.lastError;
      }
    );
  } catch (t) {
    console.warn("Could not show notification:", t);
  }
}
async function Dt(e) {
  let a = e;
  for (; a > 0; ) {
    const i = await A();
    if (!i.isRunning || i.isPaused)
      break;
    await G({ ...i, pacingDelayRemaining: a });
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    await new Promise((s) => setTimeout(s, 1e3)), a--;
  }
  const t = await A();
  await G({ ...t, pacingDelayRemaining: 0 });
}
let me = null, se = null, de = null;
async function he() {
  var e;
  if (de !== null) return de;
  try {
    if (typeof navigator < "u" && /android|mobile|kiwi/i.test(navigator.userAgent || ""))
      return de = !0, !0;
    if (typeof chrome < "u" && ((e = chrome.runtime) != null && e.getPlatformInfo)) {
      const a = await new Promise((t) => {
        try {
          chrome.runtime.getPlatformInfo((i) => t(i || null));
        } catch {
          t(null);
        }
      });
      if ((a == null ? void 0 : a.os) === "android")
        return de = !0, !0;
    }
  } catch {
  }
  return de = !1, !1;
}
async function Y() {
  if (me) return me;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_window_id");
    e != null && e.agp_active_posting_window_id && (me = e.agp_active_posting_window_id);
  } catch {
  }
  return me;
}
async function ue(e) {
  me = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_window_id: e }) : await chrome.storage.local.remove("agp_active_posting_window_id");
  } catch {
  }
}
async function ae() {
  if (se) return se;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_tab_id");
    e != null && e.agp_active_posting_tab_id && (se = e.agp_active_posting_tab_id);
  } catch {
  }
  return se;
}
async function O(e) {
  se = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_tab_id: e }) : await chrome.storage.local.remove("agp_active_posting_tab_id");
  } catch {
  }
}
let z = null, Ee = 0, we = 0, Se = !1, ce = "";
const M = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Set();
async function Ut(e) {
  var t;
  const a = { width: 960, height: 720, top: 60, left: 60 };
  if (!e || !((t = chrome.windows) != null && t.get)) return a;
  try {
    const i = await chrome.windows.get(e);
    return {
      width: typeof i.width == "number" && i.width >= 360 ? i.width : a.width,
      height: typeof i.height == "number" && i.height >= 400 ? i.height : a.height,
      top: typeof i.top == "number" ? i.top : a.top,
      left: typeof i.left == "number" ? i.left : a.left
    };
  } catch {
    return a;
  }
}
async function $(e) {
  try {
    const a = { agp_last_heartbeat_at: Date.now() };
    e && (a.agp_last_heartbeat_tab_id = e), await chrome.storage.local.set(a);
  } catch {
  }
}
async function Ot() {
  try {
    const e = await chrome.storage.local.get("agp_last_heartbeat_at");
    return Number((e == null ? void 0 : e.agp_last_heartbeat_at) || 0);
  } catch {
    return 0;
  }
}
async function Rt() {
  if (we > 0) return we;
  try {
    const e = await chrome.storage.local.get("agp_tab_nav_count");
    typeof (e == null ? void 0 : e.agp_tab_nav_count) == "number" && (we = e.agp_tab_nav_count);
  } catch {
  }
  return we;
}
async function H(e) {
  we = e;
  try {
    await chrome.storage.local.set({ agp_tab_nav_count: e });
  } catch {
  }
}
async function x() {
  return z && Date.now() - Ee < 25e3 || (Ee = Date.now(), z = ze().finally(() => {
    z = null, Ee = 0;
  })), z;
}
async function ze() {
  var R, k, K, P;
  const e = await A();
  if (!e.isRunning || e.isPaused)
    return;
  const a = await F(), t = ve(a);
  if (!t) {
    const h = await Y(), _ = await ae();
    if (h) {
      V.add(h), _ && M.add(_);
      try {
        await chrome.windows.remove(h);
      } catch {
      }
      setTimeout(() => {
        V.delete(h), _ && M.delete(_);
      }, 3e3), await ue(null), await O(null);
    } else if (_) {
      M.add(_);
      try {
        await chrome.tabs.remove(_);
      } catch {
      }
      setTimeout(() => M.delete(_), 3e3), await O(null);
    }
    await H(0);
    const N = await A();
    await G({
      ...N,
      isRunning: !1,
      isPaused: !1,
      currentItemId: null,
      activeTabId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0
    }), await X("Queue Completed", "All eligible items in the posting queue have been processed."), await D.success("queue", "Queue session completed successfully"), await ne("QUEUE_COMPLETED", { totalProcessed: a.length });
    return;
  }
  const [i, s] = await Promise.all([Q(), re()]);
  let l = i.find(
    (h) => h.id === t.groupId || h.groupId && t.groupId && h.groupId.toLowerCase() === t.groupId.toLowerCase() || h.url && t.groupId && h.url.includes(t.groupId)
  ), d = t.groupUrl || (l == null ? void 0 : l.url) || "";
  if (!d && t.groupId && !t.groupId.startsWith("grp_") && !t.groupId.startsWith("queue_") && (d = t.groupId.startsWith("http") ? t.groupId : `https://www.facebook.com/groups/${t.groupId}/`), !d || d.includes("/groups/grp_") || !d.includes("facebook.com")) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${d}" for item ${t.id}. Skipping...`), await Ue(t.id), await ze();
    return;
  }
  const p = l || {
    id: t.groupId,
    name: t.groupName || "Facebook Group",
    url: d,
    groupId: t.groupId,
    category: "General",
    enabled: !0,
    status: "READY",
    postCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  p.url = d;
  let w = s.find((h) => h.id === t.postId) || s[0];
  w || (w = {
    id: t.postId || "post_default",
    title: "Facebook Group Listing",
    productName: "Facebook Group Listing",
    caption: t.caption || "",
    description: t.caption || "",
    images: t.media || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }), await ie(t.id, "IN_PROGRESS"), await $();
  let m;
  const S = await he(), b = S ? 12 : 20, C = await Rt(), o = S ? null : await Y();
  let r = !1, u;
  if (o && !S && ((R = chrome.windows) != null && R.get))
    try {
      const h = await chrome.windows.get(o, { populate: !0 });
      h && h.id && (r = !0, u = h.type);
    } catch {
      r = !1, await ue(null), await O(null);
    }
  const n = await ae();
  let f = null, c = null;
  const y = Se || n !== null && C >= b;
  if (Se = !1, n && y && (f = n, console.log(`[AGP:Worker] Recycling automation tab #${n} after ${C} navigations to prevent memory bloat/OOM.`), await O(null), await H(0)), n && !y && (S || r))
    try {
      const h = await chrome.tabs.get(n), _ = S || r && o && h.windowId === o;
      if (h && h.id && !h.discarded && _) {
        m = h.id, se = m, await H(C + 1);
        const N = await A();
        await G({
          ...N,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          activeTabId: m,
          expectedGroupId: p.groupId || p.id,
          expectedGroupName: p.name,
          expectedGroupUrl: p.url,
          currentGroupMatch: !0
        }), ce = h.url || "", await chrome.tabs.update(m, { url: p.url, active: !0 }), await ge(m, 12e3), chrome.tabs.sendMessage(m, { type: "AGP_NAVIGATE_TO_GROUP", url: p.url, itemId: t.id }).catch(() => {
        });
      } else
        h != null && h.id && h.discarded && (f = h.id), await O(null);
    } catch {
      await O(null);
    }
  const E = S ? null : await Y();
  if (!m && !S && r && E && u === "normal")
    try {
      const h = await A();
      await G({
        ...h,
        isRunning: !0,
        isPaused: !1,
        currentItemId: t.id,
        expectedGroupId: p.groupId || p.id,
        expectedGroupName: p.name,
        expectedGroupUrl: p.url,
        currentGroupMatch: !0
      });
      const _ = await chrome.tabs.create({
        windowId: E,
        url: p.url,
        active: !0
      });
      _.windowId === E && _.id && (m = _.id, await O(m), await H(1), await G({
        ...await A(),
        activeTabId: m,
        currentItemId: t.id
      }), ce = "", await ge(m, 12e3));
    } catch (h) {
      console.warn("[AGP:Worker] Failed to create tab inside dedicated window:", h);
    }
  if (!m && !S && ((k = chrome.windows) != null && k.create)) {
    const h = await Ut(o), _ = !r;
    r && o && (c = o);
    for (const N of ["popup", "normal"])
      try {
        const te = await A();
        await G({
          ...te,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          expectedGroupId: p.groupId || p.id,
          expectedGroupName: p.name,
          expectedGroupUrl: p.url,
          currentGroupMatch: !0
        });
        const U = await chrome.windows.create({
          url: p.url,
          type: N,
          width: h.width,
          height: h.height,
          top: h.top,
          left: h.left,
          focused: _
        });
        if (U != null && U.id && await ue(U.id), U != null && U.tabs && U.tabs.length > 0 ? m = U.tabs[0].id : U != null && U.id && (m = (K = (await chrome.tabs.query({ windowId: U.id }))[0]) == null ? void 0 : K.id), m) {
          await O(m), await H(1), await G({
            ...await A(),
            activeTabId: m,
            currentItemId: t.id
          }), ce = "", await ge(m, 12e3);
          break;
        }
      } catch (te) {
        console.warn(`[AGP:Worker] Dedicated ${N} window creation attempt failed:`, te);
      }
  }
  if (!m && (S || !((P = chrome.windows) != null && P.create)))
    try {
      const h = await A();
      await G({
        ...h,
        isRunning: !0,
        isPaused: !1,
        currentItemId: t.id,
        expectedGroupId: p.groupId || p.id,
        expectedGroupName: p.name,
        expectedGroupUrl: p.url,
        currentGroupMatch: !0
      }), m = (await chrome.tabs.create({ url: p.url, active: !0 })).id, await O(m ?? null), await H(1), m && (await G({
        ...await A(),
        activeTabId: m,
        currentItemId: t.id
      }), ce = "", await ge(m, 12e3));
    } catch (h) {
      console.error("[AGP:Worker] Failed to create group tab:", h);
    }
  const I = await Y();
  c && c !== I ? (V.add(c), f && M.add(f), chrome.windows.remove(c).catch(() => {
  }).finally(() => {
    setTimeout(() => {
      V.delete(c), f && M.delete(f);
    }, 4e3);
  })) : f && f !== m && (M.add(f), chrome.tabs.remove(f).catch(() => {
  }).finally(() => {
    setTimeout(() => M.delete(f), 4e3);
  }));
  const g = await A();
  await G({
    ...g,
    isRunning: !0,
    isPaused: !1,
    currentItemId: t.id,
    activeTabId: m ?? null,
    expectedGroupId: p.groupId || p.id,
    expectedGroupName: p.name,
    expectedGroupUrl: p.url,
    currentGroupMatch: !0
  }), await $(m), D.info("queue", `Opening group: ${p.name} (${p.url})`).catch(() => {
  }), X("Group Opened", `Review your prepared post for: ${p.name}`).catch(() => {
  }), ne("POST_READY", { groupId: p.id, postId: w.id, groupName: p.name }).catch(() => {
  });
}
let ee = null, le = null;
async function ge(e, a = 15e3) {
  const t = ce;
  ce = "";
  const i = Date.now();
  let s = !1, l = 0;
  for (; Date.now() - i < a; ) {
    try {
      const d = await chrome.tabs.get(e), p = !!(t && d.url && d.url !== t);
      if (d.status === "loading")
        s = !0, l = 0;
      else if (d.status === "complete" && (!t || s || p || Date.now() - i >= 1600)) {
        if (!l)
          l = Date.now();
        else if (Date.now() - l >= 400)
          return;
      }
    } catch {
      return;
    }
    await new Promise((d) => setTimeout(d, 180));
  }
}
async function kt() {
  var s, l, d;
  const e = {
    state: "DISCOVERING",
    foundCount: 0,
    importedCount: 0,
    duplicateCount: 0,
    errorCount: 0,
    outcome: "PARTIAL",
    message: "Opening Facebook sync tab...",
    lastDiscoveredAt: Date.now()
  };
  await J(e);
  let a = null, t = null, i = null;
  try {
    const p = "https://www.facebook.com/groups/joins/?nav_source=tab", w = await he();
    if (!w)
      try {
        if (chrome.windows && chrome.windows.create) {
          const r = await chrome.windows.create({
            url: p,
            type: "popup",
            width: 520,
            height: 680,
            top: 80,
            left: 80,
            focused: !1
          });
          r && r.type === "popup" && r.id && (a = r.id, ee = a), r != null && r.tabs && r.tabs.length > 0 ? i = r.tabs[0].id ?? null : a && (i = ((s = (await chrome.tabs.query({ windowId: a }))[0]) == null ? void 0 : s.id) ?? null);
        }
      } catch (r) {
        console.warn("[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):", r);
      }
    if (i || (i = (await chrome.tabs.create({ url: p, active: !0 })).id ?? null, t = i, le = i), !i)
      throw new Error("Failed to resolve Facebook tab for group sync.");
    console.log(`[AGP:Worker] Facebook sync target ready (Win #${a}, Tab #${i}, Mobile: ${w})`), await ge(i, 16e3), await new Promise((r) => setTimeout(r, 450));
    let m = !1;
    for (let r = 0; r < 8 && (m = await Ae(i), !m); r++)
      await new Promise((u) => setTimeout(u, 400));
    await J({
      state: "DISCOVERING",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: "PARTIAL",
      message: "Scanning Facebook joined groups...",
      lastDiscoveredAt: Date.now()
    });
    let b = await new Promise((r) => {
      let u = !1, n = null, f = null;
      const c = (I) => {
        if (!u) {
          u = !0, n && clearTimeout(n), f && clearInterval(f);
          try {
            chrome.runtime.onMessage.removeListener(y);
          } catch {
          }
          try {
            chrome.tabs.onRemoved.removeListener(E);
          } catch {
          }
          r(I);
        }
      }, y = (I, g) => {
        (I == null ? void 0 : I.type) === "GROUP_DISCOVERY_FINISHED" && (!g.tab || g.tab.id === i) && (I.payload ? c({ success: !0, payload: I.payload }) : c({ success: !1, error: I.error || "Discovery finished without payload" }));
      }, E = (I) => {
        I === i && c({ success: !1, tabClosedEarly: !0, error: "Sync window was closed before scan completed" });
      };
      chrome.runtime.onMessage.addListener(y), chrome.tabs.onRemoved.addListener(E), n = setTimeout(() => {
        c({ success: !1, timedOut: !0, error: "Discovery scan timed out after 3 minutes" });
      }, 18e4), f = setInterval(() => {
        chrome.tabs.sendMessage(i, { type: "GET_DEBUG_METRICS" }, () => {
          chrome.runtime.lastError;
        });
      }, 6e3), chrome.tabs.sendMessage(i, { type: "START_GROUP_DISCOVERY", asyncMode: !0 }, async (I) => {
        (chrome.runtime.lastError || !(I != null && I.success)) && (await Ae(i), chrome.tabs.sendMessage(i, { type: "START_GROUP_DISCOVERY", asyncMode: !0 }, (g) => {
          var R;
          (chrome.runtime.lastError || !(g != null && g.success)) && c({
            success: !1,
            error: ((R = chrome.runtime.lastError) == null ? void 0 : R.message) || (g == null ? void 0 : g.error) || "Could not start discovery on Facebook tab"
          });
        }));
      });
    });
    if (a) {
      try {
        await chrome.windows.remove(a);
      } catch (r) {
        console.warn("[AGP:Worker] Popup window auto-close note:", r);
      }
      ee = null;
    } else if (t) {
      try {
        await chrome.tabs.remove(t);
      } catch (r) {
        console.warn("[AGP:Worker] Sync tab auto-close note:", r);
      }
      le = null;
    }
    if (!(b != null && b.success)) {
      const r = await Q();
      (b != null && b.tabClosedEarly || b != null && b.timedOut) && r.length > 0 && (b = {
        success: !0,
        payload: {
          groups: [],
          totalFoundOnPage: r.length,
          isPartial: !0,
          outcome: "PARTIAL",
          completionReason: b.tabClosedEarly ? "USER_CANCELLED" : "STAGNANT_TIMEOUT"
        }
      });
    }
    if (b != null && b.success && b.payload) {
      const r = b.payload, u = r.groups || [], n = r.profile, f = (n == null ? void 0 : n.userId) || (n == null ? void 0 : n.name) || void 0, c = await B(), y = ((n == null ? void 0 : n.name) || (c == null ? void 0 : c.name) || "").trim();
      c != null && c.name && (n != null && n.name) && c.name.trim().toLowerCase() !== n.name.trim().toLowerCase() && console.log(`[AGP:Worker] Account changed from "${c.name}" to "${n.name}". Isolated storage.`);
      const E = await He(u, {
        syncMode: "merge",
        accountContext: f
      }), I = {
        isLoggedIn: !!(n != null && n.isLoggedIn || n != null && n.name),
        name: y || "Facebook User",
        profileUrl: (n == null ? void 0 : n.profileUrl) || (c == null ? void 0 : c.profileUrl) || "https://www.facebook.com",
        avatarUrl: (n == null ? void 0 : n.avatarUrl) || (c == null ? void 0 : c.avatarUrl) || "",
        userId: (n == null ? void 0 : n.userId) || (c == null ? void 0 : c.userId) || "",
        totalGroupsCount: E.totalStored,
        lastSyncedAt: Date.now()
      };
      await fe(I);
      const g = r.outcome || (r.isPartial ? "PARTIAL" : "COMPLETE"), R = r.completionReason || (g === "COMPLETE" ? "TARGET_REACHED" : "STAGNANT_TIMEOUT");
      let k = "";
      g === "COMPLETE" ? k = `${E.totalStored} verified groups found — scan complete.` : k = `${E.totalStored} verified groups found — Facebook did not expose the complete list.`;
      const K = {
        state: g === "COMPLETE" ? "DISCOVERY_COMPLETE" : "DISCOVERY_PARTIAL",
        foundCount: r.totalFoundOnPage || E.totalStored,
        importedCount: E.imported,
        duplicateCount: E.duplicates,
        errorCount: 0,
        outcome: g,
        completionReason: R,
        targetCount: ((l = r.debugMetrics) == null ? void 0 : l.targetCount) ?? null,
        targetCountStatus: ((d = r.debugMetrics) == null ? void 0 : d.targetCountStatus) ?? "UNAVAILABLE",
        debugMetrics: r.debugMetrics,
        message: k,
        lastDiscoveredAt: Date.now()
      };
      return await J(K), g === "COMPLETE" ? (await X("Facebook Groups Synced", k), await D.success("dashboard", k)) : (await X("Facebook Groups Synced (Partial)", k), await D.info("dashboard", k)), K;
    }
    const o = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: (b == null ? void 0 : b.error) || "Facebook group discovery failed.",
      lastDiscoveredAt: Date.now()
    };
    return await J(o), o;
  } catch (p) {
    if (a) {
      try {
        await chrome.windows.remove(a);
      } catch {
      }
      ee = null;
    } else if (t) {
      try {
        await chrome.tabs.remove(t);
      } catch {
      }
      le = null;
    }
    const m = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: `Discovery error: ${p instanceof Error ? p.message : String(p)}`,
      lastDiscoveredAt: Date.now()
    };
    return await J(m), m;
  }
}
chrome.runtime.onMessage.addListener((e, a, t) => ((async () => {
  var i, s, l, d, p, w, m, S, b, C;
  try {
    switch (e.type) {
      case "START_GROUP_DISCOVERY": {
        const o = await kt();
        t({ success: !0, progress: o });
        break;
      }
      case "CANCEL_GROUP_DISCOVERY": {
        if (ee) {
          try {
            await chrome.windows.remove(ee);
          } catch {
          }
          ee = null;
        }
        if (le) {
          try {
            await chrome.tabs.remove(le);
          } catch {
          }
          le = null;
        }
        await J({
          state: "DISCOVERY_PARTIAL",
          foundCount: 0,
          importedCount: 0,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "CANCELLED",
          completionReason: "USER_CANCELLED",
          message: "Discovery cancelled by user.",
          lastDiscoveredAt: Date.now()
        }), t({ success: !0 });
        break;
      }
      case "GET_DISCOVERY_STATUS": {
        const o = await Me();
        t({ success: !0, progress: o });
        break;
      }
      case "ENSURE_FB_CONTENT_SCRIPT": {
        const o = e.payload;
        let r = o == null ? void 0 : o.tabId;
        if (!r) {
          const [u] = await chrome.tabs.query({ active: !0, currentWindow: !0 });
          u != null && u.id && ((i = u.url) != null && i.includes("facebook.com")) && (r = u.id);
        }
        if (r) {
          const u = await Ae(r);
          u && chrome.tabs.sendMessage(r, { type: "AGP_ENSURE_SEARCH_DOCK" }, () => {
            chrome.runtime.lastError;
          }), t({ success: u });
        } else
          t({ success: !1, error: "No Facebook tab found" });
        break;
      }
      case "GROUP_BATCH_DISCOVERED": {
        const o = e.payload;
        if (o && o.liveGroups && Array.isArray(o.liveGroups)) {
          if (o.profile && o.profile.isLoggedIn && o.profile.name) {
            const r = await B();
            (!r || !r.name || r.name === "Facebook User") && await fe({
              isLoggedIn: !0,
              name: o.profile.name,
              profileUrl: o.profile.profileUrl || "https://www.facebook.com",
              avatarUrl: o.profile.avatarUrl || "",
              userId: o.profile.userId || "",
              totalGroupsCount: o.verifiedCount || o.liveGroups.length,
              lastSyncedAt: Date.now()
            });
          }
          try {
            await He(o.liveGroups, {
              syncMode: "merge",
              accountContext: o.accountContext
            });
          } catch (r) {
            console.warn("[AGP:Worker] Live batch merge warning:", r);
          }
          await J({
            state: "DISCOVERING",
            foundCount: o.verifiedCount || o.liveGroups.length,
            importedCount: o.verifiedCount || o.liveGroups.length,
            duplicateCount: o.duplicatesRemoved || 0,
            errorCount: 0,
            outcome: "PARTIAL",
            debugMetrics: o.debugMetrics,
            message: `Scanning Facebook Groups... ${o.verifiedCount || o.liveGroups.length} verified groups discovered`,
            lastDiscoveredAt: Date.now()
          });
        }
        t({ success: !0 });
        break;
      }
      case "GROUP_DISCOVERY_PROGRESS": {
        const o = e.payload;
        o && typeof o.foundCount == "number" && await J({
          state: "DISCOVERING",
          foundCount: o.foundCount,
          importedCount: o.foundCount,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "PARTIAL",
          debugMetrics: o.debugMetrics,
          message: o.status || `Scanning Facebook Groups... ${o.foundCount} verified groups discovered`,
          lastDiscoveredAt: Date.now()
        }), t({ success: !0 });
        break;
      }
      case "GET_QUEUE_STATE": {
        const [o, r] = await Promise.all([F(), A()]), u = bt(o);
        t({ success: !0, queue: o, state: r, stats: u });
        break;
      }
      case "DETECT_FB_SESSION": {
        const r = (await chrome.tabs.query({})).find((u) => u.url && u.url.includes("facebook.com"));
        if (r && r.id)
          return await (async () => {
            chrome.tabs.sendMessage(r.id, { type: "GET_FACEBOOK_USER_INFO" }, async (n) => {
              const f = await Q();
              if (chrome.runtime.lastError || !n) {
                if (chrome.scripting && r.id)
                  try {
                    await chrome.scripting.executeScript({
                      target: { tabId: r.id },
                      files: ["facebook-content.js"]
                    }), setTimeout(() => {
                      chrome.tabs.sendMessage(r.id, { type: "GET_FACEBOOK_USER_INFO" }, async (y) => {
                        if (y && y.profile && y.profile.isLoggedIn) {
                          const E = {
                            isLoggedIn: !0,
                            name: y.profile.name,
                            profileUrl: y.profile.profileUrl,
                            avatarUrl: y.profile.avatarUrl,
                            userId: y.profile.userId,
                            totalGroupsCount: f.length,
                            lastSyncedAt: Date.now()
                          };
                          await fe(E), t({ success: !0, account: E });
                        } else {
                          const E = await B();
                          t({ success: !0, account: E });
                        }
                      });
                    }, 400);
                    return;
                  } catch {
                  }
                const c = await B();
                t({ success: !0, account: c });
                return;
              }
              if (n && n.profile && n.profile.isLoggedIn) {
                const c = {
                  isLoggedIn: !0,
                  name: n.profile.name,
                  profileUrl: n.profile.profileUrl,
                  avatarUrl: n.profile.avatarUrl,
                  userId: n.profile.userId,
                  totalGroupsCount: f.length,
                  lastSyncedAt: Date.now()
                };
                await fe(c), t({ success: !0, account: c });
              } else {
                const c = await B();
                t({ success: !0, account: c });
              }
            });
          })(), !0;
        {
          const u = await B();
          t({ success: !0, account: u });
        }
        break;
      }
      case "FB_USER_PROFILE_DETECTED": {
        const o = e.payload;
        if (o && o.name) {
          const r = await B();
          await fe({
            isLoggedIn: !0,
            name: o.name,
            profileUrl: o.profileUrl,
            avatarUrl: o.avatarUrl,
            userId: o.userId,
            totalGroupsCount: (r == null ? void 0 : r.totalGroupsCount) || 0,
            lastSyncedAt: Date.now()
          });
        }
        t({ success: !0 });
        break;
      }
      case "START_QUEUE": {
        const [o, r] = await Promise.all([A(), F()]);
        if (o.currentItemId) {
          const u = r.find((n) => n.id === o.currentItemId);
          u && (u.status === "IN_PROGRESS" || u.status === "WAITING_FOR_USER") && await ie(u.id, "READY");
        }
        await G({
          ...o,
          isRunning: !0,
          isPaused: !1,
          currentItemId: null,
          sessionStartedAt: Date.now()
        }), await $(), await D.info("queue", "Queue execution started"), await ne("QUEUE_STARTED", {}), t({ success: !0 }), x().catch((u) => console.warn("[AGP:Worker] Start queue error:", u));
        break;
      }
      case "PAUSE_QUEUE": {
        const o = await A();
        await G({ ...o, isPaused: !0 }), await D.info("queue", "Queue execution paused"), await X("Queue Paused", "Posting queue has been paused by user."), t({ success: !0 });
        break;
      }
      case "RESUME_QUEUE": {
        const [o, r] = await Promise.all([A(), F()]);
        if (o.currentItemId) {
          const u = r.find((n) => n.id === o.currentItemId);
          if (u && (u.status === "IN_PROGRESS" || u.status === "WAITING_FOR_USER")) {
            let n = !1;
            if (o.activeTabId)
              try {
                const f = await chrome.tabs.get(o.activeTabId);
                n = !!(f && !f.discarded);
              } catch {
                n = !1;
              }
            n || await ie(u.id, "READY");
          }
        }
        await G({ ...o, isPaused: !1, isRunning: !0 }), await $(), await D.info("queue", "Queue execution resumed"), t({ success: !0 }), x().catch((u) => console.warn("[AGP:Worker] Resume error:", u));
        break;
      }
      case "CREATE_AND_START_QUEUE": {
        const o = e.payload;
        if (o && Array.isArray(o.groupIds) && o.postId) {
          await Je(!0);
          const r = await oe(), u = typeof o.delaySec == "number" && o.delaySec >= 0 ? o.delaySec : 0;
          await Ve({
            queue: { ...r.queue, delayBetweenItemsSec: u }
          });
          const n = await Y();
          if (n) {
            V.add(n);
            try {
              await chrome.windows.remove(n);
            } catch {
            }
            setTimeout(() => V.delete(n), 3e3);
          }
          const f = await ae();
          if (f) {
            M.add(f);
            try {
              await chrome.tabs.remove(f);
            } catch {
            }
            setTimeout(() => M.delete(f), 2e3);
          }
          if (await ue(null), await O(null), await H(0), o.groups && o.groups.length > 0)
            try {
              const y = await Q(), E = new Map(y.map((I) => [I.groupId ? I.groupId.toLowerCase() : I.id.toLowerCase(), I]));
              for (const I of o.groups) {
                const g = I.groupId ? I.groupId.toLowerCase() : I.id.toLowerCase();
                E.has(g) || (y.push(I), E.set(g, I));
              }
              await _e(y);
            } catch (y) {
              console.warn("[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:", y);
            }
          if (o.post)
            try {
              const y = await re(), E = [o.post, ...y.filter((I) => I.id !== o.post.id)];
              E.length > 15 && (E.length = 15), await nt(E);
            } catch (y) {
              console.warn("[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:", y);
            }
          await yt(o.groupIds, o.postId, "READY", o.groups, o.post);
          const c = await A();
          await G({
            ...c,
            isRunning: !0,
            isPaused: !1,
            currentItemId: null,
            activeTabId: null,
            sessionStartedAt: Date.now()
          }), await $(), await D.info("queue", `Sequential posting queue created for ${o.groupIds.length} groups`), await ne("QUEUE_STARTED", { count: o.groupIds.length }), t({ success: !0, count: o.groupIds.length }), x().catch((y) => {
            console.error("[AGP:Worker] Error executing first queue item:", y);
          });
        } else
          t({ success: !1, error: "Invalid payload for CREATE_AND_START_QUEUE" });
        break;
      }
      case "STOP_QUEUE": {
        const o = await Y(), r = await ae();
        if (o) {
          V.add(o), r && M.add(r);
          try {
            await chrome.windows.remove(o);
          } catch {
          }
          setTimeout(() => {
            V.delete(o), r && M.delete(r);
          }, 3e3), await ue(null), await O(null);
        } else if (r) {
          M.add(r);
          try {
            await chrome.tabs.remove(r);
          } catch {
          }
          setTimeout(() => M.delete(r), 3e3), await O(null);
        }
        await H(0);
        const u = await A();
        await G({
          ...u,
          isRunning: !1,
          isPaused: !1,
          currentItemId: null,
          activeTabId: null,
          expectedGroupId: null,
          expectedGroupName: null,
          expectedGroupUrl: null,
          pacingDelayRemaining: 0
        }), await D.info("queue", "Queue execution stopped by user"), t({ success: !0 });
        break;
      }
      case "MARK_AS_POSTED": {
        const [o, r] = await Promise.all([A(), F()]), u = e.payload, n = (u == null ? void 0 : u.itemId) || o.currentItemId;
        if (!n) {
          t({ success: !1, error: "No active item to mark as posted" });
          return;
        }
        const f = r.find((g) => g.id === n);
        if (!f || f.status === "POSTED" || f.status === "SKIPPED") {
          t({ success: !0, alreadyHandled: !0 });
          return;
        }
        const c = Array.isArray(u == null ? void 0 : u.additionalItemIds) ? u.additionalItemIds : [], y = [n, ...c.filter((g) => g && g !== n)];
        await Et(y), await $(), c.length > 0 && console.log(`[AGP:Worker] Multi-group cross-post: batch-marked ${c.length} extra groups as POSTED.`), X("Post Completed", "Group marked as posted.").catch(() => {
        }), ne("POST_MARKED_POSTED", { itemId: n, additionalCount: c.length }).catch(() => {
        });
        const E = await A();
        await G({ ...E, currentItemId: null }), t({ success: !0 });
        const I = await oe();
        !E.isPaused && E.isRunning && (async () => {
          try {
            I.queue.delayBetweenItemsSec > 0 && await Dt(I.queue.delayBetweenItemsSec);
            const g = await A();
            g.isRunning && !g.isPaused && await x();
          } catch (g) {
            console.error("[AGP:Worker] Error advancing after MARK_AS_POSTED:", g);
          }
        })();
        break;
      }
      case "SKIP_CURRENT_ITEM": {
        const [o, r] = await Promise.all([A(), F()]), u = e.payload, n = (u == null ? void 0 : u.itemId) || o.currentItemId;
        if (!n) {
          t({ success: !1, error: "No active item to skip" });
          return;
        }
        const f = r.find((E) => E.id === n);
        if (!f || f.status === "POSTED" || f.status === "SKIPPED") {
          t({ success: !0, alreadyHandled: !0 });
          return;
        }
        const c = (u == null ? void 0 : u.reason) || "Auto-skipped (posting unavailable or wrong group)";
        await Ue(n, c), await $(), ne("POST_SKIPPED", { itemId: n, reason: c }).catch(() => {
        });
        const y = await A();
        await G({ ...y, currentItemId: null }), t({ success: !0 }), !y.isPaused && y.isRunning && x().catch((E) => {
          console.error("[AGP:Worker] Error advancing after SKIP_CURRENT_ITEM:", E);
        });
        break;
      }
      case "RETRY_CURRENT_ITEM": {
        const o = e.payload, r = await A(), u = (o == null ? void 0 : o.itemId) || r.currentItemId;
        if (!u) {
          t({ success: !1, error: "No item specified to retry" });
          return;
        }
        try {
          await ie(u, "READY"), await G({ ...r, isRunning: !0, isPaused: !1, currentItemId: null }), t({ success: !0 }), x().catch((n) => console.warn("[AGP:Worker] Retry advance error:", n));
        } catch (n) {
          t({ success: !1, error: n instanceof Error ? n.message : String(n) });
        }
        break;
      }
      case "UPDATE_QUEUE_ITEM_CAPTION": {
        const o = e.payload;
        if (o != null && o.itemId && o.caption !== void 0) {
          const u = (await F()).map((n) => n.id === o.itemId ? { ...n, caption: o.caption } : n);
          await Pe(u);
        }
        t({ success: !0 });
        break;
      }
      case "FB_PAGE_DETECTED": {
        await $((s = a.tab) == null ? void 0 : s.id);
        const o = await A();
        if (o.currentItemId)
          try {
            const u = (await F()).find((n) => n.id === o.currentItemId);
            u && (u.status === "READY" || u.status === "PENDING" || u.status === "WAITING_FOR_USER") && await ie(o.currentItemId, "IN_PROGRESS");
          } catch {
          }
        t({ success: !0 });
        break;
      }
      case "GET_ACTIVE_POST_FOR_TAB": {
        const o = await Y(), r = await ae(), u = await A(), n = ((l = a.tab) == null ? void 0 : l.url) || ((d = e.payload) == null ? void 0 : d.url) || "", f = await he(), c = (u.expectedGroupId || "").replace(/^grp_/, "").toLowerCase(), y = !!(f && u.isRunning && !u.isPaused && c && n.toLowerCase().includes(c));
        if (!!!(a.tab && (a.tab.id === r || o && a.tab.windowId === o || a.tab.id === u.activeTabId || y))) {
          t({ success: !0, payload: null, isUserTab: !0 });
          return;
        }
        await $((p = a.tab) == null ? void 0 : p.id);
        const [I, g, R, k, K] = await Promise.all([
          F(),
          A(),
          Q(),
          re(),
          Qe()
        ]);
        let P = g.currentItemId && I.find((T) => T.id === g.currentItemId) || null;
        if (P && (P.status === "POSTED" || P.status === "SKIPPED") && (P = null), !P && n) {
          const T = R.find((L) => L.groupId && n.includes(L.groupId) || L.url && n.includes(L.url));
          T && (P = I.find((L) => L.groupId === T.id && (L.status === "READY" || L.status === "IN_PROGRESS" || L.status === "WAITING_FOR_USER")) || null);
        }
        if (!P && g.isRunning && !g.isPaused && (P = I.find((T) => T.status === "IN_PROGRESS" || T.status === "WAITING_FOR_USER") || ve(I)), !P) {
          t({ success: !0, payload: null });
          return;
        }
        const h = R.find((T) => T.id === P.groupId) || null, _ = k.find((T) => T.id === P.postId) || k[0] || null;
        let N = "";
        if (P.caption)
          N = Z(P.caption);
        else if (_ != null && _.caption)
          N = Z(_.caption);
        else if (_ != null && _.description)
          N = Z(_.description);
        else if (_) {
          const T = _.templateId ? K.find((L) => L.id === _.templateId) : void 0;
          N = Z(St(_, T == null ? void 0 : T.content));
        }
        N = Tt(N);
        let te = !0;
        if (h && n)
          if (!!(a.tab && (a.tab.id === u.activeTabId || a.tab.id === r || o && a.tab.windowId === o)))
            te = !0;
          else {
            const L = (h.groupId || "").replace(/^grp_/, "").toLowerCase().trim(), ye = (h.url || "").toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), Ge = n.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), at = L ? Ge.includes(L) : !1, ot = ye ? Ge.includes(ye) || ye.includes(Ge) : !1;
            (L || ye) && (te = !!(at || ot));
          }
        const U = I.findIndex((T) => T.id === P.id) + 1, Oe = I.filter((T) => T.status === "POSTED").length, Xe = I.filter((T) => T.id !== P.id && (T.status === "READY" || T.status === "PENDING")).slice(0, 30).map((T) => ({
          id: T.id,
          groupId: T.groupId,
          groupName: T.groupName,
          groupUrl: T.groupUrl
        })), Ce = await oe(), et = ((w = Ce == null ? void 0 : Ce.queue) == null ? void 0 : w.multiGroupBatchSize) || 9, tt = {
          queueItem: P,
          group: h,
          post: _,
          caption: N,
          formattedPost: N,
          media: P.media || (_ == null ? void 0 : _.images) || [],
          queueIndex: U > 0 ? U : 1,
          totalQueueItems: I.length,
          postedCount: Oe,
          isGroupMatch: te,
          expectedGroupName: h ? h.name : "Expected Group",
          expectedGroupUrl: h ? h.url : "",
          upcomingQueueItems: Xe,
          multiGroupBatchSize: et
        };
        t({ success: !0, payload: tt });
        break;
      }
      case "OPEN_DASHBOARD": {
        let o = "src/pages/dashboard/index.html";
        try {
          const n = chrome.runtime.getURL("dist/src/pages/dashboard/index.html");
          (await fetch(n, { method: "HEAD" })).ok && (o = "dist/src/pages/dashboard/index.html");
        } catch {
        }
        const r = chrome.runtime.getURL(o), u = await chrome.tabs.query({ url: r });
        u.length > 0 && u[0].id ? await chrome.tabs.update(u[0].id, { active: !0 }) : await chrome.tabs.create({ url: r, active: !0 }), t({ success: !0 });
        break;
      }
      case "FOCUS_POSTING_TAB":
      case "FOCUS_ACTIVE_POSTING_TAB": {
        const o = await he(), r = o ? null : await Y(), u = await ae();
        if (!o && r && ((m = chrome.windows) != null && m.update))
          try {
            await chrome.windows.update(r, { focused: !0 });
          } catch {
          }
        if (u)
          try {
            if (await chrome.tabs.update(u, { active: !0 }), !o && ((S = chrome.windows) != null && S.update)) {
              const n = await chrome.tabs.get(u);
              n.windowId && await chrome.windows.update(n.windowId, { focused: !0 });
            }
          } catch {
          }
        t({ success: !0 });
        break;
      }
      case "GET_DEBUG_METRICS": {
        const o = await Me();
        t({ success: !0, debugMetrics: o.debugMetrics || null });
        break;
      }
      /* ================= AUTO-JOINER HANDLERS ================= */
      case "START_AUTO_JOIN": {
        const o = e.payload || {}, r = mt(o.searchUrl || ""), u = {
          searchUrl: r,
          delaySec: typeof o.delaySec == "number" ? Math.max(0, o.delaySec) : 0,
          maxGroups: typeof o.maxGroups == "number" ? o.maxGroups : 0,
          autoAnswerQuestions: o.autoAnswerQuestions !== !1,
          defaultAnswer: o.defaultAnswer || "Yes, I agree to the group rules and guidelines.",
          saveToGroups: o.saveToGroups !== !1,
          selectedCategory: o.selectedCategory || "Auto Joined"
        };
        await ft(u), await Ne({
          status: "SEARCHING",
          searchUrl: r,
          query: "",
          totalFound: 0,
          joinedCount: 0,
          requestedCount: 0,
          alreadyJoinedCount: 0,
          failedCount: 0,
          skippedCount: 0,
          currentIndex: 0,
          currentGroupName: "",
          countdownSec: 0,
          message: "Navigating to Facebook search page...",
          groups: [],
          startedAt: Date.now()
        }), await chrome.storage.local.set({
          agp_pending_auto_join: {
            active: !0,
            config: u,
            requestedAt: Date.now()
          }
        });
        const n = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        let f = n.find((c) => c.url && c.url.includes("/search"));
        if (!f && n.length > 0 && (f = n[0]), f && f.id) {
          if (await chrome.tabs.update(f.id, { url: r, active: !0 }), !await he() && f.windowId && ((b = chrome.windows) != null && b.update))
            try {
              await chrome.windows.update(f.windowId, { focused: !0 });
            } catch {
            }
        } else
          f = await chrome.tabs.create({ url: r, active: !0 });
        await D.info("background", `Started Auto-Join on: ${r}`), t({ success: !0, tabId: f == null ? void 0 : f.id, searchUrl: r });
        break;
      }
      case "PAUSE_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "PAUSE_AUTO_JOIN" }).catch(() => {
          });
        t({ success: !0 });
        break;
      }
      case "RESUME_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "RESUME_AUTO_JOIN" }).catch(() => {
          });
        t({ success: !0 });
        break;
      }
      case "STOP_AUTO_JOIN": {
        await chrome.storage.local.remove("agp_pending_auto_join");
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "STOP_AUTO_JOIN" }).catch(() => {
          });
        t({ success: !0 });
        break;
      }
      case "GET_AUTO_JOIN_STATE": {
        const o = await pt();
        t({ success: !0, state: o });
        break;
      }
      case "AUTO_JOIN_PROGRESS": {
        const o = e.payload;
        o && await Ne(o), t({ success: !0 });
        break;
      }
      case "AUTO_JOIN_SAVE_GROUPS": {
        const o = e.payload;
        if (o && o.group) {
          const r = await Q();
          if (!r.some(
            (n) => {
              var f;
              return n.groupId && n.groupId.toLowerCase() === ((f = o.group.groupId) == null ? void 0 : f.toLowerCase()) || n.url && o.group.url && n.url.toLowerCase() === o.group.url.toLowerCase();
            }
          )) {
            const n = [...r, o.group];
            await _e(n), await D.success("background", `Auto-joined group saved: "${o.group.name}" (Ready for posting)`), X("Facebook Group Added", `"${o.group.name}" is now saved and ready for posting.`);
          }
        }
        t({ success: !0 });
        break;
      }
      case "KEEPALIVE_PING": {
        await $((C = a.tab) == null ? void 0 : C.id), t({ success: !0, timestamp: Date.now() });
        break;
      }
      default:
        t({ success: !1, error: "Unknown message type" });
    }
  } catch (o) {
    const r = o instanceof Error ? o.message : String(o);
    console.error("[AGP:Background] Handler error:", r), t({ success: !1, error: r });
  }
})(), !0));
var We;
typeof chrome < "u" && ((We = chrome.windows) != null && We.onRemoved) && chrome.windows.onRemoved.addListener(async (e) => {
  if (V.has(e))
    return;
  const a = await Y();
  e === a ? (console.log("[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing."), await ue(null), await O(null), setTimeout(async () => {
    if (z) return;
    const t = await A();
    t.isRunning && !t.isPaused && (console.log("[AGP:Worker] Queue is running; continuing next queue item..."), await x());
  }, 450)) : e === ee && (console.log("[AGP:Worker] Dedicated discovery window closed."), ee = null);
});
chrome.tabs.onRemoved.addListener(async (e) => {
  if (M.has(e))
    return;
  const a = await ae();
  if (e === a) {
    console.log("[AGP:Worker] Posting tab closed. Checking if queue needs auto-recovery..."), await O(null);
    const t = await A();
    t.isRunning && !t.isPaused && setTimeout(async () => {
      if (z) return;
      const i = await A();
      if (i.isRunning && !i.isPaused) {
        const s = await F();
        ve(s) && (console.log("[AGP:Worker] Tab removed during active queue. Auto-recovering to next item..."), await x());
      }
    }, 1e3);
  }
});
let Fe = null;
async function Ze() {
  var e;
  try {
    const a = await A();
    if (!a.isRunning || a.isPaused || z && Date.now() - Ee < 25e3)
      return;
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    const t = await F(), i = ve(t);
    if (!i && !t.some(
      (l) => l.status === "READY" || l.status === "IN_PROGRESS" || l.status === "WAITING_FOR_USER"
    )) {
      console.log("[AGP:Watchdog] All queue items processed. Marking session complete."), await G({ ...a, isRunning: !1, currentItemId: null, activeTabId: null }), await X("Queue Completed", "All eligible items in the posting queue have been processed.");
      return;
    }
    if (!a.currentItemId && i) {
      console.log("[AGP:Watchdog] Queue is active but idle. Triggering next queue item..."), await x();
      return;
    }
    if (a.currentItemId) {
      const s = t.find((o) => o.id === a.currentItemId);
      if (!s) {
        console.warn(`[AGP:Watchdog] Current item ${a.currentItemId} not found in queue. Advancing...`), await x();
        return;
      }
      if (s.status === "POSTED" || s.status === "SKIPPED" || s.status === "FAILED") {
        console.log(`[AGP:Watchdog] Current item ${s.id} already ${s.status}. Advancing to next item...`), await G({ ...a, currentItemId: null }), await x();
        return;
      }
      const l = await Ot(), d = l > 0 && Date.now() - l < 2e4, p = s.startedAt || l || a.sessionStartedAt || 0, w = s.startedAt ? Date.now() - s.startedAt : p ? Date.now() - p : 0, S = (await re()).find((o) => o.id === s.postId), b = !!((e = S == null ? void 0 : S.images) != null && e.some((o) => o.includes("video") || o.includes("data:video") || o.endsWith(".mp4")));
      if (d ? w > (b ? 18e4 : 12e4) : w > 75e3) {
        console.warn(`[AGP:Watchdog] Item ${s.id} stalled for ${Math.round(w / 1e3)}s (>75s). Recycling tab & auto-skipping to keep queue flowing...`), Se = !0, await Ue(s.id, "Watchdog auto-recovery: Response took too long (>75s)"), await G({ ...a, currentItemId: null }), await x();
        return;
      }
      if (a.activeTabId)
        try {
          const o = await chrome.tabs.get(a.activeTabId);
          (!o || o.discarded) && (console.warn("[AGP:Watchdog] Active posting tab is dead or discarded. Auto-recovering next item..."), Se = !0, await O(null), await x());
        } catch {
          console.warn("[AGP:Watchdog] Active posting tab no longer exists. Auto-recovering next item..."), await O(null), await x();
        }
    }
  } catch (a) {
    console.warn("[AGP:Watchdog] Error in watchdog tick:", a);
  }
}
Fe || (Fe = setInterval(Ze, 5e3));
try {
  chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 0.5 });
} catch {
  try {
    chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 1 });
  } catch {
  }
}
chrome.alarms.onAlarm.addListener(async (e) => {
  e.name === "AGP_QUEUE_WATCHDOG" && await Ze();
});
chrome.runtime.onConnect.addListener((e) => {
  e.name === "AGP_QUEUE_KEEPALIVE" && e.onMessage.addListener(async () => {
    await $();
    try {
      e.postMessage({ type: "PONG", timestamp: Date.now() });
    } catch {
    }
  });
});
