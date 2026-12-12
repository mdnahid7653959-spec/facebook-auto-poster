const at = {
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
}, J = {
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
}, Fe = [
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
], P = {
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
}, qe = () => {
  var e;
  return typeof chrome < "u" && !!((e = chrome.storage) != null && e.local);
}, fe = {};
async function F(e, a) {
  if (qe())
    return new Promise((t) => {
      chrome.storage.local.get([e], (r) => {
        if (chrome.runtime.lastError) {
          console.warn(`Storage get error for ${e}:`, chrome.runtime.lastError), t(fe[e] !== void 0 ? fe[e] : a);
          return;
        }
        r && r[e] !== void 0 ? t(r[e]) : t(a);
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
  return fe[e] !== void 0 ? fe[e] : a;
}
async function W(e, a) {
  if (fe[e] = a, qe())
    return new Promise((t, r) => {
      chrome.storage.local.set({ [e]: a }, () => {
        chrome.runtime.lastError ? r(chrome.runtime.lastError) : t();
      });
    });
  try {
    typeof window < "u" && window.localStorage && window.localStorage.setItem(e, JSON.stringify(a));
  } catch (t) {
    console.warn("LocalStorage set failed:", t);
  }
}
function $e(e) {
  return e && e.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi, "_") || "default_account";
}
async function Se() {
  return F(P.ACCOUNT_GROUPS, {});
}
let Oe = !1;
async function ke() {
  const e = await Se(), a = /* @__PURE__ */ new Map(), t = (l) => {
    if (!l || !l.id || he(l)) return;
    const d = (l.groupId || l.url || l.id).toLowerCase();
    if (!a.has(d))
      a.set(d, { ...l });
    else {
      const h = a.get(d);
      l.name && (!h.name || l.name.length > h.name.length) && (h.name = l.name), l.imageUrl && !h.imageUrl && (h.imageUrl = l.imageUrl), l.privacy && l.privacy !== "UNKNOWN" && (h.privacy = l.privacy);
    }
  };
  for (const l of Object.keys(e)) {
    const d = e[l];
    d && Array.isArray(d.groups) && d.groups.forEach(t);
  }
  (await F(P.GROUPS, [])).forEach(t);
  const c = Array.from(a.values());
  return c.filter((l) => l.selected).length > 50 && (c.forEach((l) => {
    l.selected = !1;
  }), Oe || (Oe = !0, ot().catch(() => {
  }))), c;
}
async function ot() {
  var r;
  const e = await Se();
  let a = !1;
  for (const c of Object.keys(e))
    (r = e[c]) != null && r.groups && Array.isArray(e[c].groups) && (e[c].groups = e[c].groups.map((u) => ({ ...u, selected: !1 })), a = !0);
  a && await W(P.ACCOUNT_GROUPS, e);
  const t = await F(P.GROUPS, []);
  if (t.some((c) => c.selected)) {
    const c = t.map((u) => ({ ...u, selected: !1 }));
    await W(P.GROUPS, c);
  }
}
async function K(e) {
  if (e === "all")
    return ke();
  const a = await Q(), t = $e(e || (a == null ? void 0 : a.userId) || (a == null ? void 0 : a.name)), r = await Se();
  if (r[t] && Array.isArray(r[t].groups) && r[t].groups.length > 0) {
    const h = r[t].groups.filter((m) => !he(m));
    if (h.length > 0)
      return h.filter((m) => m.selected).length > 50 && h.forEach((m) => {
        m.selected = !1;
      }), h;
  }
  const u = (await F(P.GROUPS, [])).filter((d) => !he(d));
  if (u.length > 0)
    return u.filter((d) => d.selected).length > 50 && u.forEach((d) => {
      d.selected = !1;
    }), u;
  const l = await ke();
  return l.length > 0 ? l : [];
}
async function _e(e, a) {
  const t = (e || []).filter((d) => !he(d)), r = await Q(), c = $e(a || (r == null ? void 0 : r.userId) || (r == null ? void 0 : r.name)), u = await Se(), l = u[c] || {
    accountContext: c,
    accountInfo: r || { isLoggedIn: !0, name: "Facebook User", lastSyncedAt: Date.now() },
    groups: [],
    lastSyncedAt: Date.now()
  };
  u[c] = {
    ...l,
    groups: t,
    lastSyncedAt: Date.now()
  }, await W(P.ACCOUNT_GROUPS, u), await W(P.GROUPS, t);
}
function he(e) {
  if (!e) return !0;
  const a = (e.name || "").trim().toLowerCase(), t = (e.url || "").trim().toLowerCase();
  if (a.startsWith("unread") || a.includes("commented on") || a.includes("also commented") || a.includes("likes your") || a.includes("liked your") || a.includes("reacted to") || a.includes("shared a post") || a.includes("shared your post") || a.includes("invited you") || a.includes("mentioned you") || a.includes("requested to join") || a.includes("মন্তব্য করেছেন") || a.includes("মতামত দিয়েছেন") || a.includes("লাইক দিয়েছেন") || a.includes("শেয়ার করেছেন") || t.includes("/permalink/") || t.includes("/posts/") || t.includes("/user/") || t.includes("/profile.php") || t.includes("/friends/") || t.includes("/people/") || t.includes("/photos/") || t.includes("/videos/") || t.includes("/events/") || t.includes("/files/") || t.includes("comment_id=") || t.includes("notif_id=") || t.includes("notif_t=") || t.includes("reply_comment_id="))
    return !0;
  const r = /* @__PURE__ */ new Set([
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
  ]), c = a.replace(/\s*group\s*$/i, "").trim();
  return !!(r.has(a) || r.has(c) || e.groupId && r.has(e.groupId.toLowerCase()));
}
async function oe() {
  return F(P.POSTS, []);
}
async function rt(e) {
  await W(P.POSTS, e);
}
async function Be() {
  return F(P.TEMPLATES, Fe);
}
async function M() {
  return F(P.QUEUE, []);
}
async function Te(e) {
  await W(P.QUEUE, e);
}
const it = {
  isRunning: !1,
  isPaused: !1,
  currentItemId: null,
  activeTabId: null,
  sessionStartedAt: null,
  pacingDelayRemaining: 0
};
async function _() {
  return F(P.QUEUE_STATE, it);
}
async function C(e) {
  await W(P.QUEUE_STATE, e);
}
async function Qe() {
  return F(P.HISTORY, []);
}
async function Ke(e) {
  await W(P.HISTORY, e);
}
async function nt(e) {
  const a = await Qe();
  a.unshift(e), a.length > 500 && (a.length = 500), await Ke(a);
}
async function st() {
  return F(P.LOGS, []);
}
async function ct(e) {
  await W(P.LOGS, e);
}
async function ut(e) {
  const a = await st();
  a.unshift(e), a.length > 300 && (a.length = 300), await ct(a);
}
async function ae() {
  const e = await F(P.SETTINGS, J);
  return {
    ...J,
    ...e,
    general: { ...J.general, ...(e == null ? void 0 : e.general) || {} },
    queue: { ...J.queue, ...(e == null ? void 0 : e.queue) || {} },
    ai: { ...J.ai, ...(e == null ? void 0 : e.ai) || {} },
    facebook: { ...J.facebook, ...(e == null ? void 0 : e.facebook) || {} },
    webhook: { ...J.webhook, ...(e == null ? void 0 : e.webhook) || {} }
  };
}
async function Ye(e) {
  const a = await ae(), t = {
    ...a,
    ...e,
    general: { ...a.general, ...e.general || {} },
    queue: { ...a.queue, ...e.queue || {} },
    ai: { ...a.ai, ...e.ai || {} },
    facebook: { ...a.facebook, ...e.facebook || {} },
    webhook: { ...a.webhook, ...e.webhook || {} }
  };
  return await W(P.SETTINGS, t), t;
}
async function Q() {
  return F(P.FACEBOOK_ACCOUNT, null);
}
async function ye(e) {
  await W(P.FACEBOOK_ACCOUNT, e);
}
async function lt() {
  return F(P.AUTO_JOIN_STATE, at);
}
async function Re(e) {
  await W(P.AUTO_JOIN_STATE, e);
}
async function dt(e) {
  await W(P.AUTO_JOIN_CONFIG, e);
}
function Ie(e = "id") {
  const a = Math.random().toString(36).substring(2, 9), t = Date.now().toString(36);
  return `${e}_${t}_${a}`;
}
function Z(e) {
  if (!e) return "";
  if (!e.includes("{") || !e.includes("|")) return e;
  let a = e, t = 0;
  const r = /\{([^{}]+)\}/g;
  for (; t < 10 && r.test(a); )
    t++, a = a.replace(r, (c, u) => {
      if (u.includes("|")) {
        const l = u.split("|").map((d) => d.trim()).filter(Boolean);
        if (l.length > 0)
          return l[Math.floor(Math.random() * l.length)];
      }
      return c;
    });
  return a = a.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g, (c, u) => u.includes("|") ? u.split("|").map((d) => d.trim()).filter(Boolean)[0] || "" : c), a;
}
function pt(e) {
  if (!e) return "https://www.facebook.com/search/groups/?q=";
  const a = e.trim();
  if (a.startsWith("http://") || a.startsWith("https://"))
    try {
      const t = new URL(a);
      if (t.hostname.includes("facebook.com") || t.hostname.includes("fb.com")) {
        if (t.pathname.includes("/search/groups"))
          return a;
        const r = t.searchParams.get("q");
        return r ? `https://www.facebook.com/search/groups/?q=${encodeURIComponent(r)}` : a;
      }
    } catch {
    }
  return a.includes("facebook.com/search/groups") || a.includes("fb.com/search/groups") ? `https://${a.replace(/^https?:\/\//, "")}` : `https://www.facebook.com/search/groups/?q=${encodeURIComponent(a)}`;
}
class ft extends Error {
  constructor(a, t, r) {
    super(r || `Invalid queue transition from ${a} to ${t}`), this.from = a, this.to = t, this.name = "QueueTransitionError";
  }
}
const wt = {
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
function mt(e, a) {
  if (e === a) return !0;
  const t = wt[e];
  return !!(t && t.includes(a));
}
function Ve(e, a, t) {
  if (!mt(e.status, a))
    throw new ft(e.status, a);
  const r = Date.now(), c = {
    ...e,
    status: a
  };
  return a === "IN_PROGRESS" && !e.startedAt && (c.startedAt = r), (a === "POSTED" || a === "SKIPPED" || a === "FAILED") && (c.completedAt = r), a === "FAILED" ? (c.errorMessage = "Operation failed", c.retryCount = (e.retryCount || 0) + 1) : a === "READY" && e.status === "FAILED" && (c.errorMessage = void 0), c;
}
class gt {
  async writeLog(a, t, r, c) {
    const u = {
      id: Ie("log"),
      timestamp: Date.now(),
      level: a,
      source: t,
      message: r,
      details: c
    }, l = `[AGP:${t.toUpperCase()}][${a}]`;
    a === "ERROR" ? console.error(l, r, c || "") : a === "WARNING" ? console.warn(l, r, c || "") : console.log(l, r, c || "");
    try {
      await ut(u);
    } catch (d) {
      console.warn("Failed to persist log entry:", d);
    }
    return u;
  }
  info(a, t, r) {
    return this.writeLog("INFO", a, t, r);
  }
  success(a, t, r) {
    return this.writeLog("SUCCESS", a, t, r);
  }
  warning(a, t, r) {
    return this.writeLog("WARNING", a, t, r);
  }
  error(a, t, r) {
    return this.writeLog("ERROR", a, t, r);
  }
}
const O = new gt();
function ht(e) {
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
async function It(e, a, t = "READY", r, c) {
  const [u, l] = await Promise.all([K(), oe()]), d = r && r.length > 0 ? r : u, h = c || l.find((S) => S.id === a);
  let m = 0;
  const I = e.map((S) => {
    m++;
    const o = d.find(
      (s) => s.id === S || s.groupId && s.groupId.toLowerCase() === S.toLowerCase() || s.url && s.url.includes(S)
    );
    let i = o == null ? void 0 : o.url;
    return i || (S.startsWith("http") ? i = S : !S.startsWith("grp_") && !S.startsWith("queue_") ? i = `https://www.facebook.com/groups/${S}/` : i = ""), {
      id: Ie("queue"),
      groupId: S,
      groupName: o ? o.name : "Facebook Group",
      groupUrl: i,
      postId: a,
      caption: (h == null ? void 0 : h.caption) || (h == null ? void 0 : h.description) || void 0,
      media: void 0,
      // Lean: post.images will be used directly to avoid gigabytes of duplicate base64
      status: t,
      order: m,
      createdAt: Date.now()
    };
  });
  return await Te(I), await O.info("queue", `Created clean posting queue for ${I.length} groups`), I;
}
function Pe(e) {
  const a = e.find((t) => t.status === "READY");
  return a || e.find((t) => t.status === "PENDING") || null;
}
async function ie(e, a, t) {
  const r = await M(), c = r.findIndex((l) => l.id === e);
  if (c === -1)
    throw new Error(`Queue item ${e} not found`);
  const u = Ve(r[c], a);
  return r[c] = u, await Te(r), { queue: r, updatedItem: u };
}
async function bt(e, a) {
  const t = Array.from(new Set(e.filter(Boolean)));
  if (t.length === 0) return [];
  const [r, c, u, l] = await Promise.all([
    M(),
    K(),
    oe(),
    Qe()
  ]), d = Date.now(), h = [], m = [];
  let I = !1;
  for (const o of t) {
    const i = r.findIndex((p) => p.id === o);
    if (i === -1 || r[i].status === "POSTED") continue;
    const s = Ve(r[i], "POSTED");
    r[i] = s, h.push(s);
    const n = c.find(
      (p) => p.id === s.groupId || p.groupId && p.groupId.toLowerCase() === s.groupId.toLowerCase()
    ), g = u.find((p) => p.id === s.postId), f = s.startedAt ? Math.max(1, Math.round((d - s.startedAt) / 1e3)) : void 0;
    m.push({
      id: Ie("hist"),
      queueItemId: s.id,
      groupId: s.groupId,
      groupName: n ? n.name : s.groupName || "Unknown Group",
      groupUrl: n ? n.url : s.groupUrl || "",
      postId: s.postId,
      postTitle: g ? g.title : "Untitled Post",
      productName: g ? g.productName : "",
      status: "POSTED",
      postedAt: d,
      notes: "Confirmed posting on Facebook",
      durationSeconds: f
    }), n && (n.postCount = (n.postCount || 0) + 1, n.lastPostedAt = d, n.status = "POSTED", I = !0);
  }
  if (h.length === 0) return [];
  const S = [Te(r)];
  if (m.length > 0) {
    const o = [...m, ...l];
    o.length > 500 && (o.length = 500), S.push(Ke(o));
  }
  return I && S.push(_e(c)), await Promise.all(S), await O.success(
    "queue",
    `Marked ${h.length} group(s) as POSTED`
  ), h;
}
async function De(e, a = "User skipped") {
  const { updatedItem: t } = await ie(e, "SKIPPED"), [r, c] = await Promise.all([K(), oe()]), u = r.find((h) => h.id === t.groupId), l = c.find((h) => h.id === t.postId), d = {
    id: Ie("hist"),
    queueItemId: t.id,
    groupId: t.groupId,
    groupName: u ? u.name : "Unknown Group",
    groupUrl: u ? u.url : "",
    postId: t.postId,
    postTitle: l ? l.title : "Untitled Post",
    productName: l ? l.productName : "",
    status: "SKIPPED",
    postedAt: Date.now(),
    notes: a
  };
  return await nt(d), await O.info("queue", `Post marked as SKIPPED for group: ${u ? u.name : t.groupId}`), t;
}
function yt(e, a) {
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
function Et(e, a) {
  if (!e) return "";
  const t = e.replace(/\{([a-zA-Z0-9_-]+)\}/g, (c, u) => {
    const l = u.toLowerCase();
    return l in a && a[l] !== void 0 ? a[l] : "";
  });
  return Z(t).split(`
`).filter((c) => {
    const u = c.trim();
    return u ? !/^(💰\s*Price:\s*|📍\s*Location:\s*|🚚\s*Delivery:\s*|📞\s*Contact:\s*|✨\s*Key Features:\s*|📝\s*Details:\s*|👉\s*|📋\s*Condition.*:\s*|⚙️\s*Specifications:\s*|📦\s*Delivery.*:\s*|📱\s*Call.*:\s*|💵\s*Asking Price:\s*)$/i.test(
      u
    ) : !0;
  }).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
function _t(e, a) {
  if (e.caption && !a)
    return Z(e.caption);
  if (a) {
    const c = yt(e), u = Et(a, c);
    if (u.trim()) return Z(u);
  }
  if (e.caption && e.caption.trim())
    return Z(e.caption.trim());
  const t = [], r = e.productName || e.title;
  if (r && r !== "Facebook Group Listing" && r !== "Untitled Post" && t.push(r), e.price && e.price.trim()) {
    const c = e.oldPrice ? `Price: ${e.price} (Prev: ${e.oldPrice})` : `Price: ${e.price}`;
    t.push(c);
  }
  return e.description && e.description.trim() && t.push(e.description.trim()), e.features && e.features.trim() && t.push(`Features:
${e.features.trim()}`), e.location && e.location.trim() && t.push(`Location: ${e.location.trim()}`), e.deliveryInfo && e.deliveryInfo.trim() && t.push(`Delivery: ${e.deliveryInfo.trim()}`), e.contactInfo && e.contactInfo.trim() && t.push(`Contact: ${e.contactInfo.trim()}`), e.callToAction && e.callToAction.trim() && t.push(e.callToAction.trim()), t.join(`

`).trim();
}
function At(e) {
  if (!e || typeof e != "string") return e || "";
  const a = e.trim();
  if (a.length < 30) return e;
  const t = a.length, r = Math.floor(t / 2);
  for (let u = -15; u <= 15; u++) {
    const l = r + u;
    if (l > 15 && l < t - 15) {
      const d = a.slice(0, l).trim(), h = a.slice(l).trim();
      if (d.length >= 15 && d === h)
        return d;
    }
  }
  const c = a.split(`
`).filter((u) => u.trim().length > 0);
  if (c.length >= 4) {
    const u = Math.floor(c.length / 2), l = c.slice(0, u).join(`
`).trim(), d = c.slice(u).join(`
`).trim();
    if (l.length >= 25 && l === d)
      return l;
  }
  return e;
}
async function ne(e, a) {
  try {
    const t = await ae();
    if (!t.webhook.enabled || !t.webhook.endpoint)
      return;
    const r = {
      "Content-Type": "application/json",
      "User-Agent": "AIGroupPoster-Extension/1.0"
    };
    t.webhook.secret && (r["x-agp-secret"] = t.webhook.secret);
    const c = {
      event: e,
      timestamp: Date.now(),
      payload: a
    };
    fetch(t.webhook.endpoint, {
      method: "POST",
      headers: r,
      body: JSON.stringify(c)
    }).catch((u) => {
      O.warning("queue", `Webhook dispatch to ${t.webhook.endpoint} failed: ${u}`);
    });
  } catch (t) {
    console.warn("Webhook error:", t);
  }
}
function St(e, a) {
  if (!e || !e.trim())
    return a ? a.split(/[-_.]+/).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ") : "Facebook Group";
  let t = e.trim();
  return t = t.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i, ""), t = t.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i, ""), t = t.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i, ""), t = t.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i, ""), t = t.replace(/\s*·\s*\d+.*members.*$/i, ""), t = t.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i, ""), t = t.replace(/\s*·\s*[^\n]+/i, ""), (t.toLowerCase() === "visit" || t.toLowerCase() === "group" || t.toLowerCase() === "view group") && a ? a.split(/[-_.]+/).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ") : t.trim() || "Facebook Group";
}
const Ge = "agp_discovery_progress";
function Tt() {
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
const Ne = {
  state: "NOT_CONNECTED",
  foundCount: 0,
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  message: 'Click "Sync Facebook Groups" to discover all joined groups.',
  debugMetrics: Tt()
};
async function Le() {
  var e;
  return typeof chrome < "u" && ((e = chrome.storage) != null && e.local) ? new Promise((a) => {
    chrome.storage.local.get([Ge], (t) => {
      a(t[Ge] || Ne);
    });
  }) : Ne;
}
async function H(e) {
  var a;
  typeof chrome < "u" && ((a = chrome.storage) != null && a.local) && await chrome.storage.local.set({ [Ge]: e });
}
async function Je(e, a) {
  var f;
  const t = (a == null ? void 0 : a.accountContext) || ((f = await Q()) == null ? void 0 : f.name) || "default_account", r = await K(t), c = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), d = (p) => p.trim().toLowerCase().replace(/\s+/g, " ");
  r.forEach((p) => {
    p.groupId && c.set(p.groupId.toLowerCase(), p), p.url && u.set(p.url.toLowerCase().replace(/\/$/, ""), p), p.name && l.set(d(p.name), p);
  });
  let h = 0, m = 0;
  const I = Date.now(), S = [], o = /* @__PURE__ */ new Set();
  for (const p of e) {
    if (he(p)) continue;
    const y = (p.groupId || "").toLowerCase(), b = (p.url || "").toLowerCase().replace(/\/$/, ""), E = d(p.name || "");
    let G = (y ? c.get(y) : void 0) || (b ? u.get(b) : void 0) || (E && E.length >= 3 ? l.get(E) : void 0);
    const D = St(p.name || "", p.groupId);
    if (G)
      m++, o.add(G.id), D && (!G.name || G.name.includes("·") || G.name.length < D.length) && (G.name = D), p.imageUrl && !G.imageUrl && (G.imageUrl = p.imageUrl), p.privacy && p.privacy !== "UNKNOWN" && (G.privacy = p.privacy), G.verified = !0, G.source = "facebook-ui", G.accountContext = t, G.discoveredAt = I, G.updatedAt = I;
    else {
      h++;
      const B = p.groupId ? `grp_${p.groupId.replace(/[^a-zA-Z0-9_-]/g, "")}` : Ie("grp"), v = p.url.startsWith("http") ? p.url : `https://www.facebook.com/groups/${p.groupId}/`, U = {
        id: B,
        name: D,
        url: v,
        groupId: p.groupId,
        privacy: p.privacy || "UNKNOWN",
        imageUrl: p.imageUrl,
        category: "Discovered",
        enabled: !0,
        selected: !1,
        // Do NOT auto-select by default; user explicitly picks groups
        status: "READY",
        postCount: 0,
        verified: !0,
        source: "facebook-ui",
        accountContext: t,
        discoveredAt: I,
        createdAt: I,
        updatedAt: I
      };
      S.push(U), y && c.set(y, U), b && u.set(b, U), E && l.set(E, U), o.add(U.id);
    }
  }
  let i;
  if ((a == null ? void 0 : a.syncMode) === "exact") {
    const p = (b) => b.source === "manual" || b.category && b.category !== "Discovered", y = r.filter((b) => o.has(b.id) || p(b));
    i = [...S, ...y];
  } else
    i = [...S, ...r];
  const s = [], n = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Set();
  for (const p of i) {
    const y = p.url.toLowerCase().replace(/\/$/, "");
    !n.has(p.id) && !g.has(y) && (n.add(p.id), g.add(y), s.push(p));
  }
  return await _e(s, t), await O.info(
    "dashboard",
    `Group discovery merged (${(a == null ? void 0 : a.syncMode) || "merge"}): ${h} imported, ${m} duplicates, total ${s.length}`
  ), {
    imported: h,
    duplicates: m,
    totalStored: s.length,
    verifiedCount: s.filter((p) => p.verified).length
  };
}
console.log("[AGP:Background] Service Worker starting with Group Discovery...");
var xe;
typeof chrome < "u" && ((xe = chrome.action) != null && xe.onClicked) && chrome.action.onClicked.addListener(async () => {
  const e = chrome.runtime.getURL("src/pages/popup/index.html");
  try {
    const t = (await chrome.tabs.query({})).find((r) => r.url && r.url.includes("/pages/popup/index.html"));
    t != null && t.id ? await chrome.tabs.update(t.id, { active: !0 }) : await chrome.tabs.create({ url: e, active: !0 });
  } catch (a) {
    console.error("[AGP:Background] Failed to switch/create popup tab:", a);
    try {
      await chrome.tabs.create({ url: e, active: !0 });
    } catch {
    }
  }
});
chrome.runtime.onInstalled.addListener(async (e) => {
  console.log("[AGP:Background] Extension installed/updated:", e.reason);
  try {
    const a = await ae();
    a ? a.queue && a.queue.delayBetweenItemsSec > 3 && (a.queue.delayBetweenItemsSec = 0, await Ye(a)) : await chrome.storage.local.set({ agp_settings: J }), await je();
    const t = await Be();
    (!t || t.length === 0) && await chrome.storage.local.set({ agp_templates: Fe }), await O.info("background", `AI Group Poster installed/updated (${e.reason})`);
  } catch (a) {
    console.error("Error during onInstalled initialization:", a);
  }
});
async function je(e = !1) {
  try {
    const a = await M();
    let t = !1;
    const r = a.map((c) => c.media && c.media.length > 0 ? (t = !0, { ...c, media: void 0 }) : c);
    if (t || e && a.length > 150) {
      const c = e && a.length > 150 ? r.filter((u) => u.status === "READY" || u.status === "IN_PROGRESS" || u.status === "PENDING") : r;
      await chrome.storage.local.set({ agp_queue: c }), console.log("[AGP:Background] Pruned media bloat from agp_queue.");
    }
  } catch (a) {
    console.warn("[AGP:Background] Clean storage bloat error:", a);
  }
}
async function X(e, a) {
  try {
    if (!(await ae()).general.notificationsEnabled) return;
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
async function Pt(e) {
  let a = e;
  for (; a > 0; ) {
    const r = await _();
    if (!r.isRunning || r.isPaused)
      break;
    await C({ ...r, pacingDelayRemaining: a });
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    await new Promise((c) => setTimeout(c, 1e3)), a--;
  }
  const t = await _();
  await C({ ...t, pacingDelayRemaining: 0 });
}
let we = null, se = null, pe = null;
async function ge() {
  var e;
  if (pe !== null) return pe;
  try {
    if (typeof navigator < "u" && /android|mobile|kiwi/i.test(navigator.userAgent || ""))
      return pe = !0, !0;
    if (typeof chrome < "u" && ((e = chrome.runtime) != null && e.getPlatformInfo)) {
      const a = await new Promise((t) => {
        try {
          chrome.runtime.getPlatformInfo((r) => t(r || null));
        } catch {
          t(null);
        }
      });
      if ((a == null ? void 0 : a.os) === "android")
        return pe = !0, !0;
    }
  } catch {
  }
  return pe = !1, !1;
}
async function Y() {
  if (we) return we;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_window_id");
    e != null && e.agp_active_posting_window_id && (we = e.agp_active_posting_window_id);
  } catch {
  }
  return we;
}
async function le(e) {
  we = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_window_id: e }) : await chrome.storage.local.remove("agp_active_posting_window_id");
  } catch {
  }
}
async function te() {
  if (se) return se;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_tab_id");
    e != null && e.agp_active_posting_tab_id && (se = e.agp_active_posting_tab_id);
  } catch {
  }
  return se;
}
async function k(e) {
  se = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_tab_id: e }) : await chrome.storage.local.remove("agp_active_posting_tab_id");
  } catch {
  }
}
let z = null, Ee = 0, me = 0, Ae = !1, ce = "";
const L = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Set();
async function vt(e) {
  var t;
  const a = { width: 960, height: 720, top: 60, left: 60 };
  if (!e || !((t = chrome.windows) != null && t.get)) return a;
  try {
    const r = await chrome.windows.get(e);
    return {
      width: typeof r.width == "number" && r.width >= 360 ? r.width : a.width,
      height: typeof r.height == "number" && r.height >= 400 ? r.height : a.height,
      top: typeof r.top == "number" ? r.top : a.top,
      left: typeof r.left == "number" ? r.left : a.left
    };
  } catch {
    return a;
  }
}
async function q(e) {
  try {
    const a = { agp_last_heartbeat_at: Date.now() };
    e && (a.agp_last_heartbeat_tab_id = e), await chrome.storage.local.set(a);
  } catch {
  }
}
async function Ct() {
  try {
    const e = await chrome.storage.local.get("agp_last_heartbeat_at");
    return Number((e == null ? void 0 : e.agp_last_heartbeat_at) || 0);
  } catch {
    return 0;
  }
}
async function Gt() {
  if (me > 0) return me;
  try {
    const e = await chrome.storage.local.get("agp_tab_nav_count");
    typeof (e == null ? void 0 : e.agp_tab_nav_count) == "number" && (me = e.agp_tab_nav_count);
  } catch {
  }
  return me;
}
async function j(e) {
  me = e;
  try {
    await chrome.storage.local.set({ agp_tab_nav_count: e });
  } catch {
  }
}
async function x() {
  return z && Date.now() - Ee < 25e3 || (Ee = Date.now(), z = He().finally(() => {
    z = null, Ee = 0;
  })), z;
}
async function He() {
  var D, B, v, U;
  const e = await _();
  if (!e.isRunning || e.isPaused)
    return;
  const a = await M(), t = Pe(a);
  if (!t) {
    const w = await Y(), T = await te();
    if (w) {
      V.add(w), T && L.add(T);
      try {
        await chrome.windows.remove(w);
      } catch {
      }
      setTimeout(() => {
        V.delete(w), T && L.delete(T);
      }, 3e3), await le(null), await k(null);
    } else if (T) {
      L.add(T);
      try {
        await chrome.tabs.remove(T);
      } catch {
      }
      setTimeout(() => L.delete(T), 3e3), await k(null);
    }
    await j(0);
    const $ = await _();
    await C({
      ...$,
      isRunning: !1,
      isPaused: !1,
      currentItemId: null,
      activeTabId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0
    }), await X("Queue Completed", "All eligible items in the posting queue have been processed."), await O.success("queue", "Queue session completed successfully"), await ne("QUEUE_COMPLETED", { totalProcessed: a.length });
    return;
  }
  const [r, c] = await Promise.all([K(), oe()]);
  let u = r.find(
    (w) => w.id === t.groupId || w.groupId && t.groupId && w.groupId.toLowerCase() === t.groupId.toLowerCase() || w.url && t.groupId && w.url.includes(t.groupId)
  ), l = t.groupUrl || (u == null ? void 0 : u.url) || "";
  if (!l && t.groupId && !t.groupId.startsWith("grp_") && !t.groupId.startsWith("queue_") && (l = t.groupId.startsWith("http") ? t.groupId : `https://www.facebook.com/groups/${t.groupId}/`), !l || l.includes("/groups/grp_") || !l.includes("facebook.com")) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${l}" for item ${t.id}. Skipping...`), await De(t.id), await He();
    return;
  }
  const d = u || {
    id: t.groupId,
    name: t.groupName || "Facebook Group",
    url: l,
    groupId: t.groupId,
    category: "General",
    enabled: !0,
    status: "READY",
    postCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  d.url = l;
  let h = c.find((w) => w.id === t.postId) || c[0];
  h || (h = {
    id: t.postId || "post_default",
    title: "Facebook Group Listing",
    productName: "Facebook Group Listing",
    caption: t.caption || "",
    description: t.caption || "",
    images: t.media || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }), await ie(t.id, "IN_PROGRESS"), await q();
  let m;
  const I = await ge(), S = I ? 12 : 20, o = await Gt(), i = I ? null : await Y();
  let s = !1, n;
  if (i && !I && ((D = chrome.windows) != null && D.get))
    try {
      const w = await chrome.windows.get(i, { populate: !0 });
      w && w.id && (s = !0, n = w.type);
    } catch {
      s = !1, await le(null), await k(null);
    }
  const g = await te();
  let f = null, p = null;
  const y = Ae || g !== null && o >= S;
  if (Ae = !1, g && y && (f = g, console.log(`[AGP:Worker] Recycling automation tab #${g} after ${o} navigations to prevent memory bloat/OOM.`), await k(null), await j(0)), g && !y && (I || s))
    try {
      const w = await chrome.tabs.get(g), T = I || s && i && w.windowId === i;
      if (w && w.id && !w.discarded && T) {
        m = w.id, se = m, await j(o + 1);
        const $ = await _();
        await C({
          ...$,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          activeTabId: m,
          expectedGroupId: d.groupId || d.id,
          expectedGroupName: d.name,
          expectedGroupUrl: d.url,
          currentGroupMatch: !0
        }), ce = w.url || "", await chrome.tabs.update(m, { url: d.url, active: !0 }), await ue(m, 12e3), chrome.tabs.sendMessage(m, { type: "AGP_NAVIGATE_TO_GROUP", url: d.url, itemId: t.id }).catch(() => {
        });
      } else
        w != null && w.id && w.discarded && (f = w.id), await k(null);
    } catch {
      await k(null);
    }
  const b = I ? null : await Y();
  if (!m && !I && s && b && n === "normal")
    try {
      const w = await _();
      await C({
        ...w,
        isRunning: !0,
        isPaused: !1,
        currentItemId: t.id,
        expectedGroupId: d.groupId || d.id,
        expectedGroupName: d.name,
        expectedGroupUrl: d.url,
        currentGroupMatch: !0
      });
      const T = await chrome.tabs.create({
        windowId: b,
        url: d.url,
        active: !0
      });
      T.windowId === b && T.id && (m = T.id, await k(m), await j(1), await C({
        ...await _(),
        activeTabId: m,
        currentItemId: t.id
      }), ce = "", await ue(m, 12e3));
    } catch (w) {
      console.warn("[AGP:Worker] Failed to create tab inside dedicated window:", w);
    }
  if (!m && !I && ((B = chrome.windows) != null && B.create)) {
    const w = await vt(i), T = !s;
    s && i && (p = i);
    for (const $ of ["popup", "normal"])
      try {
        const re = await _();
        await C({
          ...re,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          expectedGroupId: d.groupId || d.id,
          expectedGroupName: d.name,
          expectedGroupUrl: d.url,
          currentGroupMatch: !0
        });
        const R = await chrome.windows.create({
          url: d.url,
          type: $,
          width: w.width,
          height: w.height,
          top: w.top,
          left: w.left,
          focused: T
        });
        if (R != null && R.id && await le(R.id), R != null && R.tabs && R.tabs.length > 0 ? m = R.tabs[0].id : R != null && R.id && (m = (v = (await chrome.tabs.query({ windowId: R.id }))[0]) == null ? void 0 : v.id), m) {
          await k(m), await j(1), await C({
            ...await _(),
            activeTabId: m,
            currentItemId: t.id
          }), ce = "", await ue(m, 12e3);
          break;
        }
      } catch (re) {
        console.warn(`[AGP:Worker] Dedicated ${$} window creation attempt failed:`, re);
      }
  }
  if (!m && (I || !((U = chrome.windows) != null && U.create)))
    try {
      const w = await _();
      await C({
        ...w,
        isRunning: !0,
        isPaused: !1,
        currentItemId: t.id,
        expectedGroupId: d.groupId || d.id,
        expectedGroupName: d.name,
        expectedGroupUrl: d.url,
        currentGroupMatch: !0
      }), m = (await chrome.tabs.create({ url: d.url, active: !0 })).id, await k(m ?? null), await j(1), m && (await C({
        ...await _(),
        activeTabId: m,
        currentItemId: t.id
      }), ce = "", await ue(m, 12e3));
    } catch (w) {
      console.error("[AGP:Worker] Failed to create group tab:", w);
    }
  const E = await Y();
  p && p !== E ? (V.add(p), f && L.add(f), chrome.windows.remove(p).catch(() => {
  }).finally(() => {
    setTimeout(() => {
      V.delete(p), f && L.delete(f);
    }, 4e3);
  })) : f && f !== m && (L.add(f), chrome.tabs.remove(f).catch(() => {
  }).finally(() => {
    setTimeout(() => L.delete(f), 4e3);
  }));
  const G = await _();
  await C({
    ...G,
    isRunning: !0,
    isPaused: !1,
    currentItemId: t.id,
    activeTabId: m ?? null,
    expectedGroupId: d.groupId || d.id,
    expectedGroupName: d.name,
    expectedGroupUrl: d.url,
    currentGroupMatch: !0
  }), await q(m), O.info("queue", `Opening group: ${d.name} (${d.url})`).catch(() => {
  }), X("Group Opened", `Review your prepared post for: ${d.name}`).catch(() => {
  }), ne("POST_READY", { groupId: d.id, postId: h.id, groupName: d.name }).catch(() => {
  });
}
let ee = null, de = null;
async function ue(e, a = 15e3) {
  const t = ce;
  ce = "";
  const r = Date.now();
  let c = !1, u = 0;
  for (; Date.now() - r < a; ) {
    try {
      const l = await chrome.tabs.get(e), d = !!(t && l.url && l.url !== t);
      if (l.status === "loading")
        c = !0, u = 0;
      else if (l.status === "complete" && (!t || c || d || Date.now() - r >= 1600)) {
        if (!u)
          u = Date.now();
        else if (Date.now() - u >= 400)
          return;
      }
    } catch {
      return;
    }
    await new Promise((l) => setTimeout(l, 180));
  }
}
async function Dt() {
  var c, u, l;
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
  await H(e);
  let a = null, t = null, r = null;
  try {
    const d = "https://www.facebook.com/groups/joins/?nav_source=tab", h = await ge();
    if (!h)
      try {
        if (chrome.windows && chrome.windows.create) {
          const i = await chrome.windows.create({
            url: d,
            type: "popup",
            width: 500,
            height: 680,
            top: 80,
            left: 80,
            focused: !0
          });
          i && i.type === "popup" && i.id && (a = i.id, ee = a), i != null && i.tabs && i.tabs.length > 0 ? r = i.tabs[0].id ?? null : a && (r = ((c = (await chrome.tabs.query({ windowId: a }))[0]) == null ? void 0 : c.id) ?? null);
        }
      } catch (i) {
        console.warn("[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):", i);
      }
    if (r || (r = (await chrome.tabs.create({ url: d, active: !0 })).id ?? null, t = r, de = r), !r)
      throw new Error("Failed to resolve Facebook tab for group sync.");
    console.log(`[AGP:Worker] Facebook sync target ready (Win #${a}, Tab #${r}, Mobile: ${h})`), await ue(r, 16e3), await new Promise((i) => setTimeout(i, 400));
    const m = async () => {
      if (!await new Promise((s) => {
        chrome.tabs.sendMessage(r, { type: "CHECK_FACEBOOK_SESSION" }, (n) => {
          s(!chrome.runtime.lastError && !!(n != null && n.success));
        });
      }) && chrome.scripting)
        try {
          await chrome.scripting.executeScript({
            target: { tabId: r },
            files: ["facebook-content.js"]
          }), await new Promise((s) => setTimeout(s, 300));
        } catch (s) {
          console.warn("[AGP:Worker] Script injection warning:", s);
        }
      return await new Promise((s) => {
        chrome.tabs.sendMessage(r, { type: "START_GROUP_DISCOVERY" }, (n) => {
          chrome.runtime.lastError ? s({ success: !1, error: chrome.runtime.lastError.message, channelError: !0 }) : s(n || { success: !1, error: "No response from content script" });
        });
      });
    };
    await H({
      state: "DISCOVERING",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: "PARTIAL",
      message: "Scanning Facebook joined groups...",
      lastDiscoveredAt: Date.now()
    });
    let I = await m();
    if (!(I != null && I.success) && (I != null && I.channelError) && (await ue(r, 8e3), I = await m()), a) {
      try {
        await chrome.windows.remove(a);
      } catch (i) {
        console.warn("[AGP:Worker] Popup window auto-close note:", i);
      }
      ee = null;
    } else if (t) {
      try {
        await chrome.tabs.remove(t);
      } catch (i) {
        console.warn("[AGP:Worker] Sync tab auto-close note:", i);
      }
      de = null;
    }
    if (I != null && I.success && I.payload) {
      const i = I.payload, s = i.groups || [], n = i.profile, g = (n == null ? void 0 : n.userId) || (n == null ? void 0 : n.name) || void 0, f = await Q(), p = ((n == null ? void 0 : n.name) || (f == null ? void 0 : f.name) || "").trim();
      f != null && f.name && (n != null && n.name) && f.name.trim().toLowerCase() !== n.name.trim().toLowerCase() && console.log(`[AGP:Worker] Account changed from "${f.name}" to "${n.name}". Isolated storage.`);
      const y = await Je(s, {
        syncMode: "merge",
        accountContext: g
      }), b = {
        isLoggedIn: !!(n != null && n.isLoggedIn || n != null && n.name),
        name: p || "Facebook User",
        profileUrl: (n == null ? void 0 : n.profileUrl) || (f == null ? void 0 : f.profileUrl) || "https://www.facebook.com",
        avatarUrl: (n == null ? void 0 : n.avatarUrl) || (f == null ? void 0 : f.avatarUrl) || "",
        userId: (n == null ? void 0 : n.userId) || (f == null ? void 0 : f.userId) || "",
        totalGroupsCount: y.totalStored,
        lastSyncedAt: Date.now()
      };
      await ye(b);
      const E = i.outcome || (i.isPartial ? "PARTIAL" : "COMPLETE"), G = i.completionReason || (E === "COMPLETE" ? "TARGET_REACHED" : "STAGNANT_TIMEOUT");
      let D = "";
      E === "COMPLETE" ? D = `${y.totalStored} verified groups found — scan complete.` : D = `${y.totalStored} verified groups found — Facebook did not expose the complete list.`;
      const B = {
        state: E === "COMPLETE" ? "DISCOVERY_COMPLETE" : "DISCOVERY_PARTIAL",
        foundCount: i.totalFoundOnPage || y.totalStored,
        importedCount: y.imported,
        duplicateCount: y.duplicates,
        errorCount: 0,
        outcome: E,
        completionReason: G,
        targetCount: ((u = i.debugMetrics) == null ? void 0 : u.targetCount) ?? null,
        targetCountStatus: ((l = i.debugMetrics) == null ? void 0 : l.targetCountStatus) ?? "UNAVAILABLE",
        debugMetrics: i.debugMetrics,
        message: D,
        lastDiscoveredAt: Date.now()
      };
      return await H(B), E === "COMPLETE" ? (await X("Facebook Groups Synced", D), await O.success("dashboard", D)) : (await X("Facebook Groups Synced (Partial)", D), await O.info("dashboard", D)), B;
    }
    const o = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: (I == null ? void 0 : I.error) || "Facebook group discovery failed.",
      lastDiscoveredAt: Date.now()
    };
    return await H(o), o;
  } catch (d) {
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
      de = null;
    }
    const m = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: `Discovery error: ${d instanceof Error ? d.message : String(d)}`,
      lastDiscoveredAt: Date.now()
    };
    return await H(m), m;
  }
}
chrome.runtime.onMessage.addListener((e, a, t) => ((async () => {
  var r, c, u, l, d, h, m, I, S;
  try {
    switch (e.type) {
      case "START_GROUP_DISCOVERY": {
        const o = await Dt();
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
        if (de) {
          try {
            await chrome.tabs.remove(de);
          } catch {
          }
          de = null;
        }
        await H({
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
        const o = await Le();
        t({ success: !0, progress: o });
        break;
      }
      case "GROUP_BATCH_DISCOVERED": {
        const o = e.payload;
        if (o && o.liveGroups && Array.isArray(o.liveGroups)) {
          try {
            await Je(o.liveGroups, { syncMode: "merge" });
          } catch (i) {
            console.warn("[AGP:Worker] Live batch merge warning:", i);
          }
          await H({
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
        o && typeof o.foundCount == "number" && await H({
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
        const [o, i] = await Promise.all([M(), _()]), s = ht(o);
        t({ success: !0, queue: o, state: i, stats: s });
        break;
      }
      case "DETECT_FB_SESSION": {
        const i = (await chrome.tabs.query({})).find((s) => s.url && s.url.includes("facebook.com"));
        if (i && i.id)
          return await (async () => {
            chrome.tabs.sendMessage(i.id, { type: "GET_FACEBOOK_USER_INFO" }, async (n) => {
              const g = await K();
              if (chrome.runtime.lastError || !n) {
                if (chrome.scripting && i.id)
                  try {
                    await chrome.scripting.executeScript({
                      target: { tabId: i.id },
                      files: ["facebook-content.js"]
                    }), setTimeout(() => {
                      chrome.tabs.sendMessage(i.id, { type: "GET_FACEBOOK_USER_INFO" }, async (p) => {
                        if (p && p.profile && p.profile.isLoggedIn) {
                          const y = {
                            isLoggedIn: !0,
                            name: p.profile.name,
                            profileUrl: p.profile.profileUrl,
                            avatarUrl: p.profile.avatarUrl,
                            userId: p.profile.userId,
                            totalGroupsCount: g.length,
                            lastSyncedAt: Date.now()
                          };
                          await ye(y), t({ success: !0, account: y });
                        } else {
                          const y = await Q();
                          t({ success: !0, account: y });
                        }
                      });
                    }, 400);
                    return;
                  } catch {
                  }
                const f = await Q();
                t({ success: !0, account: f });
                return;
              }
              if (n && n.profile && n.profile.isLoggedIn) {
                const f = {
                  isLoggedIn: !0,
                  name: n.profile.name,
                  profileUrl: n.profile.profileUrl,
                  avatarUrl: n.profile.avatarUrl,
                  userId: n.profile.userId,
                  totalGroupsCount: g.length,
                  lastSyncedAt: Date.now()
                };
                await ye(f), t({ success: !0, account: f });
              } else {
                const f = await Q();
                t({ success: !0, account: f });
              }
            });
          })(), !0;
        {
          const s = await Q();
          t({ success: !0, account: s });
        }
        break;
      }
      case "FB_USER_PROFILE_DETECTED": {
        const o = e.payload;
        if (o && o.name) {
          const i = await Q();
          await ye({
            isLoggedIn: !0,
            name: o.name,
            profileUrl: o.profileUrl,
            avatarUrl: o.avatarUrl,
            userId: o.userId,
            totalGroupsCount: (i == null ? void 0 : i.totalGroupsCount) || 0,
            lastSyncedAt: Date.now()
          });
        }
        t({ success: !0 });
        break;
      }
      case "START_QUEUE": {
        const [o, i] = await Promise.all([_(), M()]);
        if (o.currentItemId) {
          const s = i.find((n) => n.id === o.currentItemId);
          s && (s.status === "IN_PROGRESS" || s.status === "WAITING_FOR_USER") && await ie(s.id, "READY");
        }
        await C({
          ...o,
          isRunning: !0,
          isPaused: !1,
          currentItemId: null,
          sessionStartedAt: Date.now()
        }), await q(), await O.info("queue", "Queue execution started"), await ne("QUEUE_STARTED", {}), t({ success: !0 }), x().catch((s) => console.warn("[AGP:Worker] Start queue error:", s));
        break;
      }
      case "PAUSE_QUEUE": {
        const o = await _();
        await C({ ...o, isPaused: !0 }), await O.info("queue", "Queue execution paused"), await X("Queue Paused", "Posting queue has been paused by user."), t({ success: !0 });
        break;
      }
      case "RESUME_QUEUE": {
        const [o, i] = await Promise.all([_(), M()]);
        if (o.currentItemId) {
          const s = i.find((n) => n.id === o.currentItemId);
          if (s && (s.status === "IN_PROGRESS" || s.status === "WAITING_FOR_USER")) {
            let n = !1;
            if (o.activeTabId)
              try {
                const g = await chrome.tabs.get(o.activeTabId);
                n = !!(g && !g.discarded);
              } catch {
                n = !1;
              }
            n || await ie(s.id, "READY");
          }
        }
        await C({ ...o, isPaused: !1, isRunning: !0 }), await q(), await O.info("queue", "Queue execution resumed"), t({ success: !0 }), x().catch((s) => console.warn("[AGP:Worker] Resume error:", s));
        break;
      }
      case "CREATE_AND_START_QUEUE": {
        const o = e.payload;
        if (o && Array.isArray(o.groupIds) && o.postId) {
          await je(!0);
          const i = await ae(), s = typeof o.delaySec == "number" && o.delaySec >= 0 ? o.delaySec : 0;
          await Ye({
            queue: { ...i.queue, delayBetweenItemsSec: s }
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
          const g = await te();
          if (g) {
            L.add(g);
            try {
              await chrome.tabs.remove(g);
            } catch {
            }
            setTimeout(() => L.delete(g), 2e3);
          }
          if (await le(null), await k(null), await j(0), o.groups && o.groups.length > 0)
            try {
              const p = await K(), y = new Map(p.map((b) => [b.groupId ? b.groupId.toLowerCase() : b.id.toLowerCase(), b]));
              for (const b of o.groups) {
                const E = b.groupId ? b.groupId.toLowerCase() : b.id.toLowerCase();
                y.has(E) || (p.push(b), y.set(E, b));
              }
              await _e(p);
            } catch (p) {
              console.warn("[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:", p);
            }
          if (o.post)
            try {
              const p = await oe(), y = [o.post, ...p.filter((b) => b.id !== o.post.id)];
              y.length > 15 && (y.length = 15), await rt(y);
            } catch (p) {
              console.warn("[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:", p);
            }
          await It(o.groupIds, o.postId, "READY", o.groups, o.post);
          const f = await _();
          await C({
            ...f,
            isRunning: !0,
            isPaused: !1,
            currentItemId: null,
            activeTabId: null,
            sessionStartedAt: Date.now()
          }), await q(), await O.info("queue", `Sequential posting queue created for ${o.groupIds.length} groups`), await ne("QUEUE_STARTED", { count: o.groupIds.length }), t({ success: !0, count: o.groupIds.length }), x().catch((p) => {
            console.error("[AGP:Worker] Error executing first queue item:", p);
          });
        } else
          t({ success: !1, error: "Invalid payload for CREATE_AND_START_QUEUE" });
        break;
      }
      case "STOP_QUEUE": {
        const o = await Y(), i = await te();
        if (o) {
          V.add(o), i && L.add(i);
          try {
            await chrome.windows.remove(o);
          } catch {
          }
          setTimeout(() => {
            V.delete(o), i && L.delete(i);
          }, 3e3), await le(null), await k(null);
        } else if (i) {
          L.add(i);
          try {
            await chrome.tabs.remove(i);
          } catch {
          }
          setTimeout(() => L.delete(i), 3e3), await k(null);
        }
        await j(0);
        const s = await _();
        await C({
          ...s,
          isRunning: !1,
          isPaused: !1,
          currentItemId: null,
          activeTabId: null,
          expectedGroupId: null,
          expectedGroupName: null,
          expectedGroupUrl: null,
          pacingDelayRemaining: 0
        }), await O.info("queue", "Queue execution stopped by user"), t({ success: !0 });
        break;
      }
      case "MARK_AS_POSTED": {
        const [o, i] = await Promise.all([_(), M()]), s = e.payload, n = (s == null ? void 0 : s.itemId) || o.currentItemId;
        if (!n) {
          t({ success: !1, error: "No active item to mark as posted" });
          return;
        }
        const g = i.find((E) => E.id === n);
        if (!g || g.status === "POSTED" || g.status === "SKIPPED") {
          t({ success: !0, alreadyHandled: !0 });
          return;
        }
        const f = Array.isArray(s == null ? void 0 : s.additionalItemIds) ? s.additionalItemIds : [], p = [n, ...f.filter((E) => E && E !== n)];
        await bt(p), await q(), f.length > 0 && console.log(`[AGP:Worker] Multi-group cross-post: batch-marked ${f.length} extra groups as POSTED.`), X("Post Completed", "Group marked as posted.").catch(() => {
        }), ne("POST_MARKED_POSTED", { itemId: n, additionalCount: f.length }).catch(() => {
        });
        const y = await _();
        await C({ ...y, currentItemId: null }), t({ success: !0 });
        const b = await ae();
        !y.isPaused && y.isRunning && (async () => {
          try {
            b.queue.delayBetweenItemsSec > 0 && await Pt(b.queue.delayBetweenItemsSec);
            const E = await _();
            E.isRunning && !E.isPaused && await x();
          } catch (E) {
            console.error("[AGP:Worker] Error advancing after MARK_AS_POSTED:", E);
          }
        })();
        break;
      }
      case "SKIP_CURRENT_ITEM": {
        const [o, i] = await Promise.all([_(), M()]), s = e.payload, n = (s == null ? void 0 : s.itemId) || o.currentItemId;
        if (!n) {
          t({ success: !1, error: "No active item to skip" });
          return;
        }
        const g = i.find((y) => y.id === n);
        if (!g || g.status === "POSTED" || g.status === "SKIPPED") {
          t({ success: !0, alreadyHandled: !0 });
          return;
        }
        const f = (s == null ? void 0 : s.reason) || "Auto-skipped (posting unavailable or wrong group)";
        await De(n, f), await q(), ne("POST_SKIPPED", { itemId: n, reason: f }).catch(() => {
        });
        const p = await _();
        await C({ ...p, currentItemId: null }), t({ success: !0 }), !p.isPaused && p.isRunning && x().catch((y) => {
          console.error("[AGP:Worker] Error advancing after SKIP_CURRENT_ITEM:", y);
        });
        break;
      }
      case "RETRY_CURRENT_ITEM": {
        const o = e.payload, i = await _(), s = (o == null ? void 0 : o.itemId) || i.currentItemId;
        if (!s) {
          t({ success: !1, error: "No item specified to retry" });
          return;
        }
        try {
          await ie(s, "READY"), await C({ ...i, isRunning: !0, isPaused: !1, currentItemId: null }), t({ success: !0 }), x().catch((n) => console.warn("[AGP:Worker] Retry advance error:", n));
        } catch (n) {
          t({ success: !1, error: n instanceof Error ? n.message : String(n) });
        }
        break;
      }
      case "UPDATE_QUEUE_ITEM_CAPTION": {
        const o = e.payload;
        if (o != null && o.itemId && o.caption !== void 0) {
          const s = (await M()).map((n) => n.id === o.itemId ? { ...n, caption: o.caption } : n);
          await Te(s);
        }
        t({ success: !0 });
        break;
      }
      case "FB_PAGE_DETECTED": {
        await q((r = a.tab) == null ? void 0 : r.id);
        const o = await _();
        if (o.currentItemId)
          try {
            const s = (await M()).find((n) => n.id === o.currentItemId);
            s && (s.status === "READY" || s.status === "PENDING" || s.status === "WAITING_FOR_USER") && await ie(o.currentItemId, "IN_PROGRESS");
          } catch {
          }
        t({ success: !0 });
        break;
      }
      case "GET_ACTIVE_POST_FOR_TAB": {
        const o = await Y(), i = await te(), s = await _(), n = ((c = a.tab) == null ? void 0 : c.url) || ((u = e.payload) == null ? void 0 : u.url) || "", g = await ge(), f = (s.expectedGroupId || "").replace(/^grp_/, "").toLowerCase(), p = !!(g && s.isRunning && !s.isPaused && f && n.toLowerCase().includes(f));
        if (!!!(a.tab && (a.tab.id === i || o && a.tab.windowId === o || a.tab.id === s.activeTabId || p))) {
          t({ success: !0, payload: null, isUserTab: !0 });
          return;
        }
        await q((l = a.tab) == null ? void 0 : l.id);
        const [b, E, G, D, B] = await Promise.all([
          M(),
          _(),
          K(),
          oe(),
          Be()
        ]);
        let v = E.currentItemId && b.find((A) => A.id === E.currentItemId) || null;
        if (v && (v.status === "POSTED" || v.status === "SKIPPED") && (v = null), !v && n) {
          const A = G.find((N) => N.groupId && n.includes(N.groupId) || N.url && n.includes(N.url));
          A && (v = b.find((N) => N.groupId === A.id && (N.status === "READY" || N.status === "IN_PROGRESS" || N.status === "WAITING_FOR_USER")) || null);
        }
        if (!v && E.isRunning && !E.isPaused && (v = b.find((A) => A.status === "IN_PROGRESS" || A.status === "WAITING_FOR_USER") || Pe(b)), !v) {
          t({ success: !0, payload: null });
          return;
        }
        const U = G.find((A) => A.id === v.groupId) || null, w = D.find((A) => A.id === v.postId) || D[0] || null;
        let T = "";
        if (v.caption)
          T = Z(v.caption);
        else if (w != null && w.caption)
          T = Z(w.caption);
        else if (w != null && w.description)
          T = Z(w.description);
        else if (w) {
          const A = w.templateId ? B.find((N) => N.id === w.templateId) : void 0;
          T = Z(_t(w, A == null ? void 0 : A.content));
        }
        T = At(T);
        let $ = !0;
        if (U && n)
          if (!!(a.tab && (a.tab.id === s.activeTabId || a.tab.id === i || o && a.tab.windowId === o)))
            $ = !0;
          else {
            const N = (U.groupId || "").replace(/^grp_/, "").toLowerCase().trim(), be = (U.url || "").toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), Ce = n.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), et = N ? Ce.includes(N) : !1, tt = be ? Ce.includes(be) || be.includes(Ce) : !1;
            (N || be) && ($ = !!(et || tt));
          }
        const re = b.findIndex((A) => A.id === v.id) + 1, R = b.filter((A) => A.status === "POSTED").length, Ue = b.filter((A) => A.id !== v.id && (A.status === "READY" || A.status === "PENDING")).slice(0, 30).map((A) => ({
          id: A.id,
          groupId: A.groupId,
          groupName: A.groupName,
          groupUrl: A.groupUrl
        })), ve = await ae(), Ze = ((d = ve == null ? void 0 : ve.queue) == null ? void 0 : d.multiGroupBatchSize) || 9, Xe = {
          queueItem: v,
          group: U,
          post: w,
          caption: T,
          formattedPost: T,
          media: v.media || (w == null ? void 0 : w.images) || [],
          queueIndex: re > 0 ? re : 1,
          totalQueueItems: b.length,
          postedCount: R,
          isGroupMatch: $,
          expectedGroupName: U ? U.name : "Expected Group",
          expectedGroupUrl: U ? U.url : "",
          upcomingQueueItems: Ue,
          multiGroupBatchSize: Ze
        };
        t({ success: !0, payload: Xe });
        break;
      }
      case "OPEN_DASHBOARD": {
        let o = "src/pages/dashboard/index.html";
        try {
          const n = chrome.runtime.getURL("dist/src/pages/dashboard/index.html");
          (await fetch(n, { method: "HEAD" })).ok && (o = "dist/src/pages/dashboard/index.html");
        } catch {
        }
        const i = chrome.runtime.getURL(o), s = await chrome.tabs.query({ url: i });
        s.length > 0 && s[0].id ? await chrome.tabs.update(s[0].id, { active: !0 }) : await chrome.tabs.create({ url: i, active: !0 }), t({ success: !0 });
        break;
      }
      case "FOCUS_POSTING_TAB":
      case "FOCUS_ACTIVE_POSTING_TAB": {
        const o = await ge(), i = o ? null : await Y(), s = await te();
        if (!o && i && ((h = chrome.windows) != null && h.update))
          try {
            await chrome.windows.update(i, { focused: !0 });
          } catch {
          }
        if (s)
          try {
            if (await chrome.tabs.update(s, { active: !0 }), !o && ((m = chrome.windows) != null && m.update)) {
              const n = await chrome.tabs.get(s);
              n.windowId && await chrome.windows.update(n.windowId, { focused: !0 });
            }
          } catch {
          }
        t({ success: !0 });
        break;
      }
      case "GET_DEBUG_METRICS": {
        const o = await Le();
        t({ success: !0, debugMetrics: o.debugMetrics || null });
        break;
      }
      /* ================= AUTO-JOINER HANDLERS ================= */
      case "START_AUTO_JOIN": {
        const o = e.payload || {}, i = pt(o.searchUrl || ""), s = {
          searchUrl: i,
          delaySec: typeof o.delaySec == "number" ? Math.max(0, o.delaySec) : 0,
          maxGroups: typeof o.maxGroups == "number" ? o.maxGroups : 0,
          autoAnswerQuestions: o.autoAnswerQuestions !== !1,
          defaultAnswer: o.defaultAnswer || "Yes, I agree to the group rules and guidelines.",
          saveToGroups: o.saveToGroups !== !1,
          selectedCategory: o.selectedCategory || "Auto Joined"
        };
        await dt(s), await Re({
          status: "SEARCHING",
          searchUrl: i,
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
            config: s,
            requestedAt: Date.now()
          }
        });
        const n = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        let g = n.find((f) => f.url && f.url.includes("/search"));
        if (!g && n.length > 0 && (g = n[0]), g && g.id) {
          if (await chrome.tabs.update(g.id, { url: i, active: !0 }), !await ge() && g.windowId && ((I = chrome.windows) != null && I.update))
            try {
              await chrome.windows.update(g.windowId, { focused: !0 });
            } catch {
            }
        } else
          g = await chrome.tabs.create({ url: i, active: !0 });
        await O.info("background", `Started Auto-Join on: ${i}`), t({ success: !0, tabId: g == null ? void 0 : g.id, searchUrl: i });
        break;
      }
      case "PAUSE_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const i of o)
          i.id && chrome.tabs.sendMessage(i.id, { type: "PAUSE_AUTO_JOIN" }).catch(() => {
          });
        t({ success: !0 });
        break;
      }
      case "RESUME_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const i of o)
          i.id && chrome.tabs.sendMessage(i.id, { type: "RESUME_AUTO_JOIN" }).catch(() => {
          });
        t({ success: !0 });
        break;
      }
      case "STOP_AUTO_JOIN": {
        await chrome.storage.local.remove("agp_pending_auto_join");
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const i of o)
          i.id && chrome.tabs.sendMessage(i.id, { type: "STOP_AUTO_JOIN" }).catch(() => {
          });
        t({ success: !0 });
        break;
      }
      case "GET_AUTO_JOIN_STATE": {
        const o = await lt();
        t({ success: !0, state: o });
        break;
      }
      case "AUTO_JOIN_PROGRESS": {
        const o = e.payload;
        o && await Re(o), t({ success: !0 });
        break;
      }
      case "AUTO_JOIN_SAVE_GROUPS": {
        const o = e.payload;
        if (o && o.group) {
          const i = await K();
          if (!i.some(
            (n) => {
              var g;
              return n.groupId && n.groupId.toLowerCase() === ((g = o.group.groupId) == null ? void 0 : g.toLowerCase()) || n.url && o.group.url && n.url.toLowerCase() === o.group.url.toLowerCase();
            }
          )) {
            const n = [...i, o.group];
            await _e(n), await O.success("background", `Auto-joined group saved: "${o.group.name}" (Ready for posting)`), X("Facebook Group Added", `"${o.group.name}" is now saved and ready for posting.`);
          }
        }
        t({ success: !0 });
        break;
      }
      case "KEEPALIVE_PING": {
        await q((S = a.tab) == null ? void 0 : S.id), t({ success: !0, timestamp: Date.now() });
        break;
      }
      default:
        t({ success: !1, error: "Unknown message type" });
    }
  } catch (o) {
    const i = o instanceof Error ? o.message : String(o);
    console.error("[AGP:Background] Handler error:", i), t({ success: !1, error: i });
  }
})(), !0));
var We;
typeof chrome < "u" && ((We = chrome.windows) != null && We.onRemoved) && chrome.windows.onRemoved.addListener(async (e) => {
  if (V.has(e))
    return;
  const a = await Y();
  e === a ? (console.log("[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing."), await le(null), await k(null), setTimeout(async () => {
    if (z) return;
    const t = await _();
    t.isRunning && !t.isPaused && (console.log("[AGP:Worker] Queue is running; continuing next queue item..."), await x());
  }, 450)) : e === ee && (console.log("[AGP:Worker] Dedicated discovery window closed."), ee = null);
});
chrome.tabs.onRemoved.addListener(async (e) => {
  if (L.has(e))
    return;
  const a = await te();
  if (e === a) {
    console.log("[AGP:Worker] Posting tab closed. Checking if queue needs auto-recovery..."), await k(null);
    const t = await _();
    t.isRunning && !t.isPaused && setTimeout(async () => {
      if (z) return;
      const r = await _();
      if (r.isRunning && !r.isPaused) {
        const c = await M();
        Pe(c) && (console.log("[AGP:Worker] Tab removed during active queue. Auto-recovering to next item..."), await x());
      }
    }, 1e3);
  }
});
let Me = null;
async function ze() {
  var e;
  try {
    const a = await _();
    if (!a.isRunning || a.isPaused || z && Date.now() - Ee < 25e3)
      return;
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    const t = await M(), r = Pe(t);
    if (!r && !t.some(
      (u) => u.status === "READY" || u.status === "IN_PROGRESS" || u.status === "WAITING_FOR_USER"
    )) {
      console.log("[AGP:Watchdog] All queue items processed. Marking session complete."), await C({ ...a, isRunning: !1, currentItemId: null, activeTabId: null }), await X("Queue Completed", "All eligible items in the posting queue have been processed.");
      return;
    }
    if (!a.currentItemId && r) {
      console.log("[AGP:Watchdog] Queue is active but idle. Triggering next queue item..."), await x();
      return;
    }
    if (a.currentItemId) {
      const c = t.find((i) => i.id === a.currentItemId);
      if (!c) {
        console.warn(`[AGP:Watchdog] Current item ${a.currentItemId} not found in queue. Advancing...`), await x();
        return;
      }
      if (c.status === "POSTED" || c.status === "SKIPPED" || c.status === "FAILED") {
        console.log(`[AGP:Watchdog] Current item ${c.id} already ${c.status}. Advancing to next item...`), await C({ ...a, currentItemId: null }), await x();
        return;
      }
      const u = await Ct(), l = u > 0 && Date.now() - u < 2e4, d = c.startedAt || u || a.sessionStartedAt || 0, h = c.startedAt ? Date.now() - c.startedAt : d ? Date.now() - d : 0, I = (await oe()).find((i) => i.id === c.postId), S = !!((e = I == null ? void 0 : I.images) != null && e.some((i) => i.includes("video") || i.includes("data:video") || i.endsWith(".mp4")));
      if (l ? h > (S ? 18e4 : 12e4) : h > 75e3) {
        console.warn(`[AGP:Watchdog] Item ${c.id} stalled for ${Math.round(h / 1e3)}s (>75s). Recycling tab & auto-skipping to keep queue flowing...`), Ae = !0, await De(c.id, "Watchdog auto-recovery: Response took too long (>75s)"), await C({ ...a, currentItemId: null }), await x();
        return;
      }
      if (a.activeTabId)
        try {
          const i = await chrome.tabs.get(a.activeTabId);
          (!i || i.discarded) && (console.warn("[AGP:Watchdog] Active posting tab is dead or discarded. Auto-recovering next item..."), Ae = !0, await k(null), await x());
        } catch {
          console.warn("[AGP:Watchdog] Active posting tab no longer exists. Auto-recovering next item..."), await k(null), await x();
        }
    }
  } catch (a) {
    console.warn("[AGP:Watchdog] Error in watchdog tick:", a);
  }
}
Me || (Me = setInterval(ze, 5e3));
try {
  chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 0.5 });
} catch {
  try {
    chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 1 });
  } catch {
  }
}
chrome.alarms.onAlarm.addListener(async (e) => {
  e.name === "AGP_QUEUE_WATCHDOG" && await ze();
});
chrome.runtime.onConnect.addListener((e) => {
  e.name === "AGP_QUEUE_KEEPALIVE" && e.onMessage.addListener(async () => {
    await q();
    try {
      e.postMessage({ type: "PONG", timestamp: Date.now() });
    } catch {
    }
  });
});
