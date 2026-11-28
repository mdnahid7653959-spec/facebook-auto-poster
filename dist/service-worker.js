const Ge = {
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
}, L = {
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
    maxItemsPerSession: 50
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
}, Ie = [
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
], b = {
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
}, Ee = () => {
  var e;
  return typeof chrome < "u" && !!((e = chrome.storage) != null && e.local);
}, Z = {};
async function O(e, t) {
  if (Ee())
    return new Promise((a) => {
      chrome.storage.local.get([e], (n) => {
        if (chrome.runtime.lastError) {
          console.warn(`Storage get error for ${e}:`, chrome.runtime.lastError), a(Z[e] !== void 0 ? Z[e] : t);
          return;
        }
        n && n[e] !== void 0 ? a(n[e]) : a(t);
      });
    });
  try {
    if (typeof window < "u" && window.localStorage) {
      const a = window.localStorage.getItem(e);
      if (a !== null)
        return JSON.parse(a);
    }
  } catch (a) {
    console.warn("LocalStorage access failed:", a);
  }
  return Z[e] !== void 0 ? Z[e] : t;
}
async function U(e, t) {
  if (Z[e] = t, Ee())
    return new Promise((a, n) => {
      chrome.storage.local.set({ [e]: t }, () => {
        chrome.runtime.lastError ? n(chrome.runtime.lastError) : a();
      });
    });
  try {
    typeof window < "u" && window.localStorage && window.localStorage.setItem(e, JSON.stringify(t));
  } catch (a) {
    console.warn("LocalStorage set failed:", a);
  }
}
function be(e) {
  return e && e.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi, "_") || "default_account";
}
async function ne() {
  return O(b.ACCOUNT_GROUPS, {});
}
let de = !1;
async function pe() {
  const e = await ne(), t = /* @__PURE__ */ new Map(), a = (r) => {
    if (!r || !r.id || ee(r)) return;
    const u = (r.groupId || r.url || r.id).toLowerCase();
    if (!t.has(u))
      t.set(u, { ...r });
    else {
      const c = t.get(u);
      r.name && (!c.name || r.name.length > c.name.length) && (c.name = r.name), r.imageUrl && !c.imageUrl && (c.imageUrl = r.imageUrl), r.privacy && r.privacy !== "UNKNOWN" && (c.privacy = r.privacy);
    }
  };
  for (const r of Object.keys(e)) {
    const u = e[r];
    u && Array.isArray(u.groups) && u.groups.forEach(a);
  }
  (await O(b.GROUPS, [])).forEach(a);
  const i = Array.from(t.values());
  return i.filter((r) => r.selected).length > 50 && (i.forEach((r) => {
    r.selected = !1;
  }), de || (de = !0, Ue().catch(() => {
  }))), i;
}
async function Ue() {
  var n;
  const e = await ne();
  let t = !1;
  for (const i of Object.keys(e))
    (n = e[i]) != null && n.groups && Array.isArray(e[i].groups) && (e[i].groups = e[i].groups.map((o) => ({ ...o, selected: !1 })), t = !0);
  t && await U(b.ACCOUNT_GROUPS, e);
  const a = await O(b.GROUPS, []);
  if (a.some((i) => i.selected)) {
    const i = a.map((o) => ({ ...o, selected: !1 }));
    await U(b.GROUPS, i);
  }
}
async function N(e) {
  if (e === "all")
    return pe();
  const t = await R(), a = be(e || (t == null ? void 0 : t.userId) || (t == null ? void 0 : t.name)), n = await ne();
  if (n[a] && Array.isArray(n[a].groups) && n[a].groups.length > 0) {
    const c = n[a].groups.filter((d) => !ee(d));
    if (c.length > 0)
      return c.filter((d) => d.selected).length > 50 && c.forEach((d) => {
        d.selected = !1;
      }), c;
  }
  const o = (await O(b.GROUPS, [])).filter((u) => !ee(u));
  if (o.length > 0)
    return o.filter((u) => u.selected).length > 50 && o.forEach((u) => {
      u.selected = !1;
    }), o;
  const r = await pe();
  return r.length > 0 ? r : [];
}
async function oe(e, t) {
  const a = (e || []).filter((u) => !ee(u)), n = await R(), i = be(t || (n == null ? void 0 : n.userId) || (n == null ? void 0 : n.name)), o = await ne(), r = o[i] || {
    accountContext: i,
    accountInfo: n || { isLoggedIn: !0, name: "Facebook User", lastSyncedAt: Date.now() },
    groups: [],
    lastSyncedAt: Date.now()
  };
  o[i] = {
    ...r,
    groups: a,
    lastSyncedAt: Date.now()
  }, await U(b.ACCOUNT_GROUPS, o), await U(b.GROUPS, a);
}
function ee(e) {
  if (!e) return !0;
  const t = (e.name || "").trim().toLowerCase(), a = (e.url || "").trim().toLowerCase();
  if (t.startsWith("unread") || t.includes("commented on") || t.includes("also commented") || t.includes("likes your") || t.includes("liked your") || t.includes("reacted to") || t.includes("shared a post") || t.includes("shared your post") || t.includes("invited you") || t.includes("mentioned you") || t.includes("requested to join") || t.includes("মন্তব্য করেছেন") || t.includes("মতামত দিয়েছেন") || t.includes("লাইক দিয়েছেন") || t.includes("শেয়ার করেছেন") || a.includes("/permalink/") || a.includes("/posts/") || a.includes("/user/") || a.includes("/profile.php") || a.includes("/friends/") || a.includes("/people/") || a.includes("/photos/") || a.includes("/videos/") || a.includes("/events/") || a.includes("/files/") || a.includes("comment_id=") || a.includes("notif_id=") || a.includes("notif_t=") || a.includes("reply_comment_id="))
    return !0;
  const n = /* @__PURE__ */ new Set([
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
  ]), i = t.replace(/\s*group\s*$/i, "").trim();
  return !!(n.has(t) || n.has(i) || e.groupId && n.has(e.groupId.toLowerCase()));
}
async function j() {
  return O(b.POSTS, []);
}
async function Oe(e) {
  await U(b.POSTS, e);
}
async function _e() {
  return O(b.TEMPLATES, Ie);
}
async function W() {
  return O(b.QUEUE, []);
}
async function ce(e) {
  await U(b.QUEUE, e);
}
const ke = {
  isRunning: !1,
  isPaused: !1,
  currentItemId: null,
  activeTabId: null,
  sessionStartedAt: null,
  pacingDelayRemaining: 0
};
async function _() {
  return O(b.QUEUE_STATE, ke);
}
async function D(e) {
  await U(b.QUEUE_STATE, e);
}
async function Re() {
  return O(b.HISTORY, []);
}
async function Ne(e) {
  await U(b.HISTORY, e);
}
async function ye(e) {
  const t = await Re();
  t.unshift(e), t.length > 500 && (t.length = 500), await Ne(t);
}
async function Le() {
  return O(b.LOGS, []);
}
async function Me(e) {
  await U(b.LOGS, e);
}
async function Fe(e) {
  const t = await Le();
  t.unshift(e), t.length > 300 && (t.length = 300), await Me(t);
}
async function H() {
  const e = await O(b.SETTINGS, L);
  return {
    ...L,
    ...e,
    general: { ...L.general, ...(e == null ? void 0 : e.general) || {} },
    queue: { ...L.queue, ...(e == null ? void 0 : e.queue) || {} },
    ai: { ...L.ai, ...(e == null ? void 0 : e.ai) || {} },
    facebook: { ...L.facebook, ...(e == null ? void 0 : e.facebook) || {} },
    webhook: { ...L.webhook, ...(e == null ? void 0 : e.webhook) || {} }
  };
}
async function Ae(e) {
  const t = await H(), a = {
    ...t,
    ...e,
    general: { ...t.general, ...e.general || {} },
    queue: { ...t.queue, ...e.queue || {} },
    ai: { ...t.ai, ...e.ai || {} },
    facebook: { ...t.facebook, ...e.facebook || {} },
    webhook: { ...t.webhook, ...e.webhook || {} }
  };
  return await U(b.SETTINGS, a), a;
}
async function R() {
  return O(b.FACEBOOK_ACCOUNT, null);
}
async function ae(e) {
  await U(b.FACEBOOK_ACCOUNT, e);
}
async function qe() {
  return O(b.AUTO_JOIN_STATE, Ge);
}
async function fe(e) {
  await U(b.AUTO_JOIN_STATE, e);
}
async function We(e) {
  await U(b.AUTO_JOIN_CONFIG, e);
}
function te(e = "id") {
  const t = Math.random().toString(36).substring(2, 9), a = Date.now().toString(36);
  return `${e}_${a}_${t}`;
}
function F(e) {
  if (!e) return "";
  if (!e.includes("{") || !e.includes("|")) return e;
  let t = e, a = 0;
  const n = /\{([^{}]+)\}/g;
  for (; a < 10 && n.test(t); )
    a++, t = t.replace(n, (i, o) => {
      if (o.includes("|")) {
        const r = o.split("|").map((u) => u.trim()).filter(Boolean);
        if (r.length > 0)
          return r[Math.floor(Math.random() * r.length)];
      }
      return i;
    });
  return t = t.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g, (i, o) => o.includes("|") ? o.split("|").map((u) => u.trim()).filter(Boolean)[0] || "" : i), t;
}
function xe(e) {
  if (!e) return "https://www.facebook.com/search/groups/?q=";
  const t = e.trim();
  if (t.startsWith("http://") || t.startsWith("https://"))
    try {
      const a = new URL(t);
      if (a.hostname.includes("facebook.com") || a.hostname.includes("fb.com")) {
        if (a.pathname.includes("/search/groups"))
          return t;
        const n = a.searchParams.get("q");
        return n ? `https://www.facebook.com/search/groups/?q=${encodeURIComponent(n)}` : t;
      }
    } catch {
    }
  return t.includes("facebook.com/search/groups") || t.includes("fb.com/search/groups") ? `https://${t.replace(/^https?:\/\//, "")}` : `https://www.facebook.com/search/groups/?q=${encodeURIComponent(t)}`;
}
class $e extends Error {
  constructor(t, a, n) {
    super(n || `Invalid queue transition from ${t} to ${a}`), this.from = t, this.to = a, this.name = "QueueTransitionError";
  }
}
const Qe = {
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
function Be(e, t) {
  if (e === t) return !0;
  const a = Qe[e];
  return !!(a && a.includes(t));
}
function Ke(e, t, a) {
  if (!Be(e.status, t))
    throw new $e(e.status, t);
  const n = Date.now(), i = {
    ...e,
    status: t
  };
  return t === "IN_PROGRESS" && !e.startedAt && (i.startedAt = n), (t === "POSTED" || t === "SKIPPED" || t === "FAILED") && (i.completedAt = n), t === "FAILED" ? (i.errorMessage = "Operation failed", i.retryCount = (e.retryCount || 0) + 1) : t === "READY" && e.status === "FAILED" && (i.errorMessage = void 0), i;
}
class Ye {
  async writeLog(t, a, n, i) {
    const o = {
      id: te("log"),
      timestamp: Date.now(),
      level: t,
      source: a,
      message: n,
      details: i
    }, r = `[AGP:${a.toUpperCase()}][${t}]`;
    t === "ERROR" ? console.error(r, n, i || "") : t === "WARNING" ? console.warn(r, n, i || "") : console.log(r, n, i || "");
    try {
      await Fe(o);
    } catch (u) {
      console.warn("Failed to persist log entry:", u);
    }
    return o;
  }
  info(t, a, n) {
    return this.writeLog("INFO", t, a, n);
  }
  success(t, a, n) {
    return this.writeLog("SUCCESS", t, a, n);
  }
  warning(t, a, n) {
    return this.writeLog("WARNING", t, a, n);
  }
  error(t, a, n) {
    return this.writeLog("ERROR", t, a, n);
  }
}
const T = new Ye();
function Ve(e) {
  const t = {
    total: e.length,
    pending: 0,
    ready: 0,
    inProgress: 0,
    waitingForUser: 0,
    posted: 0,
    skipped: 0,
    failed: 0
  };
  return e.forEach((a) => {
    switch (a.status) {
      case "PENDING":
        t.pending++;
        break;
      case "READY":
        t.ready++;
        break;
      case "IN_PROGRESS":
        t.inProgress++;
        break;
      case "WAITING_FOR_USER":
        t.waitingForUser++;
        break;
      case "POSTED":
        t.posted++;
        break;
      case "SKIPPED":
        t.skipped++;
        break;
      case "FAILED":
        t.failed++;
        break;
    }
  }), t;
}
async function Je(e, t, a = "READY", n, i) {
  const [o, r] = await Promise.all([N(), j()]), u = n && n.length > 0 ? n : o, c = i || r.find((m) => m.id === t);
  let d = 0;
  const l = e.map((m) => {
    d++;
    const h = u.find(
      (g) => g.id === m || g.groupId && g.groupId.toLowerCase() === m.toLowerCase() || g.url && g.url.includes(m)
    );
    let p = h == null ? void 0 : h.url;
    return p || (m.startsWith("http") ? p = m : !m.startsWith("grp_") && !m.startsWith("queue_") ? p = `https://www.facebook.com/groups/${m}/` : p = ""), {
      id: te("queue"),
      groupId: m,
      groupName: h ? h.name : "Facebook Group",
      groupUrl: p,
      postId: t,
      caption: (c == null ? void 0 : c.caption) || (c == null ? void 0 : c.description) || void 0,
      media: void 0,
      // Lean: post.images will be used directly to avoid gigabytes of duplicate base64
      status: a,
      order: d,
      createdAt: Date.now()
    };
  });
  return await ce(l), await T.info("queue", `Created clean posting queue for ${l.length} groups`), l;
}
function ue(e) {
  const t = e.find((a) => a.status === "READY");
  return t || e.find((a) => a.status === "PENDING") || null;
}
async function ie(e, t, a) {
  const n = await W(), i = n.findIndex((r) => r.id === e);
  if (i === -1)
    throw new Error(`Queue item ${e} not found`);
  const o = Ke(n[i], t);
  return n[i] = o, await ce(n), { queue: n, updatedItem: o };
}
async function je(e, t) {
  const { queue: a, updatedItem: n } = await ie(e, "POSTED"), [i, o] = await Promise.all([N(), j()]), r = i.find((l) => l.id === n.groupId), u = o.find((l) => l.id === n.postId), c = n.startedAt ? Math.max(1, Math.round((Date.now() - n.startedAt) / 1e3)) : void 0, d = {
    id: te("hist"),
    queueItemId: n.id,
    groupId: n.groupId,
    groupName: r ? r.name : "Unknown Group",
    groupUrl: r ? r.url : "",
    postId: n.postId,
    postTitle: u ? u.title : "Untitled Post",
    productName: u ? u.productName : "",
    status: "POSTED",
    postedAt: Date.now(),
    notes: "User confirmed posting on Facebook",
    durationSeconds: c
  };
  return await ye(d), r && (r.postCount = (r.postCount || 0) + 1, r.lastPostedAt = Date.now(), r.status = "POSTED", await oe(i)), await T.success("queue", `Post marked as POSTED for group: ${r ? r.name : n.groupId}`), n;
}
async function le(e, t = "User skipped") {
  const { updatedItem: a } = await ie(e, "SKIPPED"), [n, i] = await Promise.all([N(), j()]), o = n.find((c) => c.id === a.groupId), r = i.find((c) => c.id === a.postId), u = {
    id: te("hist"),
    queueItemId: a.id,
    groupId: a.groupId,
    groupName: o ? o.name : "Unknown Group",
    groupUrl: o ? o.url : "",
    postId: a.postId,
    postTitle: r ? r.title : "Untitled Post",
    productName: r ? r.productName : "",
    status: "SKIPPED",
    postedAt: Date.now(),
    notes: t
  };
  return await ye(u), await T.info("queue", `Post marked as SKIPPED for group: ${o ? o.name : a.groupId}`), a;
}
function He(e, t) {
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
function ze(e, t) {
  if (!e) return "";
  const a = e.replace(/\{([a-zA-Z0-9_-]+)\}/g, (i, o) => {
    const r = o.toLowerCase();
    return r in t && t[r] !== void 0 ? t[r] : "";
  });
  return F(a).split(`
`).filter((i) => {
    const o = i.trim();
    return o ? !/^(💰\s*Price:\s*|📍\s*Location:\s*|🚚\s*Delivery:\s*|📞\s*Contact:\s*|✨\s*Key Features:\s*|📝\s*Details:\s*|👉\s*|📋\s*Condition.*:\s*|⚙️\s*Specifications:\s*|📦\s*Delivery.*:\s*|📱\s*Call.*:\s*|💵\s*Asking Price:\s*)$/i.test(
      o
    ) : !0;
  }).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
function Ze(e, t) {
  if (e.caption && !t)
    return F(e.caption);
  if (t) {
    const i = He(e), o = ze(t, i);
    if (o.trim()) return F(o);
  }
  if (e.caption && e.caption.trim())
    return F(e.caption.trim());
  const a = [], n = e.productName || e.title;
  if (n && n !== "Facebook Group Listing" && n !== "Untitled Post" && a.push(n), e.price && e.price.trim()) {
    const i = e.oldPrice ? `Price: ${e.price} (Prev: ${e.oldPrice})` : `Price: ${e.price}`;
    a.push(i);
  }
  return e.description && e.description.trim() && a.push(e.description.trim()), e.features && e.features.trim() && a.push(`Features:
${e.features.trim()}`), e.location && e.location.trim() && a.push(`Location: ${e.location.trim()}`), e.deliveryInfo && e.deliveryInfo.trim() && a.push(`Delivery: ${e.deliveryInfo.trim()}`), e.contactInfo && e.contactInfo.trim() && a.push(`Contact: ${e.contactInfo.trim()}`), e.callToAction && e.callToAction.trim() && a.push(e.callToAction.trim()), a.join(`

`).trim();
}
function Xe(e) {
  if (!e || typeof e != "string") return e || "";
  const t = e.trim();
  if (t.length < 30) return e;
  const a = t.length, n = Math.floor(a / 2);
  for (let o = -15; o <= 15; o++) {
    const r = n + o;
    if (r > 15 && r < a - 15) {
      const u = t.slice(0, r).trim(), c = t.slice(r).trim();
      if (u.length >= 15 && u === c)
        return u;
    }
  }
  const i = t.split(`
`).filter((o) => o.trim().length > 0);
  if (i.length >= 4) {
    const o = Math.floor(i.length / 2), r = i.slice(0, o).join(`
`).trim(), u = i.slice(o).join(`
`).trim();
    if (r.length >= 25 && r === u)
      return r;
  }
  return e;
}
async function B(e, t) {
  try {
    const a = await H();
    if (!a.webhook.enabled || !a.webhook.endpoint)
      return;
    const n = {
      "Content-Type": "application/json",
      "User-Agent": "AIGroupPoster-Extension/1.0"
    };
    a.webhook.secret && (n["x-agp-secret"] = a.webhook.secret);
    const i = {
      event: e,
      timestamp: Date.now(),
      payload: t
    };
    fetch(a.webhook.endpoint, {
      method: "POST",
      headers: n,
      body: JSON.stringify(i)
    }).catch((o) => {
      T.warning("queue", `Webhook dispatch to ${a.webhook.endpoint} failed: ${o}`);
    });
  } catch (a) {
    console.warn("Webhook error:", a);
  }
}
function et(e, t) {
  if (!e || !e.trim())
    return t ? t.split(/[-_.]+/).filter(Boolean).map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(" ") : "Facebook Group";
  let a = e.trim();
  return a = a.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i, ""), a = a.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i, ""), a = a.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i, ""), a = a.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i, ""), a = a.replace(/\s*·\s*\d+.*members.*$/i, ""), a = a.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i, ""), a = a.replace(/\s*·\s*[^\n]+/i, ""), (a.toLowerCase() === "visit" || a.toLowerCase() === "group" || a.toLowerCase() === "view group") && t ? t.split(/[-_.]+/).filter(Boolean).map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(" ") : a.trim() || "Facebook Group";
}
const se = "agp_discovery_progress";
function tt() {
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
const we = {
  state: "NOT_CONNECTED",
  foundCount: 0,
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  message: 'Click "Sync Facebook Groups" to discover all joined groups.',
  debugMetrics: tt()
};
async function me() {
  var e;
  return typeof chrome < "u" && ((e = chrome.storage) != null && e.local) ? new Promise((t) => {
    chrome.storage.local.get([se], (a) => {
      t(a[se] || we);
    });
  }) : we;
}
async function M(e) {
  var t;
  typeof chrome < "u" && ((t = chrome.storage) != null && t.local) && await chrome.storage.local.set({ [se]: e });
}
async function Se(e, t) {
  var w;
  const a = (t == null ? void 0 : t.accountContext) || ((w = await R()) == null ? void 0 : w.name) || "default_account", n = await N(a), i = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), u = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
  n.forEach((s) => {
    s.groupId && i.set(s.groupId.toLowerCase(), s), s.url && o.set(s.url.toLowerCase().replace(/\/$/, ""), s), s.name && r.set(u(s.name), s);
  });
  let c = 0, d = 0;
  const l = Date.now(), m = [], h = /* @__PURE__ */ new Set();
  for (const s of e) {
    if (ee(s)) continue;
    const E = (s.groupId || "").toLowerCase(), A = (s.url || "").toLowerCase().replace(/\/$/, ""), v = u(s.name || "");
    let S = (E ? i.get(E) : void 0) || (A ? o.get(A) : void 0) || (v && v.length >= 3 ? r.get(v) : void 0);
    const I = et(s.name || "", s.groupId);
    if (S)
      d++, h.add(S.id), I && (!S.name || S.name.includes("·") || S.name.length < I.length) && (S.name = I), s.imageUrl && !S.imageUrl && (S.imageUrl = s.imageUrl), s.privacy && s.privacy !== "UNKNOWN" && (S.privacy = s.privacy), S.verified = !0, S.source = "facebook-ui", S.accountContext = a, S.discoveredAt = l, S.updatedAt = l;
    else {
      c++;
      const y = s.groupId ? `grp_${s.groupId.replace(/[^a-zA-Z0-9_-]/g, "")}` : te("grp"), Q = s.url.startsWith("http") ? s.url : `https://www.facebook.com/groups/${s.groupId}/`, k = {
        id: y,
        name: I,
        url: Q,
        groupId: s.groupId,
        privacy: s.privacy || "UNKNOWN",
        imageUrl: s.imageUrl,
        category: "Discovered",
        enabled: !0,
        selected: !1,
        // Do NOT auto-select by default; user explicitly picks groups
        status: "READY",
        postCount: 0,
        verified: !0,
        source: "facebook-ui",
        accountContext: a,
        discoveredAt: l,
        createdAt: l,
        updatedAt: l
      };
      m.push(k), E && i.set(E, k), A && o.set(A, k), v && r.set(v, k), h.add(k.id);
    }
  }
  let p;
  if ((t == null ? void 0 : t.syncMode) === "exact") {
    const s = (A) => A.source === "manual" || A.category && A.category !== "Discovered", E = n.filter((A) => h.has(A.id) || s(A));
    p = [...m, ...E];
  } else
    p = [...m, ...n];
  const g = [], f = /* @__PURE__ */ new Set(), P = /* @__PURE__ */ new Set();
  for (const s of p) {
    const E = s.url.toLowerCase().replace(/\/$/, "");
    !f.has(s.id) && !P.has(E) && (f.add(s.id), P.add(E), g.push(s));
  }
  return await oe(g, a), await T.info(
    "dashboard",
    `Group discovery merged (${(t == null ? void 0 : t.syncMode) || "merge"}): ${c} imported, ${d} duplicates, total ${g.length}`
  ), {
    imported: c,
    duplicates: d,
    totalStored: g.length,
    verifiedCount: g.filter((s) => s.verified).length
  };
}
console.log("[AGP:Background] Service Worker starting with Group Discovery...");
chrome.runtime.onInstalled.addListener(async (e) => {
  console.log("[AGP:Background] Extension installed/updated:", e.reason);
  try {
    const t = await H();
    t ? t.queue && t.queue.delayBetweenItemsSec > 3 && (t.queue.delayBetweenItemsSec = 0, await Ae(t)) : await chrome.storage.local.set({ agp_settings: L }), await Te();
    const a = await _e();
    (!a || a.length === 0) && await chrome.storage.local.set({ agp_templates: Ie }), await T.info("background", `AI Group Poster installed/updated (${e.reason})`);
  } catch (t) {
    console.error("Error during onInstalled initialization:", t);
  }
});
async function Te() {
  try {
    const e = await W();
    let t = !1;
    const a = e.map((n) => n.media && n.media.length > 0 ? (t = !0, { ...n, media: void 0 }) : n);
    if (t || e.length > 100) {
      const n = a.filter((i) => i.status === "READY" || i.status === "IN_PROGRESS");
      await chrome.storage.local.set({ agp_queue: n }), console.log("[AGP:Background] Pruned storage bloat from agp_queue.");
    }
  } catch (e) {
    console.warn("[AGP:Background] Clean storage bloat error:", e);
  }
}
Te();
async function x(e, t) {
  try {
    if (!(await H()).general.notificationsEnabled) return;
    chrome.notifications && chrome.notifications.create({
      type: "basic",
      iconUrl: chrome.runtime.getURL("icons/icon48.png"),
      title: e,
      message: t,
      priority: 1
    });
  } catch (a) {
    console.warn("Could not show notification:", a);
  }
}
async function at(e) {
  let t = e;
  for (; t > 0; ) {
    const n = await _();
    if (!n.isRunning || n.isPaused)
      break;
    await D({ ...n, pacingDelayRemaining: t });
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    await new Promise((i) => setTimeout(i, 1e3)), t--;
  }
  const a = await _();
  await D({ ...a, pacingDelayRemaining: 0 });
}
let X = null, K = null, z = null;
async function Pe() {
  var e;
  if (z !== null) return z;
  try {
    if (typeof navigator < "u" && /android|mobile|kiwi/i.test(navigator.userAgent || ""))
      return z = !0, !0;
    if (typeof chrome < "u" && ((e = chrome.runtime) != null && e.getPlatformInfo)) {
      const t = await new Promise((a) => {
        try {
          chrome.runtime.getPlatformInfo((n) => a(n || null));
        } catch {
          a(null);
        }
      });
      if ((t == null ? void 0 : t.os) === "android")
        return z = !0, !0;
    }
  } catch {
  }
  return z = !1, !1;
}
async function q() {
  if (X) return X;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_window_id");
    e != null && e.agp_active_posting_window_id && (X = e.agp_active_posting_window_id);
  } catch {
  }
  return X;
}
async function Y(e) {
  X = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_window_id: e }) : await chrome.storage.local.remove("agp_active_posting_window_id");
  } catch {
  }
}
async function V() {
  if (K) return K;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_tab_id");
    e != null && e.agp_active_posting_tab_id && (K = e.agp_active_posting_tab_id);
  } catch {
  }
  return K;
}
async function C(e) {
  K = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_tab_id: e }) : await chrome.storage.local.remove("agp_active_posting_tab_id");
  } catch {
  }
}
async function G() {
  var f, P, w;
  const e = await W(), t = ue(e);
  if (!t) {
    const s = await q(), E = await V();
    if (s) {
      try {
        await chrome.windows.remove(s);
      } catch {
      }
      await Y(null), await C(null);
    } else if (E) {
      try {
        await chrome.tabs.remove(E);
      } catch {
      }
      await C(null);
    }
    const A = await _();
    await D({
      ...A,
      isRunning: !1,
      isPaused: !1,
      currentItemId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0
    }), await x("Queue Completed", "All eligible items in the posting queue have been processed."), await T.success("queue", "Queue session completed successfully"), await B("QUEUE_COMPLETED", { totalProcessed: e.length });
    return;
  }
  const [a, n] = await Promise.all([N(), j()]);
  let i = a.find(
    (s) => s.id === t.groupId || s.groupId && t.groupId && s.groupId.toLowerCase() === t.groupId.toLowerCase() || s.url && t.groupId && s.url.includes(t.groupId)
  ), o = t.groupUrl || (i == null ? void 0 : i.url) || "";
  if (!o && t.groupId && !t.groupId.startsWith("grp_") && !t.groupId.startsWith("queue_") && (o = t.groupId.startsWith("http") ? t.groupId : `https://www.facebook.com/groups/${t.groupId}/`), !o || o.includes("/groups/grp_") || !o.includes("facebook.com")) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${o}" for item ${t.id}. Skipping...`), await le(t.id), await G();
    return;
  }
  const r = i || {
    id: t.groupId,
    name: t.groupName || "Facebook Group",
    url: o,
    groupId: t.groupId,
    category: "General",
    enabled: !0,
    status: "READY",
    postCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  r.url = o;
  let u = n.find((s) => s.id === t.postId) || n[n.length - 1] || n[0];
  u || (u = {
    id: t.postId || "post_default",
    title: "Facebook Group Listing",
    productName: "Facebook Group Listing",
    caption: t.caption || "",
    description: t.caption || "",
    images: t.media || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }), await ie(t.id, "IN_PROGRESS");
  let c;
  const d = await Pe(), l = d ? null : await q();
  let m = !1;
  if (l && !d && ((f = chrome.windows) != null && f.get))
    try {
      const s = await chrome.windows.get(l, { populate: !0 });
      s && s.id && (m = !0);
    } catch {
      m = !1, await Y(null), await C(null);
    }
  const h = await V();
  if (h && (d || m))
    try {
      const s = await chrome.tabs.get(h);
      if (s && s.id) {
        c = s.id, K = c;
        const E = await _();
        if (await D({
          ...E,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          activeTabId: c,
          expectedGroupId: r.groupId || r.id,
          expectedGroupName: r.name,
          expectedGroupUrl: r.url,
          currentGroupMatch: !0
        }), await chrome.tabs.update(c, { url: r.url, active: !0 }), await re(c, 12e3), chrome.tabs.sendMessage(c, { type: "AGP_NAVIGATE_TO_GROUP", url: r.url }).catch(() => {
        }), m && l && ((P = chrome.windows) != null && P.update))
          try {
            await chrome.windows.update(l, { focused: !0 });
          } catch {
          }
      }
    } catch {
      await C(null);
    }
  const p = d ? null : await q();
  if (!c && m && p)
    try {
      const s = await chrome.tabs.create({
        windowId: p,
        url: r.url,
        active: !0
      });
      c = s.id, await C(s.id ?? null);
    } catch (s) {
      console.warn("[AGP:Worker] Failed to create tab inside automation window:", s);
    }
  if (!c && !d)
    try {
      if (chrome.windows && chrome.windows.create) {
        const s = await chrome.windows.create({
          url: r.url,
          type: "popup",
          width: 960,
          height: 720,
          top: 60,
          left: 60,
          focused: !0
        });
        s && s.type === "popup" && s.id && await Y(s.id), s != null && s.tabs && s.tabs.length > 0 ? c = s.tabs[0].id : s != null && s.id && (c = (w = (await chrome.tabs.query({ windowId: s.id }))[0]) == null ? void 0 : w.id), await C(c ?? null);
      }
    } catch (s) {
      console.warn("[AGP:Worker] Popup window creation not supported (mobile Kiwi/Android fallback):", s);
    }
  if (!c)
    try {
      c = (await chrome.tabs.create({ url: r.url, active: !0 })).id, await C(c ?? null), c && await re(c, 12e3);
    } catch (s) {
      console.error("[AGP:Worker] Failed to create group tab:", s);
    }
  const g = await _();
  await D({
    ...g,
    isRunning: !0,
    isPaused: !1,
    currentItemId: t.id,
    activeTabId: c ?? null,
    expectedGroupId: r.groupId || r.id,
    expectedGroupName: r.name,
    expectedGroupUrl: r.url,
    currentGroupMatch: !0
  }), T.info("queue", `Opening group: ${r.name} (${r.url})`).catch(() => {
  }), x("Group Opened", `Review your prepared post for: ${r.name}`).catch(() => {
  }), B("POST_READY", { groupId: r.id, postId: u.id, groupName: r.name }).catch(() => {
  });
}
let $ = null, J = null;
async function re(e, t = 15e3) {
  const a = Date.now();
  let n = 0;
  for (; Date.now() - a < t; ) {
    try {
      if ((await chrome.tabs.get(e)).status === "complete") {
        if (!n)
          n = Date.now();
        else if (Date.now() - n >= 450)
          return;
      } else
        n = 0;
    } catch {
      return;
    }
    await new Promise((i) => setTimeout(i, 200));
  }
}
async function ot() {
  var i, o, r;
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
  await M(e);
  let t = null, a = null, n = null;
  try {
    const u = "https://www.facebook.com/groups/joins/?nav_source=tab", c = await Pe();
    if (!c)
      try {
        if (chrome.windows && chrome.windows.create) {
          const p = await chrome.windows.create({
            url: u,
            type: "popup",
            width: 500,
            height: 680,
            top: 80,
            left: 80,
            focused: !0
          });
          p && p.type === "popup" && p.id && (t = p.id, $ = t), p != null && p.tabs && p.tabs.length > 0 ? n = p.tabs[0].id ?? null : t && (n = ((i = (await chrome.tabs.query({ windowId: t }))[0]) == null ? void 0 : i.id) ?? null);
        }
      } catch (p) {
        console.warn("[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):", p);
      }
    if (n || (n = (await chrome.tabs.create({ url: u, active: !0 })).id ?? null, a = n, J = n), !n)
      throw new Error("Failed to resolve Facebook tab for group sync.");
    console.log(`[AGP:Worker] Facebook sync target ready (Win #${t}, Tab #${n}, Mobile: ${c})`), await re(n, 16e3), await new Promise((p) => setTimeout(p, 400));
    const d = async () => {
      if (!await new Promise((g) => {
        chrome.tabs.sendMessage(n, { type: "CHECK_FACEBOOK_SESSION" }, (f) => {
          g(!chrome.runtime.lastError && !!(f != null && f.success));
        });
      }) && chrome.scripting)
        try {
          await chrome.scripting.executeScript({
            target: { tabId: n },
            files: ["facebook-content.js"]
          }), await new Promise((g) => setTimeout(g, 300));
        } catch (g) {
          console.warn("[AGP:Worker] Script injection warning:", g);
        }
      return await new Promise((g) => {
        chrome.tabs.sendMessage(n, { type: "START_GROUP_DISCOVERY" }, (f) => {
          chrome.runtime.lastError ? g({ success: !1, error: chrome.runtime.lastError.message, channelError: !0 }) : g(f || { success: !1, error: "No response from content script" });
        });
      });
    };
    await M({
      state: "DISCOVERING",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: "PARTIAL",
      message: "Scanning Facebook joined groups...",
      lastDiscoveredAt: Date.now()
    });
    let l = await d();
    if (!(l != null && l.success) && (l != null && l.channelError) && (await re(n, 8e3), l = await d()), t) {
      try {
        await chrome.windows.remove(t);
      } catch (p) {
        console.warn("[AGP:Worker] Popup window auto-close note:", p);
      }
      $ = null;
    } else if (a) {
      try {
        await chrome.tabs.remove(a);
      } catch (p) {
        console.warn("[AGP:Worker] Sync tab auto-close note:", p);
      }
      J = null;
    }
    if (l != null && l.success && l.payload) {
      const p = l.payload, g = p.groups || [], f = p.profile, P = (f == null ? void 0 : f.userId) || (f == null ? void 0 : f.name) || void 0, w = await R(), s = ((f == null ? void 0 : f.name) || (w == null ? void 0 : w.name) || "").trim();
      w != null && w.name && (f != null && f.name) && w.name.trim().toLowerCase() !== f.name.trim().toLowerCase() && console.log(`[AGP:Worker] Account changed from "${w.name}" to "${f.name}". Isolated storage.`);
      const E = await Se(g, {
        syncMode: "merge",
        accountContext: P
      }), A = {
        isLoggedIn: !!(f != null && f.isLoggedIn || f != null && f.name),
        name: s || "Facebook User",
        profileUrl: (f == null ? void 0 : f.profileUrl) || (w == null ? void 0 : w.profileUrl) || "https://www.facebook.com",
        avatarUrl: (f == null ? void 0 : f.avatarUrl) || (w == null ? void 0 : w.avatarUrl) || "",
        userId: (f == null ? void 0 : f.userId) || (w == null ? void 0 : w.userId) || "",
        totalGroupsCount: E.totalStored,
        lastSyncedAt: Date.now()
      };
      await ae(A);
      const v = p.outcome || (p.isPartial ? "PARTIAL" : "COMPLETE"), S = p.completionReason || (v === "COMPLETE" ? "TARGET_REACHED" : "STAGNANT_TIMEOUT");
      let I = "";
      v === "COMPLETE" ? I = `${E.totalStored} verified groups found — scan complete.` : I = `${E.totalStored} verified groups found — Facebook did not expose the complete list.`;
      const y = {
        state: v === "COMPLETE" ? "DISCOVERY_COMPLETE" : "DISCOVERY_PARTIAL",
        foundCount: p.totalFoundOnPage || E.totalStored,
        importedCount: E.imported,
        duplicateCount: E.duplicates,
        errorCount: 0,
        outcome: v,
        completionReason: S,
        targetCount: ((o = p.debugMetrics) == null ? void 0 : o.targetCount) ?? null,
        targetCountStatus: ((r = p.debugMetrics) == null ? void 0 : r.targetCountStatus) ?? "UNAVAILABLE",
        debugMetrics: p.debugMetrics,
        message: I,
        lastDiscoveredAt: Date.now()
      };
      return await M(y), v === "COMPLETE" ? (await x("Facebook Groups Synced", I), await T.success("dashboard", I)) : (await x("Facebook Groups Synced (Partial)", I), await T.info("dashboard", I)), y;
    }
    const h = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: (l == null ? void 0 : l.error) || "Facebook group discovery failed.",
      lastDiscoveredAt: Date.now()
    };
    return await M(h), h;
  } catch (u) {
    if (t) {
      try {
        await chrome.windows.remove(t);
      } catch {
      }
      $ = null;
    } else if (a) {
      try {
        await chrome.tabs.remove(a);
      } catch {
      }
      J = null;
    }
    const d = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: `Discovery error: ${u instanceof Error ? u.message : String(u)}`,
      lastDiscoveredAt: Date.now()
    };
    return await M(d), d;
  }
}
chrome.runtime.onMessage.addListener((e, t, a) => ((async () => {
  var n, i;
  try {
    switch (e.type) {
      case "START_GROUP_DISCOVERY": {
        const o = await ot();
        a({ success: !0, progress: o });
        break;
      }
      case "CANCEL_GROUP_DISCOVERY": {
        if ($) {
          try {
            await chrome.windows.remove($);
          } catch {
          }
          $ = null;
        }
        if (J) {
          try {
            await chrome.tabs.remove(J);
          } catch {
          }
          J = null;
        }
        await M({
          state: "DISCOVERY_PARTIAL",
          foundCount: 0,
          importedCount: 0,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "CANCELLED",
          completionReason: "USER_CANCELLED",
          message: "Discovery cancelled by user.",
          lastDiscoveredAt: Date.now()
        }), a({ success: !0 });
        break;
      }
      case "GET_DISCOVERY_STATUS": {
        const o = await me();
        a({ success: !0, progress: o });
        break;
      }
      case "GROUP_BATCH_DISCOVERED": {
        const o = e.payload;
        if (o && o.liveGroups && Array.isArray(o.liveGroups)) {
          try {
            await Se(o.liveGroups, { syncMode: "merge" });
          } catch (r) {
            console.warn("[AGP:Worker] Live batch merge warning:", r);
          }
          await M({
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
        a({ success: !0 });
        break;
      }
      case "GROUP_DISCOVERY_PROGRESS": {
        const o = e.payload;
        o && typeof o.foundCount == "number" && await M({
          state: "DISCOVERING",
          foundCount: o.foundCount,
          importedCount: o.foundCount,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "PARTIAL",
          debugMetrics: o.debugMetrics,
          message: o.status || `Scanning Facebook Groups... ${o.foundCount} verified groups discovered`,
          lastDiscoveredAt: Date.now()
        }), a({ success: !0 });
        break;
      }
      case "GET_QUEUE_STATE": {
        const [o, r] = await Promise.all([W(), _()]), u = Ve(o);
        a({ success: !0, queue: o, state: r, stats: u });
        break;
      }
      case "DETECT_FB_SESSION": {
        const r = (await chrome.tabs.query({})).find((u) => u.url && u.url.includes("facebook.com"));
        if (r && r.id)
          return await (async () => {
            chrome.tabs.sendMessage(r.id, { type: "GET_FACEBOOK_USER_INFO" }, async (c) => {
              const d = await N();
              if (chrome.runtime.lastError || !c) {
                if (chrome.scripting && r.id)
                  try {
                    await chrome.scripting.executeScript({
                      target: { tabId: r.id },
                      files: ["facebook-content.js"]
                    }), setTimeout(() => {
                      chrome.tabs.sendMessage(r.id, { type: "GET_FACEBOOK_USER_INFO" }, async (m) => {
                        if (m && m.profile && m.profile.isLoggedIn) {
                          const h = {
                            isLoggedIn: !0,
                            name: m.profile.name,
                            profileUrl: m.profile.profileUrl,
                            avatarUrl: m.profile.avatarUrl,
                            userId: m.profile.userId,
                            totalGroupsCount: d.length,
                            lastSyncedAt: Date.now()
                          };
                          await ae(h), a({ success: !0, account: h });
                        } else {
                          const h = await R();
                          a({ success: !0, account: h });
                        }
                      });
                    }, 400);
                    return;
                  } catch {
                  }
                const l = await R();
                a({ success: !0, account: l });
                return;
              }
              if (c && c.profile && c.profile.isLoggedIn) {
                const l = {
                  isLoggedIn: !0,
                  name: c.profile.name,
                  profileUrl: c.profile.profileUrl,
                  avatarUrl: c.profile.avatarUrl,
                  userId: c.profile.userId,
                  totalGroupsCount: d.length,
                  lastSyncedAt: Date.now()
                };
                await ae(l), a({ success: !0, account: l });
              } else {
                const l = await R();
                a({ success: !0, account: l });
              }
            });
          })(), !0;
        {
          const u = await R();
          a({ success: !0, account: u });
        }
        break;
      }
      case "FB_USER_PROFILE_DETECTED": {
        const o = e.payload;
        if (o && o.name) {
          const r = await R();
          await ae({
            isLoggedIn: !0,
            name: o.name,
            profileUrl: o.profileUrl,
            avatarUrl: o.avatarUrl,
            userId: o.userId,
            totalGroupsCount: (r == null ? void 0 : r.totalGroupsCount) || 0,
            lastSyncedAt: Date.now()
          });
        }
        a({ success: !0 });
        break;
      }
      case "START_QUEUE": {
        const o = await _();
        await D({
          ...o,
          isRunning: !0,
          isPaused: !1,
          sessionStartedAt: Date.now()
        }), await T.info("queue", "Queue execution started"), await B("QUEUE_STARTED", {}), await G(), a({ success: !0 });
        break;
      }
      case "PAUSE_QUEUE": {
        const o = await _();
        await D({ ...o, isPaused: !0 }), await T.info("queue", "Queue execution paused"), await x("Queue Paused", "Posting queue has been paused by user."), a({ success: !0 });
        break;
      }
      case "RESUME_QUEUE": {
        const o = await _();
        await D({ ...o, isPaused: !1, isRunning: !0 }), await T.info("queue", "Queue execution resumed"), await G(), a({ success: !0 });
        break;
      }
      case "CREATE_AND_START_QUEUE": {
        const o = e.payload;
        if (o && Array.isArray(o.groupIds) && o.postId) {
          const r = await H(), u = typeof o.delaySec == "number" && o.delaySec >= 0 ? o.delaySec : 0;
          await Ae({
            queue: { ...r.queue, delayBetweenItemsSec: u }
          });
          const c = await q();
          if (c)
            try {
              await chrome.windows.remove(c);
            } catch {
            }
          if (await Y(null), await C(null), o.groups && o.groups.length > 0)
            try {
              const l = await N(), m = new Map(l.map((h) => [h.groupId ? h.groupId.toLowerCase() : h.id.toLowerCase(), h]));
              for (const h of o.groups) {
                const p = h.groupId ? h.groupId.toLowerCase() : h.id.toLowerCase();
                m.has(p) || (l.push(h), m.set(p, h));
              }
              await oe(l);
            } catch (l) {
              console.warn("[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:", l);
            }
          if (o.post)
            try {
              const l = await j();
              await Oe([o.post, ...l.filter((m) => m.id !== o.post.id)]);
            } catch (l) {
              console.warn("[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:", l);
            }
          await Je(o.groupIds, o.postId, "READY", o.groups, o.post);
          const d = await _();
          await D({
            ...d,
            isRunning: !0,
            isPaused: !1,
            activeTabId: null,
            sessionStartedAt: Date.now()
          }), await T.info("queue", `Sequential posting queue created for ${o.groupIds.length} groups`), await B("QUEUE_STARTED", { count: o.groupIds.length }), a({ success: !0, count: o.groupIds.length }), G().catch((l) => {
            console.error("[AGP:Worker] Error executing first queue item:", l);
          });
        } else
          a({ success: !1, error: "Invalid payload for CREATE_AND_START_QUEUE" });
        break;
      }
      case "STOP_QUEUE": {
        const o = await q(), r = await V();
        if (o) {
          try {
            await chrome.windows.remove(o);
          } catch {
          }
          await Y(null), await C(null);
        } else if (r) {
          try {
            await chrome.tabs.remove(r);
          } catch {
          }
          await C(null);
        }
        const u = await _();
        await D({
          ...u,
          isRunning: !1,
          isPaused: !1,
          currentItemId: null,
          expectedGroupId: null,
          expectedGroupName: null,
          expectedGroupUrl: null,
          pacingDelayRemaining: 0
        }), await T.info("queue", "Queue execution stopped by user"), a({ success: !0 });
        break;
      }
      case "MARK_AS_POSTED": {
        const o = await _(), r = e.payload ? e.payload.itemId : o.currentItemId;
        if (!r) {
          a({ success: !1, error: "No active item to mark as posted" });
          return;
        }
        await je(r), x("Post Completed", "Group marked as posted.").catch(() => {
        }), B("POST_MARKED_POSTED", { itemId: r }).catch(() => {
        });
        const u = await H();
        o.isPaused || (await D({ ...o, isRunning: !0 }), u.queue.delayBetweenItemsSec > 0 && await at(u.queue.delayBetweenItemsSec), await G()), a({ success: !0 });
        break;
      }
      case "SKIP_CURRENT_ITEM": {
        const o = await _(), r = e.payload, u = (r == null ? void 0 : r.itemId) || o.currentItemId;
        if (!u) {
          a({ success: !1, error: "No active item to skip" });
          return;
        }
        const c = (r == null ? void 0 : r.reason) || "Auto-skipped (posting unavailable or wrong group)";
        await le(u, c), await B("POST_SKIPPED", { itemId: u, reason: c }), o.isPaused || (await D({ ...o, isRunning: !0 }), await G()), a({ success: !0 });
        break;
      }
      case "UPDATE_QUEUE_ITEM_CAPTION": {
        const o = e.payload;
        if (o != null && o.itemId && o.caption !== void 0) {
          const u = (await W()).map((c) => c.id === o.itemId ? { ...c, caption: o.caption } : c);
          await ce(u);
        }
        a({ success: !0 });
        break;
      }
      case "FB_PAGE_DETECTED": {
        const o = await _();
        if (o.currentItemId)
          try {
            await ie(o.currentItemId, "IN_PROGRESS");
          } catch {
          }
        a({ success: !0 });
        break;
      }
      case "GET_ACTIVE_POST_FOR_TAB": {
        const o = await q(), r = await V(), u = await _();
        if (!!!(t.tab && (t.tab.id === r || o && t.tab.windowId === o || t.tab.id === u.activeTabId))) {
          a({ success: !0, payload: null, isUserTab: !0 });
          return;
        }
        const [d, l, m, h, p] = await Promise.all([
          W(),
          _(),
          N(),
          j(),
          _e()
        ]);
        let g = l.currentItemId && d.find((I) => I.id === l.currentItemId) || null;
        const f = ((n = t.tab) == null ? void 0 : n.url) || ((i = e.payload) == null ? void 0 : i.url) || "";
        if (!g && f) {
          const I = m.find((y) => f.includes(y.groupId || "") || y.url && f.includes(y.url));
          I && (g = d.find((y) => y.groupId === I.id && (y.status === "READY" || y.status === "IN_PROGRESS" || y.status === "WAITING_FOR_USER")) || null);
        }
        if (!g) {
          a({ success: !0, payload: null });
          return;
        }
        const P = m.find((I) => I.id === g.groupId) || null, w = h.find((I) => I.id === g.postId) || null;
        let s = "";
        if (g.caption)
          s = F(g.caption);
        else if (w != null && w.caption)
          s = F(w.caption);
        else if (w != null && w.description)
          s = F(w.description);
        else if (w) {
          const I = w.templateId ? p.find((y) => y.id === w.templateId) : void 0;
          s = F(Ze(w, I == null ? void 0 : I.content));
        }
        s = Xe(s);
        let E = !0;
        if (P && f)
          if (!!(t.tab && (t.tab.id === u.activeTabId || t.tab.id === r || o && t.tab.windowId === o)))
            E = !0;
          else {
            const y = (P.groupId || "").replace(/^grp_/, "").toLowerCase().trim(), Q = (P.url || "").toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), k = f.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), ve = y ? k.includes(y) : !1, De = Q ? k.includes(Q) || Q.includes(k) : !1;
            (y || Q) && (E = !!(ve || De));
          }
        const A = d.findIndex((I) => I.id === g.id) + 1, v = d.filter((I) => I.status === "POSTED").length, S = {
          queueItem: g,
          group: P,
          post: w,
          caption: s,
          formattedPost: s,
          media: g.media || (w == null ? void 0 : w.images) || [],
          queueIndex: A > 0 ? A : 1,
          totalQueueItems: d.length,
          postedCount: v,
          isGroupMatch: E,
          expectedGroupName: P ? P.name : "Expected Group",
          expectedGroupUrl: P ? P.url : ""
        };
        a({ success: !0, payload: S });
        break;
      }
      case "OPEN_DASHBOARD": {
        let o = "src/pages/dashboard/index.html";
        try {
          const c = chrome.runtime.getURL("dist/src/pages/dashboard/index.html");
          (await fetch(c, { method: "HEAD" })).ok && (o = "dist/src/pages/dashboard/index.html");
        } catch {
        }
        const r = chrome.runtime.getURL(o), u = await chrome.tabs.query({ url: r });
        u.length > 0 && u[0].id ? await chrome.tabs.update(u[0].id, { active: !0 }) : await chrome.tabs.create({ url: r, active: !0 }), a({ success: !0 });
        break;
      }
      case "FOCUS_POSTING_TAB":
      case "FOCUS_ACTIVE_POSTING_TAB": {
        const o = await q(), r = await V();
        if (o)
          try {
            await chrome.windows.update(o, { focused: !0 });
          } catch {
          }
        if (r)
          try {
            await chrome.tabs.update(r, { active: !0 });
            const u = await chrome.tabs.get(r);
            u.windowId && await chrome.windows.update(u.windowId, { focused: !0 });
          } catch {
          }
        a({ success: !0 });
        break;
      }
      case "GET_DEBUG_METRICS": {
        const o = await me();
        a({ success: !0, debugMetrics: o.debugMetrics || null });
        break;
      }
      /* ================= AUTO-JOINER HANDLERS ================= */
      case "START_AUTO_JOIN": {
        const o = e.payload || {}, r = xe(o.searchUrl || ""), u = {
          searchUrl: r,
          delaySec: typeof o.delaySec == "number" ? Math.max(0, o.delaySec) : 0,
          maxGroups: typeof o.maxGroups == "number" ? o.maxGroups : 0,
          autoAnswerQuestions: o.autoAnswerQuestions !== !1,
          defaultAnswer: o.defaultAnswer || "Yes, I agree to the group rules and guidelines.",
          saveToGroups: o.saveToGroups !== !1,
          selectedCategory: o.selectedCategory || "Auto Joined"
        };
        await We(u), await fe({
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
        const c = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        let d = c.find((l) => l.url && l.url.includes("/search"));
        if (!d && c.length > 0 && (d = c[0]), d && d.id) {
          if (await chrome.tabs.update(d.id, { url: r, active: !0 }), d.windowId)
            try {
              await chrome.windows.update(d.windowId, { focused: !0 });
            } catch {
            }
        } else
          d = await chrome.tabs.create({ url: r, active: !0 });
        await T.info("background", `Started Auto-Join on: ${r}`), a({ success: !0, tabId: d == null ? void 0 : d.id, searchUrl: r });
        break;
      }
      case "PAUSE_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "PAUSE_AUTO_JOIN" }).catch(() => {
          });
        a({ success: !0 });
        break;
      }
      case "RESUME_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "RESUME_AUTO_JOIN" }).catch(() => {
          });
        a({ success: !0 });
        break;
      }
      case "STOP_AUTO_JOIN": {
        await chrome.storage.local.remove("agp_pending_auto_join");
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "STOP_AUTO_JOIN" }).catch(() => {
          });
        a({ success: !0 });
        break;
      }
      case "GET_AUTO_JOIN_STATE": {
        const o = await qe();
        a({ success: !0, state: o });
        break;
      }
      case "AUTO_JOIN_PROGRESS": {
        const o = e.payload;
        o && await fe(o), a({ success: !0 });
        break;
      }
      case "AUTO_JOIN_SAVE_GROUPS": {
        const o = e.payload;
        if (o && o.group) {
          const r = await N();
          if (!r.some(
            (c) => {
              var d;
              return c.groupId && c.groupId.toLowerCase() === ((d = o.group.groupId) == null ? void 0 : d.toLowerCase()) || c.url && o.group.url && c.url.toLowerCase() === o.group.url.toLowerCase();
            }
          )) {
            const c = [...r, o.group];
            await oe(c), await T.success("background", `Auto-joined group saved: "${o.group.name}" (Ready for posting)`), x("Facebook Group Added", `"${o.group.name}" is now saved and ready for posting.`);
          }
        }
        a({ success: !0 });
        break;
      }
      case "KEEPALIVE_PING": {
        a({ success: !0, timestamp: Date.now() });
        break;
      }
      default:
        a({ success: !1, error: "Unknown message type" });
    }
  } catch (o) {
    const r = o instanceof Error ? o.message : String(o);
    console.error("[AGP:Background] Handler error:", r), a({ success: !1, error: r });
  }
})(), !0));
var he;
typeof chrome < "u" && ((he = chrome.windows) != null && he.onRemoved) && chrome.windows.onRemoved.addListener(async (e) => {
  const t = await q();
  if (e === t) {
    console.log("[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing."), await Y(null), await C(null);
    const a = await _();
    a.isRunning && !a.isPaused && (console.log("[AGP:Worker] Queue is running; continuing next queue item..."), await G());
  } else e === $ && (console.log("[AGP:Worker] Dedicated discovery window closed."), $ = null);
});
chrome.tabs.onRemoved.addListener(async (e) => {
  const t = await V();
  if (e === t) {
    console.log("[AGP:Worker] Posting tab closed. Checking if queue needs auto-recovery..."), await C(null);
    const a = await _();
    a.isRunning && !a.isPaused && setTimeout(async () => {
      const n = await _();
      if (n.isRunning && !n.isPaused) {
        const i = await W();
        ue(i) && (console.log("[AGP:Worker] Tab removed during active queue. Auto-recovering to next item..."), await G());
      }
    }, 1e3);
  }
});
let ge = null;
async function Ce() {
  try {
    const e = await _();
    if (!e.isRunning || e.isPaused) return;
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    const t = await W(), a = ue(t);
    if (!a && !t.some(
      (i) => i.status === "READY" || i.status === "IN_PROGRESS" || i.status === "WAITING_FOR_USER"
    )) {
      console.log("[AGP:Watchdog] All queue items processed. Marking session complete."), await D({ ...e, isRunning: !1, currentItemId: null }), await x("Queue Completed", "All eligible items in the posting queue have been processed.");
      return;
    }
    if (!e.currentItemId && a) {
      console.log("[AGP:Watchdog] Queue is active but idle. Triggering next queue item..."), await G();
      return;
    }
    if (e.currentItemId) {
      const n = t.find((o) => o.id === e.currentItemId);
      if (!n) {
        console.warn(`[AGP:Watchdog] Current item ${e.currentItemId} not found in queue. Advancing...`), await G();
        return;
      }
      const i = n.startedAt ? Date.now() - n.startedAt : 0;
      if (i > 75e3) {
        console.warn(`[AGP:Watchdog] Item ${n.id} stalled for ${Math.round(i / 1e3)}s (>75s). Auto-skipping to keep queue flowing...`), await le(n.id, "Watchdog auto-recovery: Response took too long (>75s)"), await G();
        return;
      }
      if (e.activeTabId)
        try {
          await chrome.tabs.get(e.activeTabId) || (console.warn("[AGP:Watchdog] Active posting tab is dead. Auto-recovering next item..."), await C(null), await G());
        } catch {
          console.warn("[AGP:Watchdog] Active posting tab no longer exists. Auto-recovering next item..."), await C(null), await G();
        }
    }
  } catch (e) {
    console.warn("[AGP:Watchdog] Error in watchdog tick:", e);
  }
}
ge || (ge = setInterval(Ce, 5e3));
try {
  chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 1 });
} catch {
}
chrome.alarms.onAlarm.addListener(async (e) => {
  e.name === "AGP_QUEUE_WATCHDOG" && await Ce();
});
chrome.runtime.onConnect.addListener((e) => {
  e.name === "AGP_QUEUE_KEEPALIVE" && e.onMessage.addListener(async () => {
    try {
      e.postMessage({ type: "PONG", timestamp: Date.now() });
    } catch {
    }
  });
});
