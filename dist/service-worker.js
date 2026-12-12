const tt = {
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
}, B = {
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
}, Me = [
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
], T = {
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
}, xe = () => {
  var e;
  return typeof chrome < "u" && !!((e = chrome.storage) != null && e.local);
}, ce = {};
async function x(e, a) {
  if (xe())
    return new Promise((t) => {
      chrome.storage.local.get([e], (r) => {
        if (chrome.runtime.lastError) {
          console.warn(`Storage get error for ${e}:`, chrome.runtime.lastError), t(ce[e] !== void 0 ? ce[e] : a);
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
  return ce[e] !== void 0 ? ce[e] : a;
}
async function M(e, a) {
  if (ce[e] = a, xe())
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
function qe(e) {
  return e && e.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi, "_") || "default_account";
}
async function Ee() {
  return x(T.ACCOUNT_GROUPS, {});
}
let Ge = !1;
async function De() {
  const e = await Ee(), a = /* @__PURE__ */ new Map(), t = (l) => {
    if (!l || !l.id || pe(l)) return;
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
  (await x(T.GROUPS, [])).forEach(t);
  const c = Array.from(a.values());
  return c.filter((l) => l.selected).length > 50 && (c.forEach((l) => {
    l.selected = !1;
  }), Ge || (Ge = !0, at().catch(() => {
  }))), c;
}
async function at() {
  var r;
  const e = await Ee();
  let a = !1;
  for (const c of Object.keys(e))
    (r = e[c]) != null && r.groups && Array.isArray(e[c].groups) && (e[c].groups = e[c].groups.map((u) => ({ ...u, selected: !1 })), a = !0);
  a && await M(T.ACCOUNT_GROUPS, e);
  const t = await x(T.GROUPS, []);
  if (t.some((c) => c.selected)) {
    const c = t.map((u) => ({ ...u, selected: !1 }));
    await M(T.GROUPS, c);
  }
}
async function W(e) {
  if (e === "all")
    return De();
  const a = await F(), t = qe(e || (a == null ? void 0 : a.userId) || (a == null ? void 0 : a.name)), r = await Ee();
  if (r[t] && Array.isArray(r[t].groups) && r[t].groups.length > 0) {
    const h = r[t].groups.filter((f) => !pe(f));
    if (h.length > 0)
      return h.filter((f) => f.selected).length > 50 && h.forEach((f) => {
        f.selected = !1;
      }), h;
  }
  const u = (await x(T.GROUPS, [])).filter((d) => !pe(d));
  if (u.length > 0)
    return u.filter((d) => d.selected).length > 50 && u.forEach((d) => {
      d.selected = !1;
    }), u;
  const l = await De();
  return l.length > 0 ? l : [];
}
async function Ie(e, a) {
  const t = (e || []).filter((d) => !pe(d)), r = await F(), c = qe(a || (r == null ? void 0 : r.userId) || (r == null ? void 0 : r.name)), u = await Ee(), l = u[c] || {
    accountContext: c,
    accountInfo: r || { isLoggedIn: !0, name: "Facebook User", lastSyncedAt: Date.now() },
    groups: [],
    lastSyncedAt: Date.now()
  };
  u[c] = {
    ...l,
    groups: t,
    lastSyncedAt: Date.now()
  }, await M(T.ACCOUNT_GROUPS, u), await M(T.GROUPS, t);
}
function pe(e) {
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
async function Z() {
  return x(T.POSTS, []);
}
async function ot(e) {
  await M(T.POSTS, e);
}
async function Fe() {
  return x(T.TEMPLATES, Me);
}
async function N() {
  return x(T.QUEUE, []);
}
async function _e(e) {
  await M(T.QUEUE, e);
}
const rt = {
  isRunning: !1,
  isPaused: !1,
  currentItemId: null,
  activeTabId: null,
  sessionStartedAt: null,
  pacingDelayRemaining: 0
};
async function y() {
  return x(T.QUEUE_STATE, rt);
}
async function G(e) {
  await M(T.QUEUE_STATE, e);
}
async function We() {
  return x(T.HISTORY, []);
}
async function $e(e) {
  await M(T.HISTORY, e);
}
async function it(e) {
  const a = await We();
  a.unshift(e), a.length > 500 && (a.length = 500), await $e(a);
}
async function nt() {
  return x(T.LOGS, []);
}
async function st(e) {
  await M(T.LOGS, e);
}
async function ct(e) {
  const a = await nt();
  a.unshift(e), a.length > 300 && (a.length = 300), await st(a);
}
async function z() {
  const e = await x(T.SETTINGS, B);
  return {
    ...B,
    ...e,
    general: { ...B.general, ...(e == null ? void 0 : e.general) || {} },
    queue: { ...B.queue, ...(e == null ? void 0 : e.queue) || {} },
    ai: { ...B.ai, ...(e == null ? void 0 : e.ai) || {} },
    facebook: { ...B.facebook, ...(e == null ? void 0 : e.facebook) || {} },
    webhook: { ...B.webhook, ...(e == null ? void 0 : e.webhook) || {} }
  };
}
async function Be(e) {
  const a = await z(), t = {
    ...a,
    ...e,
    general: { ...a.general, ...e.general || {} },
    queue: { ...a.queue, ...e.queue || {} },
    ai: { ...a.ai, ...e.ai || {} },
    facebook: { ...a.facebook, ...e.facebook || {} },
    webhook: { ...a.webhook, ...e.webhook || {} }
  };
  return await M(T.SETTINGS, t), t;
}
async function F() {
  return x(T.FACEBOOK_ACCOUNT, null);
}
async function ge(e) {
  await M(T.FACEBOOK_ACCOUNT, e);
}
async function ut() {
  return x(T.AUTO_JOIN_STATE, tt);
}
async function Ue(e) {
  await M(T.AUTO_JOIN_STATE, e);
}
async function lt(e) {
  await M(T.AUTO_JOIN_CONFIG, e);
}
function we(e = "id") {
  const a = Math.random().toString(36).substring(2, 9), t = Date.now().toString(36);
  return `${e}_${t}_${a}`;
}
function Y(e) {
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
function dt(e) {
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
class pt extends Error {
  constructor(a, t, r) {
    super(r || `Invalid queue transition from ${a} to ${t}`), this.from = a, this.to = t, this.name = "QueueTransitionError";
  }
}
const ft = {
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
function wt(e, a) {
  if (e === a) return !0;
  const t = ft[e];
  return !!(t && t.includes(a));
}
function Qe(e, a, t) {
  if (!wt(e.status, a))
    throw new pt(e.status, a);
  const r = Date.now(), c = {
    ...e,
    status: a
  };
  return a === "IN_PROGRESS" && !e.startedAt && (c.startedAt = r), (a === "POSTED" || a === "SKIPPED" || a === "FAILED") && (c.completedAt = r), a === "FAILED" ? (c.errorMessage = "Operation failed", c.retryCount = (e.retryCount || 0) + 1) : a === "READY" && e.status === "FAILED" && (c.errorMessage = void 0), c;
}
class mt {
  async writeLog(a, t, r, c) {
    const u = {
      id: we("log"),
      timestamp: Date.now(),
      level: a,
      source: t,
      message: r,
      details: c
    }, l = `[AGP:${t.toUpperCase()}][${a}]`;
    a === "ERROR" ? console.error(l, r, c || "") : a === "WARNING" ? console.warn(l, r, c || "") : console.log(l, r, c || "");
    try {
      await ct(u);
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
const D = new mt();
function gt(e) {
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
async function ht(e, a, t = "READY", r, c) {
  const [u, l] = await Promise.all([W(), Z()]), d = r && r.length > 0 ? r : u, h = c || l.find((P) => P.id === a);
  let f = 0;
  const I = e.map((P) => {
    f++;
    const o = d.find(
      (s) => s.id === P || s.groupId && s.groupId.toLowerCase() === P.toLowerCase() || s.url && s.url.includes(P)
    );
    let i = o == null ? void 0 : o.url;
    return i || (P.startsWith("http") ? i = P : !P.startsWith("grp_") && !P.startsWith("queue_") ? i = `https://www.facebook.com/groups/${P}/` : i = ""), {
      id: we("queue"),
      groupId: P,
      groupName: o ? o.name : "Facebook Group",
      groupUrl: i,
      postId: a,
      caption: (h == null ? void 0 : h.caption) || (h == null ? void 0 : h.description) || void 0,
      media: void 0,
      // Lean: post.images will be used directly to avoid gigabytes of duplicate base64
      status: t,
      order: f,
      createdAt: Date.now()
    };
  });
  return await _e(I), await D.info("queue", `Created clean posting queue for ${I.length} groups`), I;
}
function ye(e) {
  const a = e.find((t) => t.status === "READY");
  return a || e.find((t) => t.status === "PENDING") || null;
}
async function ee(e, a, t) {
  const r = await N(), c = r.findIndex((l) => l.id === e);
  if (c === -1)
    throw new Error(`Queue item ${e} not found`);
  const u = Qe(r[c], a);
  return r[c] = u, await _e(r), { queue: r, updatedItem: u };
}
async function It(e, a) {
  const t = Array.from(new Set(e.filter(Boolean)));
  if (t.length === 0) return [];
  const [r, c, u, l] = await Promise.all([
    N(),
    W(),
    Z(),
    We()
  ]), d = Date.now(), h = [], f = [];
  let I = !1;
  for (const o of t) {
    const i = r.findIndex((p) => p.id === o);
    if (i === -1 || r[i].status === "POSTED") continue;
    const s = Qe(r[i], "POSTED");
    r[i] = s, h.push(s);
    const n = c.find(
      (p) => p.id === s.groupId || p.groupId && p.groupId.toLowerCase() === s.groupId.toLowerCase()
    ), w = u.find((p) => p.id === s.postId), g = s.startedAt ? Math.max(1, Math.round((d - s.startedAt) / 1e3)) : void 0;
    f.push({
      id: we("hist"),
      queueItemId: s.id,
      groupId: s.groupId,
      groupName: n ? n.name : s.groupName || "Unknown Group",
      groupUrl: n ? n.url : s.groupUrl || "",
      postId: s.postId,
      postTitle: w ? w.title : "Untitled Post",
      productName: w ? w.productName : "",
      status: "POSTED",
      postedAt: d,
      notes: "Confirmed posting on Facebook",
      durationSeconds: g
    }), n && (n.postCount = (n.postCount || 0) + 1, n.lastPostedAt = d, n.status = "POSTED", I = !0);
  }
  if (h.length === 0) return [];
  const P = [_e(r)];
  if (f.length > 0) {
    const o = [...f, ...l];
    o.length > 500 && (o.length = 500), P.push($e(o));
  }
  return I && P.push(Ie(c)), await Promise.all(P), await D.success(
    "queue",
    `Marked ${h.length} group(s) as POSTED`
  ), h;
}
async function ve(e, a = "User skipped") {
  const { updatedItem: t } = await ee(e, "SKIPPED"), [r, c] = await Promise.all([W(), Z()]), u = r.find((h) => h.id === t.groupId), l = c.find((h) => h.id === t.postId), d = {
    id: we("hist"),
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
  return await it(d), await D.info("queue", `Post marked as SKIPPED for group: ${u ? u.name : t.groupId}`), t;
}
function bt(e, a) {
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
  return Y(t).split(`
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
    return Y(e.caption);
  if (a) {
    const c = bt(e), u = Et(a, c);
    if (u.trim()) return Y(u);
  }
  if (e.caption && e.caption.trim())
    return Y(e.caption.trim());
  const t = [], r = e.productName || e.title;
  if (r && r !== "Facebook Group Listing" && r !== "Untitled Post" && t.push(r), e.price && e.price.trim()) {
    const c = e.oldPrice ? `Price: ${e.price} (Prev: ${e.oldPrice})` : `Price: ${e.price}`;
    t.push(c);
  }
  return e.description && e.description.trim() && t.push(e.description.trim()), e.features && e.features.trim() && t.push(`Features:
${e.features.trim()}`), e.location && e.location.trim() && t.push(`Location: ${e.location.trim()}`), e.deliveryInfo && e.deliveryInfo.trim() && t.push(`Delivery: ${e.deliveryInfo.trim()}`), e.contactInfo && e.contactInfo.trim() && t.push(`Contact: ${e.contactInfo.trim()}`), e.callToAction && e.callToAction.trim() && t.push(e.callToAction.trim()), t.join(`

`).trim();
}
function yt(e) {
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
async function te(e, a) {
  try {
    const t = await z();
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
      D.warning("queue", `Webhook dispatch to ${t.webhook.endpoint} failed: ${u}`);
    });
  } catch (t) {
    console.warn("Webhook error:", t);
  }
}
function At(e, a) {
  if (!e || !e.trim())
    return a ? a.split(/[-_.]+/).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ") : "Facebook Group";
  let t = e.trim();
  return t = t.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i, ""), t = t.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i, ""), t = t.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i, ""), t = t.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i, ""), t = t.replace(/\s*·\s*\d+.*members.*$/i, ""), t = t.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i, ""), t = t.replace(/\s*·\s*[^\n]+/i, ""), (t.toLowerCase() === "visit" || t.toLowerCase() === "group" || t.toLowerCase() === "view group") && a ? a.split(/[-_.]+/).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ") : t.trim() || "Facebook Group";
}
const Te = "agp_discovery_progress";
function St() {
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
const Oe = {
  state: "NOT_CONNECTED",
  foundCount: 0,
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  message: 'Click "Sync Facebook Groups" to discover all joined groups.',
  debugMetrics: St()
};
async function ke() {
  var e;
  return typeof chrome < "u" && ((e = chrome.storage) != null && e.local) ? new Promise((a) => {
    chrome.storage.local.get([Te], (t) => {
      a(t[Te] || Oe);
    });
  }) : Oe;
}
async function K(e) {
  var a;
  typeof chrome < "u" && ((a = chrome.storage) != null && a.local) && await chrome.storage.local.set({ [Te]: e });
}
async function Ke(e, a) {
  var g;
  const t = (a == null ? void 0 : a.accountContext) || ((g = await F()) == null ? void 0 : g.name) || "default_account", r = await W(t), c = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), d = (p) => p.trim().toLowerCase().replace(/\s+/g, " ");
  r.forEach((p) => {
    p.groupId && c.set(p.groupId.toLowerCase(), p), p.url && u.set(p.url.toLowerCase().replace(/\/$/, ""), p), p.name && l.set(d(p.name), p);
  });
  let h = 0, f = 0;
  const I = Date.now(), P = [], o = /* @__PURE__ */ new Set();
  for (const p of e) {
    if (pe(p)) continue;
    const E = (p.groupId || "").toLowerCase(), b = (p.url || "").toLowerCase().replace(/\/$/, ""), _ = d(p.name || "");
    let v = (E ? c.get(E) : void 0) || (b ? u.get(b) : void 0) || (_ && _.length >= 3 ? l.get(_) : void 0);
    const m = At(p.name || "", p.groupId);
    if (v)
      f++, o.add(v.id), m && (!v.name || v.name.includes("·") || v.name.length < m.length) && (v.name = m), p.imageUrl && !v.imageUrl && (v.imageUrl = p.imageUrl), p.privacy && p.privacy !== "UNKNOWN" && (v.privacy = p.privacy), v.verified = !0, v.source = "facebook-ui", v.accountContext = t, v.discoveredAt = I, v.updatedAt = I;
    else {
      h++;
      const S = p.groupId ? `grp_${p.groupId.replace(/[^a-zA-Z0-9_-]/g, "")}` : we("grp"), C = p.url.startsWith("http") ? p.url : `https://www.facebook.com/groups/${p.groupId}/`, R = {
        id: S,
        name: m,
        url: C,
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
      P.push(R), E && c.set(E, R), b && u.set(b, R), _ && l.set(_, R), o.add(R.id);
    }
  }
  let i;
  if ((a == null ? void 0 : a.syncMode) === "exact") {
    const p = (b) => b.source === "manual" || b.category && b.category !== "Discovered", E = r.filter((b) => o.has(b.id) || p(b));
    i = [...P, ...E];
  } else
    i = [...P, ...r];
  const s = [], n = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Set();
  for (const p of i) {
    const E = p.url.toLowerCase().replace(/\/$/, "");
    !n.has(p.id) && !w.has(E) && (n.add(p.id), w.add(E), s.push(p));
  }
  return await Ie(s, t), await D.info(
    "dashboard",
    `Group discovery merged (${(a == null ? void 0 : a.syncMode) || "merge"}): ${h} imported, ${f} duplicates, total ${s.length}`
  ), {
    imported: h,
    duplicates: f,
    totalStored: s.length,
    verifiedCount: s.filter((p) => p.verified).length
  };
}
console.log("[AGP:Background] Service Worker starting with Group Discovery...");
var Ne;
typeof chrome < "u" && ((Ne = chrome.action) != null && Ne.onClicked) && chrome.action.onClicked.addListener(async () => {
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
    const a = await z();
    a ? a.queue && a.queue.delayBetweenItemsSec > 3 && (a.queue.delayBetweenItemsSec = 0, await Be(a)) : await chrome.storage.local.set({ agp_settings: B }), await Ye();
    const t = await Fe();
    (!t || t.length === 0) && await chrome.storage.local.set({ agp_templates: Me }), await D.info("background", `AI Group Poster installed/updated (${e.reason})`);
  } catch (a) {
    console.error("Error during onInstalled initialization:", a);
  }
});
async function Ye(e = !1) {
  try {
    const a = await N();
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
async function J(e, a) {
  try {
    if (!(await z()).general.notificationsEnabled) return;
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
    const r = await y();
    if (!r.isRunning || r.isPaused)
      break;
    await G({ ...r, pacingDelayRemaining: a });
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    await new Promise((c) => setTimeout(c, 1e3)), a--;
  }
  const t = await y();
  await G({ ...t, pacingDelayRemaining: 0 });
}
let ue = null, ae = null, se = null;
async function de() {
  var e;
  if (se !== null) return se;
  try {
    if (typeof navigator < "u" && /android|mobile|kiwi/i.test(navigator.userAgent || ""))
      return se = !0, !0;
    if (typeof chrome < "u" && ((e = chrome.runtime) != null && e.getPlatformInfo)) {
      const a = await new Promise((t) => {
        try {
          chrome.runtime.getPlatformInfo((r) => t(r || null));
        } catch {
          t(null);
        }
      });
      if ((a == null ? void 0 : a.os) === "android")
        return se = !0, !0;
    }
  } catch {
  }
  return se = !1, !1;
}
async function V() {
  if (ue) return ue;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_window_id");
    e != null && e.agp_active_posting_window_id && (ue = e.agp_active_posting_window_id);
  } catch {
  }
  return ue;
}
async function ie(e) {
  ue = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_window_id: e }) : await chrome.storage.local.remove("agp_active_posting_window_id");
  } catch {
  }
}
async function H() {
  if (ae) return ae;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_tab_id");
    e != null && e.agp_active_posting_tab_id && (ae = e.agp_active_posting_tab_id);
  } catch {
  }
  return ae;
}
async function O(e) {
  ae = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_tab_id: e }) : await chrome.storage.local.remove("agp_active_posting_tab_id");
  } catch {
  }
}
let X = null, he = 0, le = 0, be = !1, oe = "";
const fe = /* @__PURE__ */ new Set();
async function q(e) {
  try {
    const a = { agp_last_heartbeat_at: Date.now() };
    e && (a.agp_last_heartbeat_tab_id = e), await chrome.storage.local.set(a);
  } catch {
  }
}
async function Tt() {
  try {
    const e = await chrome.storage.local.get("agp_last_heartbeat_at");
    return Number((e == null ? void 0 : e.agp_last_heartbeat_at) || 0);
  } catch {
    return 0;
  }
}
async function vt() {
  if (le > 0) return le;
  try {
    const e = await chrome.storage.local.get("agp_tab_nav_count");
    typeof (e == null ? void 0 : e.agp_tab_nav_count) == "number" && (le = e.agp_tab_nav_count);
  } catch {
  }
  return le;
}
async function Q(e) {
  le = e;
  try {
    await chrome.storage.local.set({ agp_tab_nav_count: e });
  } catch {
  }
}
async function L() {
  return X && Date.now() - he < 25e3 || (he = Date.now(), X = Ve().finally(() => {
    X = null, he = 0;
  })), X;
}
async function Ve() {
  var b, _, v;
  const e = await y();
  if (!e.isRunning || e.isPaused)
    return;
  const a = await N(), t = ye(a);
  if (!t) {
    const m = await V(), S = await H();
    if (m) {
      try {
        await chrome.windows.remove(m);
      } catch {
      }
      await ie(null), await O(null);
    } else if (S) {
      try {
        await chrome.tabs.remove(S);
      } catch {
      }
      await O(null);
    }
    await Q(0);
    const C = await y();
    await G({
      ...C,
      isRunning: !1,
      isPaused: !1,
      currentItemId: null,
      activeTabId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0
    }), await J("Queue Completed", "All eligible items in the posting queue have been processed."), await D.success("queue", "Queue session completed successfully"), await te("QUEUE_COMPLETED", { totalProcessed: a.length });
    return;
  }
  const [r, c] = await Promise.all([W(), Z()]);
  let u = r.find(
    (m) => m.id === t.groupId || m.groupId && t.groupId && m.groupId.toLowerCase() === t.groupId.toLowerCase() || m.url && t.groupId && m.url.includes(t.groupId)
  ), l = t.groupUrl || (u == null ? void 0 : u.url) || "";
  if (!l && t.groupId && !t.groupId.startsWith("grp_") && !t.groupId.startsWith("queue_") && (l = t.groupId.startsWith("http") ? t.groupId : `https://www.facebook.com/groups/${t.groupId}/`), !l || l.includes("/groups/grp_") || !l.includes("facebook.com")) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${l}" for item ${t.id}. Skipping...`), await ve(t.id), await Ve();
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
  let h = c.find((m) => m.id === t.postId) || c[0];
  h || (h = {
    id: t.postId || "post_default",
    title: "Facebook Group Listing",
    productName: "Facebook Group Listing",
    caption: t.caption || "",
    description: t.caption || "",
    images: t.media || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }), await ee(t.id, "IN_PROGRESS"), await q();
  let f;
  const I = await de(), P = I ? 12 : 20, o = await vt(), i = I ? null : await V();
  let s = !1;
  if (i && !I && ((b = chrome.windows) != null && b.get))
    try {
      const m = await chrome.windows.get(i, { populate: !0 });
      m && m.id && (s = !0);
    } catch {
      s = !1, await ie(null), await O(null);
    }
  const n = await H();
  let w = null;
  const g = be || n !== null && o >= P;
  if (be = !1, n && g && (w = n, console.log(`[AGP:Worker] Recycling automation tab #${n} after ${o} navigations to prevent memory bloat/OOM.`), await O(null), await Q(0)), n && !g && (I || s))
    try {
      const m = await chrome.tabs.get(n);
      if (m && m.id && !m.discarded) {
        f = m.id, ae = f, await Q(o + 1);
        const S = await y();
        if (await G({
          ...S,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          activeTabId: f,
          expectedGroupId: d.groupId || d.id,
          expectedGroupName: d.name,
          expectedGroupUrl: d.url,
          currentGroupMatch: !0
        }), oe = m.url || "", await chrome.tabs.update(f, { url: d.url, active: !0 }), await re(f, 12e3), chrome.tabs.sendMessage(f, { type: "AGP_NAVIGATE_TO_GROUP", url: d.url }).catch(() => {
        }), !I && s && i && ((_ = chrome.windows) != null && _.update))
          try {
            await chrome.windows.update(i, { focused: !0 });
          } catch {
          }
      } else
        m != null && m.id && m.discarded && (w = m.id), await O(null);
    } catch {
      await O(null);
    }
  const p = I ? null : await V();
  if (!f && s && p)
    try {
      const m = await y();
      await G({
        ...m,
        isRunning: !0,
        isPaused: !1,
        currentItemId: t.id,
        expectedGroupId: d.groupId || d.id,
        expectedGroupName: d.name,
        expectedGroupUrl: d.url,
        currentGroupMatch: !0
      }), f = (await chrome.tabs.create({
        windowId: p,
        url: d.url,
        active: !0
      })).id, await O(f ?? null), await Q(1), f && (await G({
        ...await y(),
        activeTabId: f,
        currentItemId: t.id
      }), oe = "", await re(f, 12e3));
    } catch (m) {
      console.warn("[AGP:Worker] Failed to create tab inside automation window:", m);
    }
  if (!f && !I)
    try {
      if (chrome.windows && chrome.windows.create) {
        const m = await y();
        await G({
          ...m,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          expectedGroupId: d.groupId || d.id,
          expectedGroupName: d.name,
          expectedGroupUrl: d.url,
          currentGroupMatch: !0
        });
        const S = await chrome.windows.create({
          url: d.url,
          type: "popup",
          width: 960,
          height: 720,
          top: 60,
          left: 60,
          focused: !0
        });
        S && S.type === "popup" && S.id && await ie(S.id), S != null && S.tabs && S.tabs.length > 0 ? f = S.tabs[0].id : S != null && S.id && (f = (v = (await chrome.tabs.query({ windowId: S.id }))[0]) == null ? void 0 : v.id), await O(f ?? null), await Q(1), f && (await G({
          ...await y(),
          activeTabId: f,
          currentItemId: t.id
        }), oe = "", await re(f, 12e3));
      }
    } catch (m) {
      console.warn("[AGP:Worker] Popup window creation not supported (mobile Kiwi/Android fallback):", m);
    }
  if (!f)
    try {
      const m = await y();
      await G({
        ...m,
        isRunning: !0,
        isPaused: !1,
        currentItemId: t.id,
        expectedGroupId: d.groupId || d.id,
        expectedGroupName: d.name,
        expectedGroupUrl: d.url,
        currentGroupMatch: !0
      }), f = (await chrome.tabs.create({ url: d.url, active: !0 })).id, await O(f ?? null), await Q(1), f && (await G({
        ...await y(),
        activeTabId: f,
        currentItemId: t.id
      }), oe = "", await re(f, 12e3));
    } catch (m) {
      console.error("[AGP:Worker] Failed to create group tab:", m);
    }
  w && w !== f && (fe.add(w), chrome.tabs.remove(w).catch(() => {
  }).finally(() => {
    setTimeout(() => fe.delete(w), 3e3);
  }));
  const E = await y();
  await G({
    ...E,
    isRunning: !0,
    isPaused: !1,
    currentItemId: t.id,
    activeTabId: f ?? null,
    expectedGroupId: d.groupId || d.id,
    expectedGroupName: d.name,
    expectedGroupUrl: d.url,
    currentGroupMatch: !0
  }), await q(f), D.info("queue", `Opening group: ${d.name} (${d.url})`).catch(() => {
  }), J("Group Opened", `Review your prepared post for: ${d.name}`).catch(() => {
  }), te("POST_READY", { groupId: d.id, postId: h.id, groupName: d.name }).catch(() => {
  });
}
let j = null, ne = null;
async function re(e, a = 15e3) {
  const t = oe;
  oe = "";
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
async function Ct() {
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
  await K(e);
  let a = null, t = null, r = null;
  try {
    const d = "https://www.facebook.com/groups/joins/?nav_source=tab", h = await de();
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
          i && i.type === "popup" && i.id && (a = i.id, j = a), i != null && i.tabs && i.tabs.length > 0 ? r = i.tabs[0].id ?? null : a && (r = ((c = (await chrome.tabs.query({ windowId: a }))[0]) == null ? void 0 : c.id) ?? null);
        }
      } catch (i) {
        console.warn("[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):", i);
      }
    if (r || (r = (await chrome.tabs.create({ url: d, active: !0 })).id ?? null, t = r, ne = r), !r)
      throw new Error("Failed to resolve Facebook tab for group sync.");
    console.log(`[AGP:Worker] Facebook sync target ready (Win #${a}, Tab #${r}, Mobile: ${h})`), await re(r, 16e3), await new Promise((i) => setTimeout(i, 400));
    const f = async () => {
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
    await K({
      state: "DISCOVERING",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: "PARTIAL",
      message: "Scanning Facebook joined groups...",
      lastDiscoveredAt: Date.now()
    });
    let I = await f();
    if (!(I != null && I.success) && (I != null && I.channelError) && (await re(r, 8e3), I = await f()), a) {
      try {
        await chrome.windows.remove(a);
      } catch (i) {
        console.warn("[AGP:Worker] Popup window auto-close note:", i);
      }
      j = null;
    } else if (t) {
      try {
        await chrome.tabs.remove(t);
      } catch (i) {
        console.warn("[AGP:Worker] Sync tab auto-close note:", i);
      }
      ne = null;
    }
    if (I != null && I.success && I.payload) {
      const i = I.payload, s = i.groups || [], n = i.profile, w = (n == null ? void 0 : n.userId) || (n == null ? void 0 : n.name) || void 0, g = await F(), p = ((n == null ? void 0 : n.name) || (g == null ? void 0 : g.name) || "").trim();
      g != null && g.name && (n != null && n.name) && g.name.trim().toLowerCase() !== n.name.trim().toLowerCase() && console.log(`[AGP:Worker] Account changed from "${g.name}" to "${n.name}". Isolated storage.`);
      const E = await Ke(s, {
        syncMode: "merge",
        accountContext: w
      }), b = {
        isLoggedIn: !!(n != null && n.isLoggedIn || n != null && n.name),
        name: p || "Facebook User",
        profileUrl: (n == null ? void 0 : n.profileUrl) || (g == null ? void 0 : g.profileUrl) || "https://www.facebook.com",
        avatarUrl: (n == null ? void 0 : n.avatarUrl) || (g == null ? void 0 : g.avatarUrl) || "",
        userId: (n == null ? void 0 : n.userId) || (g == null ? void 0 : g.userId) || "",
        totalGroupsCount: E.totalStored,
        lastSyncedAt: Date.now()
      };
      await ge(b);
      const _ = i.outcome || (i.isPartial ? "PARTIAL" : "COMPLETE"), v = i.completionReason || (_ === "COMPLETE" ? "TARGET_REACHED" : "STAGNANT_TIMEOUT");
      let m = "";
      _ === "COMPLETE" ? m = `${E.totalStored} verified groups found — scan complete.` : m = `${E.totalStored} verified groups found — Facebook did not expose the complete list.`;
      const S = {
        state: _ === "COMPLETE" ? "DISCOVERY_COMPLETE" : "DISCOVERY_PARTIAL",
        foundCount: i.totalFoundOnPage || E.totalStored,
        importedCount: E.imported,
        duplicateCount: E.duplicates,
        errorCount: 0,
        outcome: _,
        completionReason: v,
        targetCount: ((u = i.debugMetrics) == null ? void 0 : u.targetCount) ?? null,
        targetCountStatus: ((l = i.debugMetrics) == null ? void 0 : l.targetCountStatus) ?? "UNAVAILABLE",
        debugMetrics: i.debugMetrics,
        message: m,
        lastDiscoveredAt: Date.now()
      };
      return await K(S), _ === "COMPLETE" ? (await J("Facebook Groups Synced", m), await D.success("dashboard", m)) : (await J("Facebook Groups Synced (Partial)", m), await D.info("dashboard", m)), S;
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
    return await K(o), o;
  } catch (d) {
    if (a) {
      try {
        await chrome.windows.remove(a);
      } catch {
      }
      j = null;
    } else if (t) {
      try {
        await chrome.tabs.remove(t);
      } catch {
      }
      ne = null;
    }
    const f = {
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
    return await K(f), f;
  }
}
chrome.runtime.onMessage.addListener((e, a, t) => ((async () => {
  var r, c, u, l, d, h, f, I, P;
  try {
    switch (e.type) {
      case "START_GROUP_DISCOVERY": {
        const o = await Ct();
        t({ success: !0, progress: o });
        break;
      }
      case "CANCEL_GROUP_DISCOVERY": {
        if (j) {
          try {
            await chrome.windows.remove(j);
          } catch {
          }
          j = null;
        }
        if (ne) {
          try {
            await chrome.tabs.remove(ne);
          } catch {
          }
          ne = null;
        }
        await K({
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
        const o = await ke();
        t({ success: !0, progress: o });
        break;
      }
      case "GROUP_BATCH_DISCOVERED": {
        const o = e.payload;
        if (o && o.liveGroups && Array.isArray(o.liveGroups)) {
          try {
            await Ke(o.liveGroups, { syncMode: "merge" });
          } catch (i) {
            console.warn("[AGP:Worker] Live batch merge warning:", i);
          }
          await K({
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
        o && typeof o.foundCount == "number" && await K({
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
        const [o, i] = await Promise.all([N(), y()]), s = gt(o);
        t({ success: !0, queue: o, state: i, stats: s });
        break;
      }
      case "DETECT_FB_SESSION": {
        const i = (await chrome.tabs.query({})).find((s) => s.url && s.url.includes("facebook.com"));
        if (i && i.id)
          return await (async () => {
            chrome.tabs.sendMessage(i.id, { type: "GET_FACEBOOK_USER_INFO" }, async (n) => {
              const w = await W();
              if (chrome.runtime.lastError || !n) {
                if (chrome.scripting && i.id)
                  try {
                    await chrome.scripting.executeScript({
                      target: { tabId: i.id },
                      files: ["facebook-content.js"]
                    }), setTimeout(() => {
                      chrome.tabs.sendMessage(i.id, { type: "GET_FACEBOOK_USER_INFO" }, async (p) => {
                        if (p && p.profile && p.profile.isLoggedIn) {
                          const E = {
                            isLoggedIn: !0,
                            name: p.profile.name,
                            profileUrl: p.profile.profileUrl,
                            avatarUrl: p.profile.avatarUrl,
                            userId: p.profile.userId,
                            totalGroupsCount: w.length,
                            lastSyncedAt: Date.now()
                          };
                          await ge(E), t({ success: !0, account: E });
                        } else {
                          const E = await F();
                          t({ success: !0, account: E });
                        }
                      });
                    }, 400);
                    return;
                  } catch {
                  }
                const g = await F();
                t({ success: !0, account: g });
                return;
              }
              if (n && n.profile && n.profile.isLoggedIn) {
                const g = {
                  isLoggedIn: !0,
                  name: n.profile.name,
                  profileUrl: n.profile.profileUrl,
                  avatarUrl: n.profile.avatarUrl,
                  userId: n.profile.userId,
                  totalGroupsCount: w.length,
                  lastSyncedAt: Date.now()
                };
                await ge(g), t({ success: !0, account: g });
              } else {
                const g = await F();
                t({ success: !0, account: g });
              }
            });
          })(), !0;
        {
          const s = await F();
          t({ success: !0, account: s });
        }
        break;
      }
      case "FB_USER_PROFILE_DETECTED": {
        const o = e.payload;
        if (o && o.name) {
          const i = await F();
          await ge({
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
        const [o, i] = await Promise.all([y(), N()]);
        if (o.currentItemId) {
          const s = i.find((n) => n.id === o.currentItemId);
          s && (s.status === "IN_PROGRESS" || s.status === "WAITING_FOR_USER") && await ee(s.id, "READY");
        }
        await G({
          ...o,
          isRunning: !0,
          isPaused: !1,
          currentItemId: null,
          sessionStartedAt: Date.now()
        }), await q(), await D.info("queue", "Queue execution started"), await te("QUEUE_STARTED", {}), t({ success: !0 }), L().catch((s) => console.warn("[AGP:Worker] Start queue error:", s));
        break;
      }
      case "PAUSE_QUEUE": {
        const o = await y();
        await G({ ...o, isPaused: !0 }), await D.info("queue", "Queue execution paused"), await J("Queue Paused", "Posting queue has been paused by user."), t({ success: !0 });
        break;
      }
      case "RESUME_QUEUE": {
        const [o, i] = await Promise.all([y(), N()]);
        if (o.currentItemId) {
          const s = i.find((n) => n.id === o.currentItemId);
          if (s && (s.status === "IN_PROGRESS" || s.status === "WAITING_FOR_USER")) {
            let n = !1;
            if (o.activeTabId)
              try {
                const w = await chrome.tabs.get(o.activeTabId);
                n = !!(w && !w.discarded);
              } catch {
                n = !1;
              }
            n || await ee(s.id, "READY");
          }
        }
        await G({ ...o, isPaused: !1, isRunning: !0 }), await q(), await D.info("queue", "Queue execution resumed"), t({ success: !0 }), L().catch((s) => console.warn("[AGP:Worker] Resume error:", s));
        break;
      }
      case "CREATE_AND_START_QUEUE": {
        const o = e.payload;
        if (o && Array.isArray(o.groupIds) && o.postId) {
          await Ye(!0);
          const i = await z(), s = typeof o.delaySec == "number" && o.delaySec >= 0 ? o.delaySec : 0;
          await Be({
            queue: { ...i.queue, delayBetweenItemsSec: s }
          });
          const n = await V();
          if (n)
            try {
              await chrome.windows.remove(n);
            } catch {
            }
          const w = await H();
          if (w) {
            fe.add(w);
            try {
              await chrome.tabs.remove(w);
            } catch {
            }
            setTimeout(() => fe.delete(w), 2e3);
          }
          if (await ie(null), await O(null), await Q(0), o.groups && o.groups.length > 0)
            try {
              const p = await W(), E = new Map(p.map((b) => [b.groupId ? b.groupId.toLowerCase() : b.id.toLowerCase(), b]));
              for (const b of o.groups) {
                const _ = b.groupId ? b.groupId.toLowerCase() : b.id.toLowerCase();
                E.has(_) || (p.push(b), E.set(_, b));
              }
              await Ie(p);
            } catch (p) {
              console.warn("[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:", p);
            }
          if (o.post)
            try {
              const p = await Z(), E = [o.post, ...p.filter((b) => b.id !== o.post.id)];
              E.length > 15 && (E.length = 15), await ot(E);
            } catch (p) {
              console.warn("[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:", p);
            }
          await ht(o.groupIds, o.postId, "READY", o.groups, o.post);
          const g = await y();
          await G({
            ...g,
            isRunning: !0,
            isPaused: !1,
            currentItemId: null,
            activeTabId: null,
            sessionStartedAt: Date.now()
          }), await q(), await D.info("queue", `Sequential posting queue created for ${o.groupIds.length} groups`), await te("QUEUE_STARTED", { count: o.groupIds.length }), t({ success: !0, count: o.groupIds.length }), L().catch((p) => {
            console.error("[AGP:Worker] Error executing first queue item:", p);
          });
        } else
          t({ success: !1, error: "Invalid payload for CREATE_AND_START_QUEUE" });
        break;
      }
      case "STOP_QUEUE": {
        const o = await V(), i = await H();
        if (o) {
          try {
            await chrome.windows.remove(o);
          } catch {
          }
          await ie(null), await O(null);
        } else if (i) {
          try {
            await chrome.tabs.remove(i);
          } catch {
          }
          await O(null);
        }
        await Q(0);
        const s = await y();
        await G({
          ...s,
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
        const [o, i] = await Promise.all([y(), N()]), s = e.payload, n = (s == null ? void 0 : s.itemId) || o.currentItemId;
        if (!n) {
          t({ success: !1, error: "No active item to mark as posted" });
          return;
        }
        const w = i.find((_) => _.id === n);
        if (!w || w.status === "POSTED" || w.status === "SKIPPED") {
          t({ success: !0, alreadyHandled: !0 });
          return;
        }
        const g = Array.isArray(s == null ? void 0 : s.additionalItemIds) ? s.additionalItemIds : [], p = [n, ...g.filter((_) => _ && _ !== n)];
        await It(p), await q(), g.length > 0 && console.log(`[AGP:Worker] Multi-group cross-post: batch-marked ${g.length} extra groups as POSTED.`), J("Post Completed", "Group marked as posted.").catch(() => {
        }), te("POST_MARKED_POSTED", { itemId: n, additionalCount: g.length }).catch(() => {
        });
        const E = await y();
        await G({ ...E, currentItemId: null }), t({ success: !0 });
        const b = await z();
        !E.isPaused && E.isRunning && (async () => {
          try {
            b.queue.delayBetweenItemsSec > 0 && await Pt(b.queue.delayBetweenItemsSec);
            const _ = await y();
            _.isRunning && !_.isPaused && await L();
          } catch (_) {
            console.error("[AGP:Worker] Error advancing after MARK_AS_POSTED:", _);
          }
        })();
        break;
      }
      case "SKIP_CURRENT_ITEM": {
        const [o, i] = await Promise.all([y(), N()]), s = e.payload, n = (s == null ? void 0 : s.itemId) || o.currentItemId;
        if (!n) {
          t({ success: !1, error: "No active item to skip" });
          return;
        }
        const w = i.find((E) => E.id === n);
        if (!w || w.status === "POSTED" || w.status === "SKIPPED") {
          t({ success: !0, alreadyHandled: !0 });
          return;
        }
        const g = (s == null ? void 0 : s.reason) || "Auto-skipped (posting unavailable or wrong group)";
        await ve(n, g), await q(), te("POST_SKIPPED", { itemId: n, reason: g }).catch(() => {
        });
        const p = await y();
        await G({ ...p, currentItemId: null }), t({ success: !0 }), !p.isPaused && p.isRunning && L().catch((E) => {
          console.error("[AGP:Worker] Error advancing after SKIP_CURRENT_ITEM:", E);
        });
        break;
      }
      case "RETRY_CURRENT_ITEM": {
        const o = e.payload, i = await y(), s = (o == null ? void 0 : o.itemId) || i.currentItemId;
        if (!s) {
          t({ success: !1, error: "No item specified to retry" });
          return;
        }
        try {
          await ee(s, "READY"), await G({ ...i, isRunning: !0, isPaused: !1, currentItemId: null }), t({ success: !0 }), L().catch((n) => console.warn("[AGP:Worker] Retry advance error:", n));
        } catch (n) {
          t({ success: !1, error: n instanceof Error ? n.message : String(n) });
        }
        break;
      }
      case "UPDATE_QUEUE_ITEM_CAPTION": {
        const o = e.payload;
        if (o != null && o.itemId && o.caption !== void 0) {
          const s = (await N()).map((n) => n.id === o.itemId ? { ...n, caption: o.caption } : n);
          await _e(s);
        }
        t({ success: !0 });
        break;
      }
      case "FB_PAGE_DETECTED": {
        await q((r = a.tab) == null ? void 0 : r.id);
        const o = await y();
        if (o.currentItemId)
          try {
            const s = (await N()).find((n) => n.id === o.currentItemId);
            s && (s.status === "READY" || s.status === "PENDING" || s.status === "WAITING_FOR_USER") && await ee(o.currentItemId, "IN_PROGRESS");
          } catch {
          }
        t({ success: !0 });
        break;
      }
      case "GET_ACTIVE_POST_FOR_TAB": {
        const o = await V(), i = await H(), s = await y(), n = ((c = a.tab) == null ? void 0 : c.url) || ((u = e.payload) == null ? void 0 : u.url) || "", w = await de(), g = (s.expectedGroupId || "").replace(/^grp_/, "").toLowerCase(), p = !!(w && s.isRunning && !s.isPaused && g && n.toLowerCase().includes(g));
        if (!!!(a.tab && (a.tab.id === i || o && a.tab.windowId === o || a.tab.id === s.activeTabId || p))) {
          t({ success: !0, payload: null, isUserTab: !0 });
          return;
        }
        await q((l = a.tab) == null ? void 0 : l.id);
        const [b, _, v, m, S] = await Promise.all([
          N(),
          y(),
          W(),
          Z(),
          Fe()
        ]);
        let C = _.currentItemId && b.find((A) => A.id === _.currentItemId) || null;
        if (C && (C.status === "POSTED" || C.status === "SKIPPED") && (C = null), !C && n) {
          const A = v.find((k) => k.groupId && n.includes(k.groupId) || k.url && n.includes(k.url));
          A && (C = b.find((k) => k.groupId === A.id && (k.status === "READY" || k.status === "IN_PROGRESS" || k.status === "WAITING_FOR_USER")) || null);
        }
        if (!C && _.isRunning && !_.isPaused && (C = b.find((A) => A.status === "IN_PROGRESS" || A.status === "WAITING_FOR_USER") || ye(b)), !C) {
          t({ success: !0, payload: null });
          return;
        }
        const R = v.find((A) => A.id === C.groupId) || null, U = m.find((A) => A.id === C.postId) || m[0] || null;
        let $ = "";
        if (C.caption)
          $ = Y(C.caption);
        else if (U != null && U.caption)
          $ = Y(U.caption);
        else if (U != null && U.description)
          $ = Y(U.description);
        else if (U) {
          const A = U.templateId ? S.find((k) => k.id === U.templateId) : void 0;
          $ = Y(_t(U, A == null ? void 0 : A.content));
        }
        $ = yt($);
        let Ae = !0;
        if (R && n)
          if (!!(a.tab && (a.tab.id === s.activeTabId || a.tab.id === i || o && a.tab.windowId === o)))
            Ae = !0;
          else {
            const k = (R.groupId || "").replace(/^grp_/, "").toLowerCase().trim(), me = (R.url || "").toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), Pe = n.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), Xe = k ? Pe.includes(k) : !1, et = me ? Pe.includes(me) || me.includes(Pe) : !1;
            (k || me) && (Ae = !!(Xe || et));
          }
        const Ce = b.findIndex((A) => A.id === C.id) + 1, je = b.filter((A) => A.status === "POSTED").length, He = b.filter((A) => A.id !== C.id && (A.status === "READY" || A.status === "PENDING")).slice(0, 30).map((A) => ({
          id: A.id,
          groupId: A.groupId,
          groupName: A.groupName,
          groupUrl: A.groupUrl
        })), Se = await z(), ze = ((d = Se == null ? void 0 : Se.queue) == null ? void 0 : d.multiGroupBatchSize) || 9, Ze = {
          queueItem: C,
          group: R,
          post: U,
          caption: $,
          formattedPost: $,
          media: C.media || (U == null ? void 0 : U.images) || [],
          queueIndex: Ce > 0 ? Ce : 1,
          totalQueueItems: b.length,
          postedCount: je,
          isGroupMatch: Ae,
          expectedGroupName: R ? R.name : "Expected Group",
          expectedGroupUrl: R ? R.url : "",
          upcomingQueueItems: He,
          multiGroupBatchSize: ze
        };
        t({ success: !0, payload: Ze });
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
        const o = await de(), i = o ? null : await V(), s = await H();
        if (!o && i && ((h = chrome.windows) != null && h.update))
          try {
            await chrome.windows.update(i, { focused: !0 });
          } catch {
          }
        if (s)
          try {
            if (await chrome.tabs.update(s, { active: !0 }), !o && ((f = chrome.windows) != null && f.update)) {
              const n = await chrome.tabs.get(s);
              n.windowId && await chrome.windows.update(n.windowId, { focused: !0 });
            }
          } catch {
          }
        t({ success: !0 });
        break;
      }
      case "GET_DEBUG_METRICS": {
        const o = await ke();
        t({ success: !0, debugMetrics: o.debugMetrics || null });
        break;
      }
      /* ================= AUTO-JOINER HANDLERS ================= */
      case "START_AUTO_JOIN": {
        const o = e.payload || {}, i = dt(o.searchUrl || ""), s = {
          searchUrl: i,
          delaySec: typeof o.delaySec == "number" ? Math.max(0, o.delaySec) : 0,
          maxGroups: typeof o.maxGroups == "number" ? o.maxGroups : 0,
          autoAnswerQuestions: o.autoAnswerQuestions !== !1,
          defaultAnswer: o.defaultAnswer || "Yes, I agree to the group rules and guidelines.",
          saveToGroups: o.saveToGroups !== !1,
          selectedCategory: o.selectedCategory || "Auto Joined"
        };
        await lt(s), await Ue({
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
        let w = n.find((g) => g.url && g.url.includes("/search"));
        if (!w && n.length > 0 && (w = n[0]), w && w.id) {
          if (await chrome.tabs.update(w.id, { url: i, active: !0 }), !await de() && w.windowId && ((I = chrome.windows) != null && I.update))
            try {
              await chrome.windows.update(w.windowId, { focused: !0 });
            } catch {
            }
        } else
          w = await chrome.tabs.create({ url: i, active: !0 });
        await D.info("background", `Started Auto-Join on: ${i}`), t({ success: !0, tabId: w == null ? void 0 : w.id, searchUrl: i });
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
        const o = await ut();
        t({ success: !0, state: o });
        break;
      }
      case "AUTO_JOIN_PROGRESS": {
        const o = e.payload;
        o && await Ue(o), t({ success: !0 });
        break;
      }
      case "AUTO_JOIN_SAVE_GROUPS": {
        const o = e.payload;
        if (o && o.group) {
          const i = await W();
          if (!i.some(
            (n) => {
              var w;
              return n.groupId && n.groupId.toLowerCase() === ((w = o.group.groupId) == null ? void 0 : w.toLowerCase()) || n.url && o.group.url && n.url.toLowerCase() === o.group.url.toLowerCase();
            }
          )) {
            const n = [...i, o.group];
            await Ie(n), await D.success("background", `Auto-joined group saved: "${o.group.name}" (Ready for posting)`), J("Facebook Group Added", `"${o.group.name}" is now saved and ready for posting.`);
          }
        }
        t({ success: !0 });
        break;
      }
      case "KEEPALIVE_PING": {
        await q((P = a.tab) == null ? void 0 : P.id), t({ success: !0, timestamp: Date.now() });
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
var Le;
typeof chrome < "u" && ((Le = chrome.windows) != null && Le.onRemoved) && chrome.windows.onRemoved.addListener(async (e) => {
  const a = await V();
  if (e === a) {
    console.log("[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing."), await ie(null), await O(null);
    const t = await y();
    t.isRunning && !t.isPaused && (console.log("[AGP:Worker] Queue is running; continuing next queue item..."), await L());
  } else e === j && (console.log("[AGP:Worker] Dedicated discovery window closed."), j = null);
});
chrome.tabs.onRemoved.addListener(async (e) => {
  if (fe.has(e))
    return;
  const a = await H();
  if (e === a) {
    console.log("[AGP:Worker] Posting tab closed. Checking if queue needs auto-recovery..."), await O(null);
    const t = await y();
    t.isRunning && !t.isPaused && setTimeout(async () => {
      const r = await y();
      if (r.isRunning && !r.isPaused) {
        const c = await N();
        ye(c) && (console.log("[AGP:Worker] Tab removed during active queue. Auto-recovering to next item..."), await L());
      }
    }, 1e3);
  }
});
let Re = null;
async function Je() {
  var e;
  try {
    const a = await y();
    if (!a.isRunning || a.isPaused || X && Date.now() - he < 25e3)
      return;
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    const t = await N(), r = ye(t);
    if (!r && !t.some(
      (u) => u.status === "READY" || u.status === "IN_PROGRESS" || u.status === "WAITING_FOR_USER"
    )) {
      console.log("[AGP:Watchdog] All queue items processed. Marking session complete."), await G({ ...a, isRunning: !1, currentItemId: null, activeTabId: null }), await J("Queue Completed", "All eligible items in the posting queue have been processed.");
      return;
    }
    if (!a.currentItemId && r) {
      console.log("[AGP:Watchdog] Queue is active but idle. Triggering next queue item..."), await L();
      return;
    }
    if (a.currentItemId) {
      const c = t.find((i) => i.id === a.currentItemId);
      if (!c) {
        console.warn(`[AGP:Watchdog] Current item ${a.currentItemId} not found in queue. Advancing...`), await L();
        return;
      }
      if (c.status === "POSTED" || c.status === "SKIPPED" || c.status === "FAILED") {
        console.log(`[AGP:Watchdog] Current item ${c.id} already ${c.status}. Advancing to next item...`), await G({ ...a, currentItemId: null }), await L();
        return;
      }
      const u = await Tt(), l = u > 0 && Date.now() - u < 2e4, d = c.startedAt || u || a.sessionStartedAt || 0, h = c.startedAt ? Date.now() - c.startedAt : d ? Date.now() - d : 0, I = (await Z()).find((i) => i.id === c.postId);
      if (!!((e = I == null ? void 0 : I.images) != null && e.some((i) => i.includes("video") || i.includes("data:video") || i.endsWith(".mp4"))) && l ? h > 15e4 : h > 75e3) {
        console.warn(`[AGP:Watchdog] Item ${c.id} stalled for ${Math.round(h / 1e3)}s (>75s). Recycling tab & auto-skipping to keep queue flowing...`), be = !0, await ve(c.id, "Watchdog auto-recovery: Response took too long (>75s)"), await G({ ...a, currentItemId: null }), await L();
        return;
      }
      if (a.activeTabId)
        try {
          const i = await chrome.tabs.get(a.activeTabId);
          (!i || i.discarded) && (console.warn("[AGP:Watchdog] Active posting tab is dead or discarded. Auto-recovering next item..."), be = !0, await O(null), await L());
        } catch {
          console.warn("[AGP:Watchdog] Active posting tab no longer exists. Auto-recovering next item..."), await O(null), await L();
        }
    }
  } catch (a) {
    console.warn("[AGP:Watchdog] Error in watchdog tick:", a);
  }
}
Re || (Re = setInterval(Je, 5e3));
try {
  chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 0.5 });
} catch {
  try {
    chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 1 });
  } catch {
  }
}
chrome.alarms.onAlarm.addListener(async (e) => {
  e.name === "AGP_QUEUE_WATCHDOG" && await Je();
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
